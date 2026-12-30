// Ficha de um país (bandeira, história, mapa) e de uma família.
import { ehTerritorio, FONTES, familiasDe, GEOGRAFIA, pais, pegar, TEXTOS, territoriosDe } from "../base/dados";
import { el, svg } from "../base/dom";
import { numero, populacao, t } from "../base/idioma";
import type { Familia, Par } from "../tipos";
import { anatomia } from "./anatomia";
import { bandeira } from "./bandeira";
import { ceuDoBrasil } from "./ceu";
import { mapaDoPais } from "./contornos";
import { abrirJanela } from "./janela";

// Abas: mostra um texto por vez em vez de uma página comprida. Setas trocam de aba, como o padrão da web pede.
let grupos = 0;
function abas(itens: [nome: string, conteudo: () => Node | Node[]][], inicial = 0): HTMLElement {
  const grupo = `abas-${++grupos}`;
  const painel = el("div", { classe: "aba-painel", role: "tabpanel", id: `${grupo}-painel`, tabindex: 0 });
  const botoes = itens.map(([nome], i) =>
    el(
      "button",
      { classe: "aba", role: "tab", id: `${grupo}-${i}`, "aria-controls": painel.id, onclick: () => abrir(i) },
      nome,
    ),
  );
  function abrir(i: number) {
    botoes.forEach((b, j) => {
      b.setAttribute("aria-selected", String(i === j));
      b.tabIndex = i === j ? 0 : -1;
    });
    painel.setAttribute("aria-labelledby", `${grupo}-${i}`);
    painel.replaceChildren(...[itens[i]?.[1]() ?? []].flat());
  }
  const lista = el("div", { classe: "aba-lista", role: "tablist" }, botoes);
  lista.onkeydown = (e) => {
    const atual = botoes.indexOf(e.target as HTMLButtonElement);
    const passo = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
    if (atual < 0 || !passo) return;
    e.preventDefault();
    e.stopPropagation();
    const novo = (atual + passo + botoes.length) % botoes.length;
    abrir(novo);
    botoes[novo]?.focus();
  };
  abrir(Math.min(inicial, itens.length - 1));
  return el("div", { classe: "abas" }, lista, painel);
}

// Títulos à vista e um texto por vez, com botão para seguir ao próximo.
function leitor(itens: Par[]): HTMLElement {
  let atual = 0;
  const texto = el("div", { classe: "leitor-texto", "aria-live": "polite" });
  const conta = el("span", { classe: "apoio" });
  const botoes = itens.map(([titulo], i) => el("button", { classe: "assunto", onclick: () => abrir(i) }, titulo));
  function abrir(i: number) {
    atual = (i + itens.length) % itens.length;
    botoes.forEach((b, j) => {
      b.setAttribute("aria-pressed", String(j === atual));
    });
    const [titulo, corpo] = itens[atual] ?? ["", ""];
    texto.replaceChildren(el("h3", {}, titulo), el("p", {}, corpo));
    conta.textContent = t.ficha.contagem(atual + 1, itens.length);
  }
  abrir(0);
  return el(
    "div",
    { classe: "leitor" },
    texto,
    el(
      "div",
      { classe: "leitor-passos" },
      conta,
      el("button", { classe: "botao claro pequeno", onclick: () => abrir(atual + 1) }, t.ficha.proximaCuriosidade),
    ),
    el("div", { classe: "assuntos" }, botoes),
  );
}

export const tira = (codigos: string[]): HTMLElement =>
  el(
    "div",
    { classe: "tira" },
    codigos.map((c) =>
      el("button", { classe: "tira-item", onclick: () => abrirPais(c) }, bandeira(c, "", ""), pais(c).nome),
    ),
  );

function dadosDoPais(codigo: string) {
  const g = pegar(GEOGRAFIA, codigo);
  const dado = (nome: string, valor: string) => el("div", {}, el("dt", {}, nome), el("dd", {}, valor));
  return el(
    "dl",
    { classe: "dados" },
    dado(t.ficha.continente, t.continentes[pais(codigo).continente]),
    dado(t.ficha.capital, pegar(TEXTOS.paises, codigo).capital),
    dado(t.ficha.populacao, g.populacao ? populacao(g.populacao) : t.ficha.semMoradores),
    dado(t.ficha.area, `${numero(g.area)} km²`),
  );
}

