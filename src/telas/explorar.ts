// Cards aleatórios: a frente faz uma pergunta e o verso explica.
import { FAMILIAS, GUIA, type ItemDoGuia, PAISES, pais, pegar, TEXTOS } from "../base/dados";
import { animar, el, porId } from "../base/dom";
import { t } from "../base/idioma";
import { naTela } from "../base/navegacao";
import { embaralhar, sortear } from "../base/sorteio";
import { bandeira } from "../pecas/bandeira";
import { DESENHOS } from "../pecas/desenhos";
import { abrirPais, desenho, ficha, fichaFamilia, tira } from "../pecas/ficha";
import { janelaAberta } from "../pecas/janela";
import type { Familia, Par } from "../tipos";

type Carta =
  | { tipo: "bandeira"; codigo: string }
  | { tipo: "fato"; codigo: string; fato: Par }
  | { tipo: "familia"; familia: Familia }
  | { tipo: "conceito"; item: ItemDoGuia; pergunta: string };
type Filtro = "tudo" | Carta["tipo"];

let filtro: Filtro = "tudo";
let cartas: Carta[] = [];
let posicao = 0;
let virada = false;

const todas = (): Carta[] => [
  ...PAISES.map(({ codigo }): Carta => ({ tipo: "bandeira", codigo })),
  // Uma curiosidade sorteada por país, para o baralho não ficar só com elas.
  ...PAISES.map(
    ({ codigo }): Carta => ({ tipo: "fato", codigo, fato: sortear(pegar(TEXTOS.historias, codigo).detalhes) }),
  ),
  ...FAMILIAS.map((familia): Carta => ({ tipo: "familia", familia })),
  ...GUIA.partes.map((item): Carta => ({ tipo: "conceito", item, pergunta: t.explorar.parteEmLaranja })),
  ...GUIA.desenhos.map((item): Carta => ({ tipo: "conceito", item, pergunta: t.explorar.tipoDeDesenho })),
];

function frente(c: Carta): Node[] {
  if (c.tipo === "bandeira") return [bandeira(c.codigo, "grande", t.jogo.identificar), el("h2", {}, t.jogo.deQuePais)];
  if (c.tipo === "fato") {
    return [
      bandeira(c.codigo, "grande"),
      el("h2", {}, `${pais(c.codigo).nome}: ${c.fato[0]}`),
      el("p", { classe: "apoio" }, t.explorar.sabeEssa),
    ];
  }
  if (c.tipo === "familia") {
    return [
      el(
        "div",
        { classe: "leque" },
        c.familia.paises.slice(0, 6).map((p) => bandeira(p, "", "")),
      ),
      el("h2", {}, t.explorar.emComum),
    ];
  }
  return [desenho(DESENHOS[c.item.desenho], "desenho-grande"), el("h2", {}, c.pergunta)];
}

function verso(c: Carta): HTMLElement {
  if (c.tipo === "bandeira") return ficha(c.codigo);
  if (c.tipo === "familia") return fichaFamilia(c.familia);
  if (c.tipo === "fato") {
    return el(
      "article",
      { classe: "ficha-familia" },
      bandeira(c.codigo, "desenho-medio"),
      el("h2", {}, `${pais(c.codigo).nome}: ${c.fato[0]}`),
      el("p", {}, c.fato[1]),
      el("button", { classe: "botao claro", onclick: () => abrirPais(c.codigo) }, t.explorar.fichaCompleta),
    );
  }
  return el(
    "article",
    { classe: "ficha-familia" },
    desenho(DESENHOS[c.item.desenho], "desenho-medio"),
    el("h2", {}, c.item.nome),
    el("p", {}, c.item.texto),
    c.item.exemplos.length > 0 && tira(c.item.exemplos),
  );
}

export function abrirExplorar(novo: Filtro = filtro) {
  filtro = novo;
  cartas = embaralhar(todas().filter((c) => filtro === "tudo" || c.tipo === filtro));
  posicao = 0;
  virada = false;
  desenhar();
}

function andar(passo: number) {
  posicao = (posicao + passo + cartas.length) % cartas.length;
  virada = false;
  desenhar(passo > 0 ? "entra-direita" : "entra-esquerda");
}
function virar() {
  virada = !virada;
  desenhar("vira");
  porId("virar").focus({ preventScroll: true });
}

function desenhar(animacao = "") {
  const carta = cartas[posicao];
  if (!carta) return;
  const card = el(
    "div",
    { classe: `carta ${virada ? "verso" : "frente"}`, id: "carta", "aria-live": "polite" },
    virada ? verso(carta) : frente(carta),
  );
  if (!virada) card.onclick = virar;
  porId("explorar").replaceChildren(
    el("div", { classe: "cabeca" }, el("h1", {}, t.paginas.explorar), el("p", { classe: "apoio" }, t.explorar.explica)),
    el(
      "div",
      { classe: "filtros" },
      (Object.keys(t.explorar.filtros) as Filtro[]).map((id) =>
        el(
          "button",
          { classe: "filtro", "aria-pressed": String(id === filtro), onclick: () => abrirExplorar(id) },
          t.explorar.filtros[id],
        ),
      ),
    ),
    card,
    el(
      "div",
      { classe: "controles" },
      el("button", { classe: "botao claro", onclick: () => andar(-1) }, t.explorar.anterior),
      el("button", { classe: "botao", id: "virar", onclick: virar }, virada ? t.explorar.verFrente : t.explorar.virar),
      el("button", { classe: "botao claro", id: "proximo", onclick: () => andar(1) }, t.explorar.proximo),
    ),
  );
  if (animacao) animar(card, animacao);
}

export function ligarSetas() {
  document.addEventListener("keydown", (e) => {
    if (!naTela("explorar") || janelaAberta() || e.defaultPrevented) return;
    if (e.key === "ArrowRight") andar(1);
    if (e.key === "ArrowLeft") andar(-1);
  });
}
