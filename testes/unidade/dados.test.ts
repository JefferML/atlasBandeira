// Confere os dados inteiros: um país ou território que falte em um arquivo quebraria a ficha dele.
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { normalizar } from "../../src/base/texto";
import ceu from "../../src/dados/ceu.json";
import duplas from "../../src/dados/duplas.json";
import enCurtos from "../../src/dados/en";
import enLongos from "../../src/dados/en/longos";
import familias from "../../src/dados/familias.json";
import fontes from "../../src/dados/fontes.json";
import geografia from "../../src/dados/geografia.json";
import guia from "../../src/dados/guia.json";
import mapa from "../../src/dados/mapa.json";
import paises from "../../src/dados/paises.json";
import proporcoes from "../../src/dados/proporcoes.json";
import ptCurtos from "../../src/dados/pt";
import ptLongos from "../../src/dados/pt/longos";
import recortes from "../../src/dados/recortes.json";
import territorios from "../../src/dados/territorios.json";
import { area } from "../../src/regras/area";
import type { Recorte } from "../../src/tipos";

const pt = { ...ptCurtos, ...ptLongos };
const en = { ...enCurtos, ...enLongos };
const PAISES = paises.map((p) => p.codigo);
const TERRITORIOS = territorios.map((t) => t.codigo);
const CODIGOS = [...PAISES, ...TERRITORIOS].sort();
const chaves = (o: object) => Object.keys(o).sort();
const R = recortes as unknown as Record<string, Recorte[]>;

