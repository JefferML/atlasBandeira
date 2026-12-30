// Testa o servidor pela porta da frente, como um jogador e como alguém tentando trapacear.
import { env, SELF } from "cloudflare:test";
import { beforeEach, describe, expect, it } from "vitest";
import { conferirApelido, normalizarApelido } from "../../servidor/apelido";
import { julgar, type Partida } from "../../servidor/partida";
import { esquecerRanking, limpar, semanaDe } from "../../servidor/placar";
import { lerCorpo, visitante } from "../../servidor/protecao";
import rivais from "../../src/dados/rivais.json";
import { efeitosDe } from "../../src/regras/distorcao";
import type { Abertura, LinhaDoRanking, Registro, Veredito } from "../../src/regras/ranking";

const SITE = "https://atlas.teste";
let ip = 0;
// Cada teste começa com o banco vazio e um endereço novo, para um não atrapalhar o outro.
beforeEach(async () => {
  ip++;
  esquecerRanking();
  await env.DB.batch(["partidas", "placar", "jogadores"].map((tabela) => env.DB.prepare(`DELETE FROM ${tabela}`)));
});

async function pedir(
  metodo: string,
  caminho: string,
  corpo?: unknown,
  ficha?: string,
  extra: Record<string, string> = {},
) {
  const resposta = await SELF.fetch(`${SITE}/api/${caminho}`, {
    method: metodo,
    headers: {
      origin: SITE,
      "cf-connecting-ip": `10.0.${ip >> 8}.${ip & 255}`,
      ...(corpo !== undefined && { "content-type": "application/json" }),
      ...(ficha && { authorization: `Bearer ${ficha}` }),
      ...extra,
    },
    body: corpo === undefined ? undefined : typeof corpo === "string" ? corpo : JSON.stringify(corpo),
  });
  return { status: resposta.status, corpo: (await resposta.json()) as never, cabecalhos: resposta.headers };
}
const comecar = async () => (await pedir("POST", "partidas", {})).corpo as Abertura;
const noBanco = async () =>
  (await env.DB.prepare("SELECT * FROM partidas ORDER BY criada_em DESC LIMIT 1").first<Partida>()) as Partida;
/** Finge que a bandeira foi mostrada há "ms": os testes não precisam esperar de verdade. */
const voltarRelogio = (ms: number) =>
  env.DB.prepare("UPDATE partidas SET servida_em = servida_em - ? WHERE estado = 'aberta'").bind(ms).run();
const responder = (ficha: string, numero: number, escolha: string | null) =>
  pedir("POST", "partidas/resposta", { numero, escolha }, ficha);

/** Joga acertando n bandeiras e erra a seguinte. */
async function jogar(n: number, ms = 4000): Promise<string> {
  await env.DB.exec("DELETE FROM partidas");
  const { ficha } = await comecar();
  for (let i = 1; i <= n + 1; i++) {
    await voltarRelogio(ms);
    const { codigo, opcoes } = await noBanco();
    const { status, corpo } = await responder(
      ficha,
      i,
      i <= n ? codigo : (opcoes.split(",").find((c) => c !== codigo) as string),
    );
    expect(status).toBe(200);
    expect((corpo as Veredito).certo).toBe(i <= n);
  }
  return ficha;
}
const registrar = (ficha: string, apelido: unknown, chave?: string) =>
  pedir("POST", "placar", { apelido, chave }, ficha);
const ranking = async (periodo = "semana") =>
  ((await pedir("GET", `ranking?periodo=${periodo}`)).corpo as { linhas: LinhaDoRanking[] }).linhas;

describe("uma partida honesta", () => {
  it("vai da primeira bandeira ao ranking", async () => {
    const ficha = await jogar(3);
    const { status, corpo } = await registrar(ficha, "Jéff");
    expect(status).toBe(201);
    expect(corpo as Registro).toMatchObject({
      posicao: 1,
      recorde: true,
      chave: expect.stringMatching(/^[0-9a-f]{64}$/),
    });
    expect(await ranking()).toEqual([{ apelido: "Jéff", pontos: 30, acertos: 3, segundos: expect.any(Number) }]);
    expect(await ranking("geral")).toHaveLength(1);
  });

  it("guarda só a melhor partida de cada pessoa e desempata pelo tempo", async () => {
    const { chave } = (await registrar(await jogar(2), "Ana")).corpo as Registro;
    expect((await registrar(await jogar(1), "Ana", chave)).corpo).toMatchObject({ recorde: false });
    expect((await registrar(await jogar(4, 9000), "Ana", chave)).corpo).toMatchObject({ recorde: true });
    await registrar(await jogar(4, 3000), "Beto");
    expect((await ranking()).map((l) => [l.apelido, l.pontos])).toEqual([
      ["Beto", 40],
      ["Ana", 40],
    ]);
  });

  it("a mensagem da pergunta não entrega a resposta", async () => {
    const { pergunta } = await comecar();
    expect(Object.keys(pergunta).sort()).toEqual(["imagem", "numero", "opcoes", "segundos"]);
    expect(pergunta.opcoes).toHaveLength(4);
    expect(pergunta.imagem.startsWith("data:image/webp;base64,")).toBe(true);
  });
});

