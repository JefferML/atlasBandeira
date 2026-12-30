// Tela inicial: o mapa que se pinta e a chamada para a bandeira do dia.
import { ehTerritorio, PAISES, pais, pegar, TERRITORIOS, TEXTOS } from "../base/dados";
import { el, porId, svg } from "../base/dom";
import { t } from "../base/idioma";
import { irPara } from "../base/navegacao";
import { Progresso } from "../base/progresso";
import { jogar } from "../jogo/partida";
import { bandeira } from "../pecas/bandeira";
import { ICONES } from "../pecas/desenhos";
import { abrirPais } from "../pecas/ficha";
import { criarMapa } from "../pecas/mapa";
import { numeroDoDesafio } from "../regras/diaria";
import { hojeNoDesafio } from "./diaria";

let certos = new Set<string>();
let revisar = new Set<string>();
export const Mapa = criarMapa({
  completo: true,
  aoEscolher: abrirPais,
  situacao: (codigo) => (revisar.has(codigo) ? "revisar" : certos.has(codigo) ? "certo" : ""),
});

function doDia(): HTMLElement {
  const hoje = hojeNoDesafio();
  const numero = numeroDoDesafio(hoje.dia);
  return el(
    "article",
    { classe: "do-dia" },
    hoje.acabou ? bandeira(hoje.codigo) : svg(ICONES.diaria ?? "", "do-dia-icone"),
    el(
      "div",
      {},
      el("p", { classe: "apoio" }, t.diaria.titulo(numero)),
      el(
        "h2",
        {},
        hoje.acabou ? pais(hoje.codigo).nome : hoje.palpites.length ? t.inicio.diaContinua : t.inicio.diaChamada,
      ),
      el("p", {}, hoje.acabou ? pegar(TEXTOS.historias, hoje.codigo).curiosidade : t.inicio.diaTexto),
    ),
    el(
      "button",
      { classe: `botao ${hoje.acabou ? "claro" : ""}`, id: "abrir-dia", onclick: () => irPara("diaria") },
      hoje.acabou ? t.inicio.diaResultado : t.inicio.diaJogar,
    ),
  );
}

function jaAcertou(): string {
  const deTerritorio = [...certos].filter(ehTerritorio).length;
  return t.inicio.acertou(certos.size - deTerritorio, PAISES.length, deTerritorio, TERRITORIOS.length);
}

export function desenharInicio() {
  certos = new Set(Progresso.acertados());
  revisar = new Set(Progresso.pendentes());
  porId("inicio").replaceChildren(
    el(
      "div",
      { classe: "abertura" },
      el(
        "div",
        {},
        el("h1", {}, t.inicio.titulo),
        el("p", { classe: "apoio" }, certos.size ? jaAcertou() : t.inicio.convite),
      ),
      el("button", { classe: "botao", id: "comecar", onclick: () => jogar("opcoes") }, t.inicio.jogarClassico),
    ),
    Mapa.elemento(),
    doDia(),
  );
}