describe("dados comuns", () => {
  it("tem 196 países e 58 territórios, sem repetir", () => {
    expect([PAISES.length, TERRITORIOS.length]).toEqual([196, 58]);
    expect(new Set(CODIGOS).size).toBe(196 + 58);
  });
  it("cada território diz a que país é ligado, e só Kosovo e o Saara Ocidental não têm um", () => {
    const soltos = territorios.filter((t) => !t.de).map((t) => t.codigo);
    expect(soltos.sort()).toEqual(["eh", "xk"]);
    expect(territorios.filter((t) => t.de && !PAISES.includes(t.de))).toEqual([]);
    const continentes = new Set(paises.map((p) => p.continente));
    for (const t of territorios) expect(continentes, t.codigo).toContain(t.continente);
  });
  it.each(Object.entries({ geografia, recortes, proporcoes, fontes, contornos: mapa.paises }))(
    "%s tem todos os países e territórios",
    (_, tabela) => {
      expect(chaves(tabela)).toEqual(CODIGOS);
    },
  );
  it("cada um tem a imagem da bandeira, e não sobra nenhuma", () => {
    expect(readdirSync("public/bandeiras").sort()).toEqual(CODIGOS.map((c) => `${c}.webp`).sort());
  });
  it("a fronteira aparece nos dois lados", () => {
    const g = geografia as Record<string, { vizinhos: string[] }>;
    const semVolta = CODIGOS.flatMap((c) =>
      (g[c]?.vizinhos ?? []).filter((v) => !g[v]?.vizinhos.includes(c)).map((v) => `${c}-${v}`),
    );
    expect(semVolta).toEqual([]);
  });
  it("todo contorno de parte tem área e fica dentro da bandeira", () => {
    for (const [codigo, lista] of Object.entries(R)) {
      for (const [cor, d] of lista) {
        expect(cor, codigo).toMatch(/^(#[0-9a-f]{6})?$/);
        expect(area(d), codigo).toBeGreaterThan(0);
        const n = (d.match(/[\d.]+/g) ?? []).map(Number);
        expect(Math.min(...n), codigo).toBeGreaterThanOrEqual(0);
        expect(Math.max(...n), codigo).toBeLessThanOrEqual(1000);
      }
    }
  });
  it("famílias, duplas e guia só citam bandeiras que existem", () => {
    const citados = [
      ...familias.flatMap((f) => f.paises),
      ...duplas.flat(),
      ...Object.values(guia)
        .flat()
        .flatMap((i) => ("exemplos" in i ? i.exemplos : [])),
    ];
    expect(citados.filter((c) => !CODIGOS.includes(c as string))).toEqual([]);
  });
  it("as fontes são endereços seguros", () => {
    for (const [codigo, lista] of Object.entries(fontes)) {
      expect(lista.length, codigo).toBeGreaterThan(0);
      for (const [nome, url] of lista) {
        expect(nome).toBeTruthy();
        expect(new URL(url as string).protocol, url).toBe("https:");
      }
    }
  });
  it("a página não tem HTML montado fora do lugar permitido", () => {
    const arquivos = readdirSync("src", { recursive: true, encoding: "utf8" }).filter((f) => f.endsWith(".ts"));
    const comHtml = arquivos.filter((f) =>
      /innerHTML|outerHTML|insertAdjacentHTML|document\.write|\beval\(|new Function/.test(
        readFileSync(`src/${f}`, "utf8"),
      ),
    );
    expect(comHtml.map((f) => f.replaceAll("\\", "/"))).toEqual(["base/dom.ts"]);
  });
  it("nenhum endereço de fora aparece no código do site", () => {
    const arquivos = readdirSync("src", { recursive: true, encoding: "utf8" }).filter(
      (f) => f.endsWith(".ts") || f.endsWith(".css"),
    );
    const deFora = arquivos.filter((f) =>
      /https?:\/\/(?!www\.w3\.org\/2000\/svg)/.test(readFileSync(`src/${f}`, "utf8")),
    );
    expect(deFora).toEqual(["base/site.ts"]); // só os links do rodapé e dos documentos
    expect(existsSync("public/_headers")).toBe(true);
  });
});

describe.each([
  ["português", pt],
  ["inglês", en],
])("textos em %s", (_, x) => {
  it("todos têm nome, capital, história e partes, e os territórios dizem a situação deles", () => {
    expect(chaves(x.paises)).toEqual(CODIGOS);
    expect(chaves(x.historias)).toEqual(CODIGOS);
    expect(chaves(x.partes)).toEqual(CODIGOS);
    for (const c of CODIGOS) {
      const h = x.historias[c];
      const textos = [
        x.paises[c]?.nome,
        x.paises[c]?.capital,
        h?.contexto,
        h?.origem,
        h?.simbolos,
        h?.curiosidade,
        ...(h?.detalhes ?? []).flat(),
        ...(x.partes[c] ?? []).flat(),
      ];
      for (const texto of textos) expect(texto?.trim(), c).toBeTruthy();
      expect(x.partes[c]?.length, c).toBe(R[c]?.length);
      expect(Boolean(x.paises[c]?.situacao), `situação: ${c}`).toBe(TERRITORIOS.includes(c));
    }
  });
  it("nenhum fica raso: pelo menos cinco curiosidades, sem título repetido, e nada de explicação solta", () => {
    const palavras = (texto = "") => texto.split(/\s+/).length;
    for (const c of CODIGOS) {
      const h = x.historias[c];
      const titulos = (h?.detalhes ?? []).map(([titulo]) => titulo);
      expect(titulos.length + 1, `curiosidades: ${c}`).toBeGreaterThanOrEqual(5);
      expect(new Set(titulos).size, `título repetido: ${c}`).toBe(titulos.length);
      const tudo = [
        h?.contexto,
        h?.origem,
        h?.simbolos,
        h?.curiosidade,
        ...(h?.detalhes ?? []).map(([, texto]) => texto),
      ];
      expect(palavras(tudo.join(" ")), `tamanho: ${c}`).toBeGreaterThan(180);
      // Curiosidade não é etiqueta: cada uma conta uma história, e não só um nome ou um número.
      for (const [titulo, texto] of [["a principal", h?.curiosidade], ...(h?.detalhes ?? [])])
        expect(palavras(texto), `${c}, ${titulo}`).toBeGreaterThanOrEqual(15);
      expect(palavras(h?.simbolos), `símbolos: ${c}`).toBeGreaterThanOrEqual(10);
      for (const [parte, texto] of x.partes[c] ?? [])
        expect(palavras(texto), `${c}, ${parte}`).toBeGreaterThanOrEqual(3);
    }
  });
  it("não há dois nomes que se confundam ao digitar", () => {
    const nomes = CODIGOS.flatMap((c) =>
      [x.paises[c]?.nome ?? "", ...(x.paises[c]?.apelidos ?? [])].map((n) => normalizar(n)),
    );
    // Muita gente chama o Reino Unido de Inglaterra, e a Inglaterra também tem a bandeira dela.
    const doisSentidos = [x.paises["gb-eng"]?.nome.toLowerCase()];
    expect(nomes.filter((n, i) => nomes.indexOf(n) !== i)).toEqual(doisSentidos);
  });
  it("famílias, duplas, guia, céu e perguntas estão completos", () => {
    expect(chaves(x.familias)).toEqual(familias.map((f) => f.id).sort());
    expect(chaves(x.duplas)).toEqual(duplas.map((d) => d.join("-")).sort());
    for (const secao of ["partes", "desenhos", "principios"] as const)
      expect(x.guia[secao].length).toBe(guia[secao].length);
    expect(x.ceu.estrelas.length).toBe(ceu.length);
    expect(chaves(x.ceu.constelacoes)).toEqual([...new Set(ceu.map((e) => e.constelacao))].sort());
    expect(x.perguntas.length).toBe(pt.perguntas.length);
    for (const q of x.perguntas) {
      expect(q.erradas.length, q.pergunta).toBe(3);
      expect(new Set([q.certa, ...q.erradas]).size, q.pergunta).toBe(4);
    }
  });
});

describe("instalação", () => {
  it("o package-lock tem as peças de Windows, Linux e Mac, para o PC e o GitHub instalarem igual", () => {
    const { packages } = JSON.parse(readFileSync("package-lock.json", "utf8")) as { packages: object };
    const nomes = Object.keys(packages).join("\n");
    for (const sistema of ["win32-x64", "linux-x64", "darwin-arm64"]) {
      expect(nomes, sistema).toContain(`@biomejs/cli-${sistema}`);
      expect(nomes, sistema).toContain(`@rolldown/binding-${sistema}`);
    }
  });
  it("todo pacote tem o resumo que confere o download e vem do registro oficial", () => {
    const { packages } = JSON.parse(readFileSync("package-lock.json", "utf8")) as {
      packages: Record<string, { integrity?: string; resolved?: string }>;
    };
    const suspeitos = Object.entries(packages)
      .filter(([nome]) => nome !== "") // o primeiro item é o próprio projeto
      .filter(([, p]) => !p.integrity?.startsWith("sha512-") || !p.resolved?.startsWith("https://registry.npmjs.org/"));
    expect(suspeitos.map(([nome]) => nome)).toEqual([]);
  });
});

describe("as duas línguas", () => {
  it("privacidade e termos têm as mesmas partes, e todo link entre chaves existe", () => {
    const forma = (textos: typeof pt) =>
      Object.values(textos.documentos).map(({ partes }) =>
        partes.map(([, blocos]) => blocos.map((b) => (typeof b === "string" ? "texto" : b.length))),
      );
    expect(forma(en)).toEqual(forma(pt));
    for (const textos of [pt, en]) {
      const links = JSON.stringify(textos.documentos).match(/\{\w+\}/g) ?? [];
      expect(new Set(links)).toEqual(new Set(["{ranking}", "{contato}", "{codigo}", "{privacidade}"]));
    }
  });
  it("têm o mesmo número de curiosidades e de partes em cada país", () => {
    for (const c of CODIGOS) {
      expect(en.historias[c]?.detalhes.length, c).toBe(pt.historias[c]?.detalhes.length);
      expect(en.partes[c]?.length, c).toBe(pt.partes[c]?.length);
    }
  });
  it("não deixam texto em português na versão em inglês", () => {
    const sobrou = Object.entries(en)
      .filter(([arquivo]) => arquivo !== "fontes")
      .flatMap(
        ([arquivo, x]) =>
          JSON.stringify(x)
            .match(/"[^"]*\b(?:que|não|uma|para|foi|também|pela)\b[^"]*"/g)
            ?.map((t) => `${arquivo}: ${t}`) ?? [],
      );
    expect(sobrou).toEqual([]);
  });
  it("só traduzem nome de fonte que existe", () => {
    const usadas = new Set(Object.values(fontes).flatMap((l) => l.map(([nome]) => nome)));
    expect(chaves(en.fontes).filter((n) => !usadas.has(n))).toEqual([]);
  });
});