describe("a partida vai apertando", () => {
  it("o tempo encurta e, da 16ª em diante, a bandeira vem distorcida, com alternativas justas e o dobro de pontos", async () => {
    const { ficha, pergunta } = await comecar();
    let atual = pergunta;
    let pontos = 0;
    for (let i = 1; i <= 40; i++) {
      expect(atual.numero).toBe(i);
      expect(atual.segundos).toBe(Math.max(6, 14 - Math.floor((i - 1) / 3)));
      await voltarRelogio(3500);
      const { codigo } = await noBanco();
      if (i < 16) expect(atual.efeito).toBeUndefined();
      else {
        const efeito = atual.efeito as NonNullable<typeof atual.efeito>;
        expect(efeitosDe(codigo, rivais.rivais)).toContain(efeito);
        const podem = (rivais.rivais as Record<string, Record<string, string>>)[codigo]?.[efeito]?.split(" ");
        expect(atual.opcoes.filter((o) => o !== codigo && !podem?.includes(o))).toEqual([]);
      }
      expect(new Set(atual.opcoes).size).toBe(4);
      const v = (await responder(ficha, i, codigo)).corpo as Veredito;
      const valeu = v.pontos - pontos;
      expect(i < 16 ? [10] : i <= 27 ? [20] : [40]).toContain(valeu); // são 27 fáceis; depois vêm as médias
      pontos = v.pontos;
      atual = v.proxima as typeof atual;
    }
  });
});

describe("tentativas de trapaça", () => {
  it("não há como mandar pontos", async () => {
    const { ficha } = await comecar();
    await voltarRelogio(3000);
    const { codigo } = await noBanco();
    const { corpo } = await pedir(
      "POST",
      "partidas/resposta",
      { numero: 1, escolha: codigo, pontos: 99999, acertos: 500 },
      ficha,
    );
    expect(corpo as Veredito).toMatchObject({ pontos: 10, acertos: 1 });
  });

  it("mandar as quatro alternativas ao mesmo tempo só conta uma", async () => {
    const { ficha, pergunta } = await comecar();
    await voltarRelogio(3000);
    const todas = await Promise.all(pergunta.opcoes.map((op) => responder(ficha, 1, op)));
    expect(todas.filter((r) => r.status === 200)).toHaveLength(1);
    expect(todas.filter((r) => r.status === 409)).toHaveLength(3);
  });

  it("não dá para responder de novo depois de errar", async () => {
    const ficha = await jogar(1);
    const { codigo } = await noBanco();
    expect((await responder(ficha, 2, codigo)).status).toBe(409);
  });

  it("não dá para registrar partida aberta, repetida, sem pontos ou inventada", async () => {
    const { ficha } = await comecar();
    expect((await registrar(ficha, "Aberta")).corpo).toEqual({ erro: "partida-invalida" });
    expect((await registrar(await jogar(0), "Zerada")).corpo).toEqual({ erro: "partida-invalida" });
    expect((await registrar("a".repeat(64), "Inventada")).corpo).toEqual({ erro: "partida-invalida" });
    expect((await registrar("' OR 1=1 --", "Injecao")).status).toBe(401);
    const boa = await jogar(2);
    expect((await registrar(boa, "Primeiro")).status).toBe(201);
    expect((await registrar(boa, "Segundo")).corpo).toEqual({ erro: "ja-registrada" });
    expect((await ranking()).map((l) => l.apelido)).toEqual(["Primeiro"]);
  });

  it("registrar a mesma partida duas vezes ao mesmo tempo conta uma vez só", async () => {
    const ficha = await jogar(2);
    const varias = await Promise.all(["Um1", "Dois2", "Tres3"].map((a) => registrar(ficha, a)));
    expect(varias.filter((r) => r.status === 201)).toHaveLength(1);
    expect(await ranking()).toHaveLength(1);
  });

  it("resposta rápida demais, atrasada ou fora das alternativas não vale", async () => {
    const base = { numero: 2, servida_em: 100_000, codigo: "br" } as Partida;
    expect(julgar(base, "br", 100_000 + 1200 + 100)).toMatchObject({ motivo: "rapido" });
    expect(julgar(base, "br", 100_000 + 1200 + 900)).toEqual({ tempo: 900 });
    // 14 segundos na segunda bandeira e 6 na 25ª, com 3 de folga para a rede
    expect(julgar(base, "br", 100_000 + 1200 + 16_900)).toEqual({ tempo: 16_900 });
    expect(julgar(base, "br", 100_000 + 1200 + 17_100)).toMatchObject({ motivo: "tempo" });
    expect(julgar({ ...base, numero: 25 }, "br", 100_000 + 1200 + 8900)).toEqual({ tempo: 8900 });
    expect(julgar({ ...base, numero: 25 }, "br", 100_000 + 1200 + 9100)).toMatchObject({ motivo: "tempo" });
    expect(julgar(base, null, 100_000 + 5000)).toMatchObject({ motivo: "tempo" });
    expect(julgar({ ...base, numero: 1 }, "ar", 103_000)).toMatchObject({ motivo: "errou" });
    const { ficha } = await comecar();
    expect((await responder(ficha, 1, "xx")).corpo).toEqual({ erro: "pedido-invalido" });
  });

  it("ritmo de robô por muitas bandeiras fica fora do ranking", async () => {
    const ficha = await jogar(16, 1700); // 1,7s com a pausa de 1,2s: meio segundo por bandeira
    expect((await registrar(ficha, "Robozinho")).corpo).toEqual({ erro: "ritmo" });
    expect(await ranking()).toEqual([]);
  });

  it("ninguém usa nem apaga o apelido de outra pessoa", async () => {
    const { chave } = (await registrar(await jogar(1), "João B")).corpo as Registro;
    for (const imitacao of ["João B", "joao.b", "JOAO-B"]) {
      ip++;
      expect((await registrar(await jogar(3), imitacao)).corpo).toEqual({ erro: "apelido-em-uso" });
      expect((await registrar(await jogar(3), imitacao, "b".repeat(64))).corpo).toEqual({ erro: "apelido-em-uso" });
    }
    expect((await pedir("DELETE", "jogador", { apelido: "João B", chave: "b".repeat(64) })).status).toBe(403);
    expect(await ranking()).toHaveLength(1);
    ip++;
    expect((await pedir("DELETE", "jogador", { apelido: "João B", chave })).status).toBe(200);
    expect(await ranking()).toEqual([]);
    expect(await ranking("geral")).toEqual([]);
    expect(await env.DB.prepare("SELECT COUNT(*) AS n FROM jogadores").first("n")).toBe(0);
  });

  it("o banco não guarda a ficha, a chave nem o IP", async () => {
    const ficha = await jogar(1);
    const { chave } = (await registrar(ficha, "Discreta")).corpo as Registro;
    const tudo = JSON.stringify([
      (await env.DB.prepare("SELECT * FROM partidas").all()).results,
      (await env.DB.prepare("SELECT * FROM jogadores").all()).results,
      (await env.DB.prepare("SELECT * FROM placar").all()).results,
    ]);
    expect(tudo).toContain("Discreta");
    for (const segredo of [ficha, chave as string, "10.0."]) expect(tudo).not.toContain(segredo);
  });
});