const ligados = (rotulo: string, codigos: string[]) =>
  codigos.length > 0 &&
  el(
    "div",
    { classe: "vizinhos" },
    el("span", {}, rotulo),
    codigos.map((c) => el("button", { onclick: () => abrirPais(c) }, pais(c).nome)),
  );

function vizinhos(codigo: string) {
  const { vizinhos: lista } = pegar(GEOGRAFIA, codigo);
  const { de } = pais(codigo);
  return el(
    "div",
    {},
    lista.length ? ligados(t.ficha.vizinhos, lista) : el("p", { classe: "apoio" }, t.ficha.semVizinhos),
    de && ligados(t.ficha.ligadoA, [de]),
    ligados(
      t.ficha.territorios,
      territoriosDe(codigo).map((p) => p.codigo),
    ),
  );
}

const fontes = (codigo: string) =>
  el(
    "div",
    {},
    el("p", {}, t.ficha.fontes),
    el(
      "ul",
      { classe: "fontes" },
      pegar(FONTES, codigo).map(([nome, url]) =>
        el("li", {}, el("a", { href: url, target: "_blank", rel: "noopener noreferrer" }, TEXTOS.fontes[nome] ?? nome)),
      ),
    ),
    pegar(GEOGRAFIA, codigo).populacao > 0 &&
      el("p", { classe: "apoio" }, t.ficha.estimativa(pegar(GEOGRAFIA, codigo).ano)),
  );

const daFamilia = (f: Familia) => [
  el("h3", {}, `${f.nome}: ${f.marca.charAt(0).toLowerCase()}${f.marca.slice(1)}`),
  el("p", {}, f.licao),
  tira(f.paises),
];

interface OpcoesDaFicha {
  aba?: "familia";
  /** Parte da bandeira que já vem acesa */
  parte?: number;
}

// A ficha cabe na tela: bandeira por partes de um lado e um assunto por vez do outro.
export function ficha(codigo: string, { aba, parte }: OpcoesDaFicha = {}): HTMLElement {
  const h = pegar(TEXTOS.historias, codigo);
  const { situacao } = pegar(TEXTOS.paises, codigo);
  const familias = familiasDe(codigo);
  const itens: [string, () => Node | Node[]][] = [
    [
      t.ficha.historia,
      () => [
        el("h3", {}, ehTerritorio(codigo) ? t.ficha.oLugar : t.ficha.oPais),
        el("p", {}, h.contexto),
        el("h3", {}, t.ficha.aBandeira),
        el("p", {}, h.origem),
      ],
    ],
    [t.ficha.curiosidades, () => leitor([[t.ficha.voceSabia, h.curiosidade], ...h.detalhes])],
  ];
  if (codigo === "br") itens.push([t.ficha.oCeu, ceuDoBrasil]);
  itens.push([t.ficha.noMapa, () => [mapaDoPais(codigo), vizinhos(codigo)]]);
  if (familias.length) itens.push([t.ficha.familia, () => familias.flatMap(daFamilia)]);
  itens.push([t.ficha.abaFontes, () => fontes(codigo)]);
  const inicial = aba === "familia" ? itens.findIndex(([nome]) => nome === t.ficha.familia) : 0;
  return el(
    "article",
    { classe: "ficha" },
    el(
      "header",
      { classe: "ficha-topo" },
      el("h2", {}, pais(codigo).nome),
      situacao && el("p", { classe: "situacao" }, situacao),
      dadosDoPais(codigo),
    ),
    anatomia(codigo, parte),
    abas(itens, Math.max(inicial, 0)),
  );
}

export const fichaFamilia = (f: Familia): HTMLElement =>
  el(
    "article",
    { classe: "ficha-familia" },
    el("h2", {}, f.nome),
    el("p", { classe: "apoio" }, f.marca),
    tira(f.paises),
    el("p", {}, f.licao),
  );

export const abrirPais = (codigo: string): void => abrirJanela(ficha(codigo));

/** Usado por quem precisa mostrar um desenho do guia. */
export const desenho = (marcacao: string | undefined, classe: string) => svg(marcacao ?? "", classe);
