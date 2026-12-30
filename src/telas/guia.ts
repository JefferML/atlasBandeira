// Guia de vexilologia.
import { FAMILIAS, GUIA, type ItemDoGuia } from "../base/dados";
import { el, porId } from "../base/dom";
import { t } from "../base/idioma";
import { bandeira } from "../pecas/bandeira";
import { DESENHOS } from "../pecas/desenhos";
import { desenho, fichaFamilia, tira } from "../pecas/ficha";
import { abrirJanela } from "../pecas/janela";

type Secao = "familias" | "partes" | "desenhos" | "principios";
let secao: Secao = "familias";

const cartao = (visual: HTMLElement, item: ItemDoGuia, extra?: HTMLElement) =>
  el("article", { classe: "conceito" }, visual, el("h2", {}, item.nome), el("p", {}, item.texto), extra);
const comDesenho = (i: ItemDoGuia) => desenho(DESENHOS[i.desenho], "desenho");

const conteudo: Record<Secao, () => HTMLElement[]> = {
  familias: () =>
    FAMILIAS.map((f) =>
      el(
        "button",
        { classe: "familia", onclick: () => abrirJanela(fichaFamilia(f)) },
        el(
          "div",
          { classe: "mosaico" },
          f.paises.slice(0, 4).map((c) => bandeira(c, "", "")),
        ),
        el("strong", {}, f.nome),
        el("span", { classe: "apoio" }, f.marca),
      ),
    ),
  partes: () => GUIA.partes.map((i) => cartao(comDesenho(i), i)),
  desenhos: () => GUIA.desenhos.map((i) => cartao(comDesenho(i), i, tira(i.exemplos))),
  principios: () => GUIA.principios.map((i) => cartao(bandeira(i.exemplos[0] ?? "br", "exemplo"), i)),
};

export function abrirGuia(nova: Secao = secao) {
  secao = nova;
  porId("guia").replaceChildren(
    el("div", { classe: "cabeca" }, el("h1", {}, t.guia.titulo), el("p", { classe: "apoio" }, t.guia.secoes[secao][1])),
    el(
      "div",
      { classe: "filtros" },
      (Object.keys(t.guia.secoes) as Secao[]).map((id) =>
        el(
          "button",
          { classe: "filtro", "aria-pressed": String(id === secao), onclick: () => abrirGuia(id) },
          t.guia.secoes[id][0],
        ),
      ),
    ),
    el("div", { classe: `grade ${secao}` }, conteudo[secao]()),
  );
}