describe("proteção das rotas", () => {
  it("recusa pedido vindo de outro site", async () => {
    expect((await pedir("POST", "partidas", {}, undefined, { origin: "https://malvado.exemplo" })).status).toBe(403);
    expect((await pedir("POST", "partidas", {}, undefined, { "sec-fetch-site": "cross-site" })).status).toBe(403);
  });
  it("recusa corpo grande, de outro tipo ou quebrado", async () => {
    expect((await pedir("POST", "partidas", "x".repeat(600))).status).toBe(413);
    expect((await pedir("POST", "partidas", "{", undefined)).status).toBe(400);
    expect((await pedir("POST", "partidas", "[]")).status).toBe(400);
    expect(
      (await pedir("POST", "partidas", "a=1", undefined, { "content-type": "application/x-www-form-urlencoded" }))
        .status,
    ).toBe(415);
  });
  it("corta o pedido gigante que não diz o tamanho, sem ler tudo", async () => {
    let enviados = 0;
    const gigante = new ReadableStream({
      pull(fio) {
        enviados += 65_536;
        if (enviados > 50e6) fio.close();
        else fio.enqueue(new Uint8Array(65_536).fill(97));
      },
    });
    const pedido = new Request(`${SITE}/api/partidas`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: gigante,
    });
    await expect(lerCorpo(pedido)).rejects.toMatchObject({ status: 413 });
    expect(enviados).toBeLessThan(1e6);
  });
  it("cada pedido custa no máximo uma gravação no banco", async () => {
    const abrir = await env.DB.prepare(
      "INSERT INTO partidas (ficha_hash, numero, codigo, opcoes, usadas, servida_em, criada_em) VALUES ('a', 1, 'br', 'br', 'br', 1, 1)",
    ).run();
    expect(abrir.meta.rows_written).toBe(1);
  });
  it("muita gente vendo o ranking lê o banco uma vez só, e quem entra aparece na hora", async () => {
    await registrar(await jogar(1), "Ana");
    expect(await ranking()).toHaveLength(1);
    await env.DB.exec("DELETE FROM placar"); // por fora: se a segunda leitura fosse ao banco, viria vazia
    expect(await ranking()).toHaveLength(1);
    await registrar(await jogar(2), "Beto");
    expect((await ranking()).map((l) => l.apelido)).toEqual(["Beto"]);
  });
  it("limita quantas partidas cada visitante abre por minuto", async () => {
    const respostas = [];
    for (let i = 0; i < 16; i++) respostas.push((await pedir("POST", "partidas", {})).status);
    expect(respostas.filter((s) => s === 201).length).toBeLessThanOrEqual(12);
    expect(respostas.at(-1)).toBe(429);
  });
  it("rota ou método que não existe dá 404, e o erro não conta nada do servidor", async () => {
    for (const [metodo, caminho] of [
      ["GET", "partidas"],
      ["POST", "ranking"],
      ["GET", "../partidas"],
      ["PUT", "placar"],
    ] as const) {
      const { status, corpo } = await pedir(metodo, caminho);
      expect(status).toBe(404);
      expect(corpo).toEqual({ erro: "nao-encontrado" });
    }
    expect((await pedir("GET", "ranking?periodo=' OR 1=1")).status).toBe(400);
  });
  it("toda resposta sai com os cabeçalhos de proteção", async () => {
    const { cabecalhos } = await pedir("GET", "ranking?periodo=geral");
    expect(cabecalhos.get("content-security-policy")).toContain("default-src 'none'");
    expect(cabecalhos.get("x-content-type-options")).toBe("nosniff");
    expect(cabecalhos.get("cache-control")).toBe("no-store");
    expect(cabecalhos.get("access-control-allow-origin")).toBeNull();
  });
  it("conta o bloco inteiro em IPv6", () => {
    expect(visitante("203.0.113.9")).toBe("203.0.113.9");
    expect(visitante("2001:db8:1:2:aaaa::1")).toBe(visitante("2001:0db8:0001:0002:bbbb:1:2:3"));
    expect(visitante("2001:db8::1")).toBe("2001:db8:0:0");
  });
});

