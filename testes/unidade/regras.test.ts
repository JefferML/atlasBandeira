import { describe, expect, it } from "vitest";
import { assinatura } from "../../ferramentas/assinatura";
import { comSemente, embaralhar } from "../../src/base/sorteio";
import { normalizar } from "../../src/base/texto";
import partesEn from "../../src/dados/en/partes.json";
import paises from "../../src/dados/paises.json";
import partes from "../../src/dados/pt/partes.json";
import recortes from "../../src/dados/recortes.json";
import gravados from "../../src/dados/rivais.json";
import territorios from "../../src/dados/territorios.json";
import { alternativas } from "../../src/regras/alternativas";
import { area } from "../../src/regras/area";
import { procurar, trecho } from "../../src/regras/busca";
import {
  codigoDoDia,
  diaDoDesafio,
  numeroDoDesafio,
  PALPITES,
  PRIMEIRO_DIA,
  partesVisiveis,
  proximoDesafio,
  SEM_JOGOS,
  sequenciaViva,
  somarResultado,
} from "../../src/regras/diaria";
import { direcao, quilometros } from "../../src/regras/distancia";
import { distorcer, EFEITOS, efeitosDe, type Rivais } from "../../src/regras/distorcao";
import { criarPecas, daParaMontar, distanciaDeCor, encaixa } from "../../src/regras/montagem";
import { PARECIDAS } from "../../src/regras/parecidas";
import { pontosDaBandeira } from "../../src/regras/pontuacao";
import { segundosDe, vemDistorcida } from "../../src/regras/ranking";
import { aoAcertar, aoErrar, INTERVALOS, venceu } from "../../src/regras/revisao";
import { parecidas, perguntaDeParte, sentido } from "../../src/regras/significado";
import { ponto as pontoDoVoo } from "../../src/regras/voo";
import type { Par, Recorte } from "../../src/tipos";

const CODIGOS = paises.map((p) => p.codigo);
const TODOS = [...paises, ...territorios];
const PARTES = partes as unknown as Record<string, Par[]>;
const RECORTES = recortes as unknown as Record<string, Recorte[]>;

describe("bandeira do dia", () => {
  it("é a mesma para todo mundo no mesmo dia, em qualquer ordem da lista", () => {
    const outraOrdem = embaralhar(CODIGOS, comSemente(7));
    for (let dia = PRIMEIRO_DIA; dia < PRIMEIRO_DIA + 400; dia++) {
      expect(codigoDoDia(dia, outraOrdem)).toBe(codigoDoDia(dia, CODIGOS));
    }
  });
  it("mostra as 196 antes de repetir alguma", () => {
    const volta = Math.ceil(PRIMEIRO_DIA / 196) * 196;
    const vistas = new Set(Array.from({ length: 196 }, (_, i) => codigoDoDia(volta + i, CODIGOS)));
    expect(vistas.size).toBe(196);
  });
  it("vira à meia-noite de Brasília", () => {
    const antes = diaDoDesafio(Date.parse("2026-12-30T23:59:59-03:00"));
    const depois = diaDoDesafio(Date.parse("2026-12-31T00:00:00-03:00"));
    expect(numeroDoDesafio(antes)).toBe(1);
    expect(depois).toBe(antes + 1);
    expect(proximoDesafio(antes)).toBe(Date.parse("2026-12-31T00:00:00-03:00"));
  });
  it("mostra pelo menos uma parte no começo e todas no último palpite", () => {
    for (let total = 2; total <= 10; total++) {
      const vistas = Array.from({ length: PALPITES }, (_, i) => partesVisiveis(total, i + 1));
      expect(vistas[0]).toBeGreaterThanOrEqual(1);
      expect(vistas.at(-1)).toBe(total);
      expect(vistas).toEqual([...vistas].sort((a, b) => a - b));
    }
  });
  it("conta a sequência, zera ao pular um dia e não conta o mesmo dia duas vezes", () => {
    let e = somarResultado(SEM_JOGOS, 10, 2, true);
    e = somarResultado(e, 11, 5, true);
    expect(e).toMatchObject({ jogos: 2, vitorias: 2, sequencia: 2, melhor: 2, distribuicao: [0, 1, 0, 0, 1] });
    expect(somarResultado(e, 11, 1, true)).toBe(e);
    expect(sequenciaViva(e, 12)).toBe(2);
    expect(sequenciaViva(e, 13)).toBe(0);
    expect(somarResultado(e, 13, 1, true)).toMatchObject({ sequencia: 1, melhor: 2 });
    expect(somarResultado(e, 12, 5, false)).toMatchObject({ jogos: 3, vitorias: 2, sequencia: 0 });
  });
});