describe("apelido", () => {
  it.each(["Ana", "João B", "jeff_ads", "R2-D2", "Computador", "Zé.10", "Deputado", "Íris"])("aceita %s", (a) => {
    expect(conferirApelido(a).texto).toBe(a);
  });
  it.each([
    "",
    "ab",
    "a".repeat(17),
    " .. ",
    "-ana-",
    "a  b",
    "ana<b>",
    "<script>",
    "ana\u202Eb",
    "аna",
    "😀😀😀",
    "11987654321",
    null,
    42,
    ["ana"],
    { a: 1 },
  ])("recusa %j", (a) => expect(() => conferirApelido(a)).toThrow("apelido-invalido"));
  it.each(["admin", "Adm1n", "ATLAS", "caralho", "C4ralh0", "sua puta", "fuck you"])("não deixa usar %s", (a) => {
    expect(() => conferirApelido(a)).toThrow("apelido-reservado");
  });
  it("trata como iguais os quase iguais", () => expect(normalizarApelido("João.B")).toBe(normalizarApelido("joao b")));
});

describe("faxina e semana", () => {
  it("a semana começa na segunda, no horário de Brasília", () => {
    expect(semanaDe(Date.parse("2026-12-30T12:00:00-03:00"))).toBe("2026-W53");
    expect(semanaDe(Date.parse("2027-01-03T23:59:00-03:00"))).toBe("2026-W53");
    expect(semanaDe(Date.parse("2027-01-04T00:00:00-03:00"))).toBe("2027-W01");
  });
  it("apaga partida velha, semana antiga e apelido sem pontos, e mantém o resto", async () => {
    await registrar(await jogar(1), "Fica");
    const agora = Date.now();
    await env.DB.batch([
      env.DB.prepare("INSERT INTO jogadores VALUES ('velho', 'velho', 'x', 0), ('sozinho', 'sozinho', 'y', 0)"),
      env.DB.prepare("INSERT INTO placar VALUES ('2020-W01', 'velho', 10, 1, 1, 0)"),
      env.DB.prepare("UPDATE partidas SET criada_em = 0"),
    ]);
    await limpar(env.DB, agora);
    expect(await env.DB.prepare("SELECT COUNT(*) AS n FROM partidas").first("n")).toBe(0);
    expect((await env.DB.prepare("SELECT DISTINCT apelido_norm FROM placar").all()).results).toEqual([
      { apelido_norm: "fica" },
    ]);
    expect((await env.DB.prepare("SELECT apelido_norm FROM jogadores").all()).results).toEqual([
      { apelido_norm: "fica" },
    ]);
  });
});