describe("revisão espaçada", () => {
  it("volta em 1, 3, 7, 16 e 35 dias e depois sai", () => {
    let hoje = 100;
    let cartao = aoErrar(hoje);
    expect(venceu(cartao, hoje)).toBe(true);
    for (const espera of INTERVALOS) {
      const novo = aoAcertar(cartao, hoje);
      expect(novo?.vence).toBe(hoje + espera);
      cartao = novo as typeof cartao;
      expect(venceu(cartao, hoje + espera - 1)).toBe(false);
      hoje += espera;
    }
    expect(aoAcertar(cartao, hoje)).toBeNull();
  });
  it("um erro volta ao começo", () => {
    expect(aoErrar(50)).toEqual({ etapa: 0, vence: 50 });
  });
});

describe("distância e direção", () => {
  const ponto = (lon: number, lat: number) => ({ x: (lon + 180) * 4, y: (90 - lat) * 4 });
  it("bate com distâncias conhecidas", () => {
    expect(quilometros(ponto(-46.6, -23.5), ponto(-9.1, 38.7))).toBeCloseTo(7930, -2); // São Paulo a Lisboa
    expect(quilometros(ponto(0, 0), ponto(180, 0))).toBeCloseTo(20015, 0);
  });
  it("aponta para o lado certo, também cruzando a borda do mapa", () => {
    expect(direcao(ponto(-46, -23), ponto(-46, 40))).toBe("n");
    expect(direcao(ponto(0, 0), ponto(20, 0))).toBe("l");
    expect(direcao(ponto(0, 0), ponto(-20, -20))).toBe("so");
    expect(direcao(ponto(178, -18), ponto(-172, -14))).toBe("l"); // de Fiji a Samoa
  });
});

describe("alternativas", () => {
  it("são quatro, diferentes, com a certa no meio delas", () => {
    for (const certo of paises) {
      const codigos = alternativas(certo, paises).map((p) => p.codigo);
      expect(new Set(codigos).size, certo.codigo).toBe(4);
      expect(codigos).toContain(certo.codigo);
    }
  });
  it("nos territórios e em tudo junto também", () => {
    for (const lista of [territorios, TODOS]) {
      for (const certo of lista) {
        const codigos = alternativas(certo, lista, Math.random).map((p) => p.codigo);
        expect(new Set(codigos).size, certo.codigo).toBe(4);
        expect(codigos).toContain(certo.codigo);
        expect(codigos.filter((c) => !lista.some((p) => p.codigo === c))).toEqual([]);
      }
    }
  });
  it("as parecidas existem no atlas", () => {
    const existem = TODOS.map((p) => p.codigo);
    expect(PARECIDAS.flat().filter((c) => !existem.includes(c))).toEqual([]);
  });
});

describe("bandeira distorcida", () => {
  const rivais: Rivais = gravados.rivais;
  const paraJogar = territorios.filter((p) => p.codigo !== "mf"); // usa a bandeira da França e fica fora dos jogos
  const juntas = (a: string, b: string) =>
    EFEITOS.filter((e) => rivais[a]?.[e]?.split(" ").includes(b) || rivais[b]?.[e]?.split(" ").includes(a));

  it("são quatro alternativas, em cada grupo de bandeiras e em cada efeito", () => {
    for (const lista of [paises, paraJogar, [...paises, ...paraJogar]]) {
      for (const certo of lista) {
        const efeitos = efeitosDe(certo.codigo, rivais);
        expect(efeitos.length, certo.codigo).toBeGreaterThan(0);
        for (const e of efeitos) {
          const { efeito, opcoes } = distorcer(certo, lista, { [certo.codigo]: { [e]: rivais[certo.codigo]?.[e] } });
          expect(efeito).toBe(e);
          expect(new Set(opcoes.map((p) => p.codigo)).size, `${certo.codigo} ${e}`).toBe(4);
          expect(opcoes).toContain(certo);
        }
      }
    }
  });
  it("bandeiras que só a cor separa nunca concorrem quando a cor some ou muda", () => {
    const pares = ["ro td", "fr it", "id pl", "no is", "ml gn", "ie ci", "sl hu", "ee ru", "et bo", "be ro", "at lv"];
    for (const par of pares) {
      const [a = "", b = ""] = par.split(" ");
      expect(juntas(a, b), par).not.toContain("semCor");
      expect(juntas(a, b), par).not.toContain("coresTrocadas");
    }
  });
  it("a que vira outra no espelho não concorre com ela", () => {
    for (const [a, b] of [
      ["ie", "ci"],
      ["ml", "gn"],
    ] as const)
      expect(juntas(a, b)).not.toContain("espelhada");
  });
  it("as que já confundem sem distorção também ficam de fora", () => {
    for (const grupo of PARECIDAS)
      for (const a of grupo) for (const b of grupo) if (a !== b) expect(juntas(a, b), `${a} ${b}`).toEqual([]);
  });
  it("não usa efeito que deixa a bandeira igual ou lisa", () => {
    expect(efeitosDe("jp", rivais)).not.toContain("espelhada");
    expect(efeitosDe("bd", rivais)).not.toContain("semCor");
  });
  it("foi medida com as imagens que estão no projeto: se este falhar, rode npm run rivais", () => {
    expect(gravados.imagens).toBe(assinatura([...paises, ...paraJogar].map((p) => p.codigo)));
  });
});

describe("ranking", () => {
  it("o tempo encurta a cada três bandeiras e para em 6 segundos", () => {
    const tempos = Array.from({ length: 196 }, (_, i) => segundosDe(i + 1));
    expect(tempos.slice(0, 7)).toEqual([14, 14, 14, 13, 13, 13, 12]);
    expect(tempos[23]).toBe(7);
    expect(new Set(tempos.slice(24))).toEqual(new Set([6]));
  });
  it("a distorção entra na 16ª", () => {
    expect([1, 15, 16, 196].map(vemDistorcida)).toEqual([false, false, true, true]);
  });
});

describe("qual parte é esta", () => {
  it.each([
    ["português", PARTES],
    ["inglês", partesEn as unknown as Record<string, Par[]>],
  ])("não tem duas respostas possíveis em %s", (_, tabela) => {
    let feitas = 0;
    for (const [i, { codigo }] of TODOS.entries()) {
      for (let semente = 0; semente < 4; semente++) {
        const p = perguntaDeParte(codigo, tabela, comSemente(semente * 1000 + i));
        if (!p) continue;
        feitas++;
        const textos = p.opcoes.map((o) => o.texto);
        expect(p.opcoes.filter((o) => o.certa)).toHaveLength(1);
        expect(new Set(textos).size).toBe(4);
        expect(p.opcoes.find((o) => o.certa)?.texto).toBe(sentido(tabela[codigo]?.[p.parte]?.[1] ?? ""));
        for (const a of textos)
          for (const b of textos) if (a !== b) expect(parecidas(a, b), `${codigo}: ${a} / ${b}`).toBe(false);
      }
    }
    expect(feitas).toBeGreaterThan(200 * 4);
  });
  it("percebe explicações que dizem a mesma coisa", () => {
    expect(parecidas("O sangue da luta pela liberdade.", "O sangue dos heróis.")).toBe(true);
    expect(parecidas("A união do povo.", "A unidade do país.")).toBe(true);
    expect(parecidas("As florestas.", "A paz.")).toBe(false);
  });
});

describe("monte a bandeira", () => {
  const montaveis = TODOS.map((p) => p.codigo).filter((c) => daParaMontar(RECORTES[c] ?? []));
  it("serve para a maioria", () => expect(montaveis.length).toBeGreaterThan(190));
  it("tem uma peça para cada área, e as que sobram não encaixam em lugar nenhum", () => {
    for (const codigo of montaveis) {
      const r = RECORTES[codigo] ?? [];
      const pecas = criarPecas(r, comSemente(3));
      const intrusas = pecas.filter((p) => p.parte < 0);
      expect(pecas.length - intrusas.length).toBe(r.length);
      expect(intrusas.length, codigo).toBe(2);
      for (const p of pecas.filter((x) => x.parte >= 0)) expect(encaixa(p, p.parte, r)).toBe(true);
      for (const p of intrusas) expect(r.some((_, i) => encaixa(p, i, r))).toBe(false);
    }
  });
  it("aceita trocar peças da mesma cor", () => {
    const peru = RECORTES.pe ?? [];
    expect(encaixa({ parte: 0, cor: peru[0]?.[0] ?? "" }, 2, peru)).toBe(true);
    expect(encaixa({ parte: 0, cor: peru[0]?.[0] ?? "" }, 1, peru)).toBe(false);
  });
  it("mede cor e área", () => {
    expect(distanciaDeCor("#000000", "#ffffff")).toBe(765);
    expect(area("M0 0L1000 0L1000 500L0 500Z")).toBe(500_000);
  });
});

describe("voo da andorinha", () => {
  const rota = [
    [0, 100],
    [50, 0],
    [100, 100],
  ] as const;
  it("sai do começo, chega ao fim e olha para onde vai", () => {
    expect(pontoDoVoo(rota, 0)).toMatchObject({ x: 0, y: 100 });
    expect(pontoDoVoo(rota, 1)).toMatchObject({ x: 100, y: 100 });
    const meio = pontoDoVoo(rota, 0.5);
    expect([meio.x, meio.y]).toEqual([50, 50]);
    expect(meio.rumo).toBeCloseTo(0);
    expect(pontoDoVoo(rota, 0.1).rumo).toBeLessThan(0); // subindo: na tela, para cima é negativo
    expect(pontoDoVoo(rota, 0.9).rumo).toBeGreaterThan(0);
  });
  it("antes do começo e depois do fim, segue reto, sem parar na borda da tela", () => {
    expect(pontoDoVoo(rota, -0.2).x).toBeLessThan(0);
    expect(pontoDoVoo(rota, 1.2).x).toBeGreaterThan(100);
  });
});

describe("pontos e texto", () => {
  it("vale 10, 20 ou 30 vezes o peso", () => {
    expect([1, 2, 3].map((n) => pontosDaBandeira(n))).toEqual([10, 20, 30]);
    expect(pontosDaBandeira(1, 1.5)).toBe(15);
  });
  it("compara sem acento nem pontuação", () => {
    expect(normalizar("  São Tomé e Príncipe ")).toBe("sao tome e principe");
    expect(normalizar("Guiné-Bissau")).toBe(normalizar("guine bissau"));
  });
});

describe("achar país pelo que foi digitado", () => {
  const itens = [
    { codigo: "gw", nome: "Guiné-Bissau" },
    { codigo: "gq", nome: "Guiné Equatorial" },
    { codigo: "pg", nome: "Papua-Nova Guiné" },
    { codigo: "us", nome: "Estados Unidos", apelidos: ["EUA"] },
  ];
  const codigos = (texto: string) => procurar(texto, itens).map((p) => p.codigo);
  it("ignora acento e hífen, e põe na frente quem começa igual", () => {
    expect(codigos("guine")).toEqual(["gw", "gq", "pg"]);
    expect(codigos("GUINÉ BI")).toEqual(["gw"]);
  });
  it("aceita outro nome conhecido e devolve todos quando está vazio", () => {
    expect(codigos("eua")).toEqual(["us"]);
    expect(codigos("  ")).toHaveLength(4);
    expect(codigos("atlantida")).toEqual([]);
  });
  it("separa o trecho digitado sem mudar o nome", () => {
    expect(trecho("São Tomé e Príncipe", "tome")).toEqual(["São ", "Tomé", " e Príncipe"]);
    expect(trecho("Brasil", "zz")).toEqual(["Brasil", "", ""]);
  });
});
