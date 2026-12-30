// A página pré-desenhada: cabeçalho, menu, título e mapa prontos dentro do index.html, para a pessoa ver o site
// antes de o programa chegar. Roda só na hora de montar o site (veja vite.config.ts) e não vai para o navegador.
// Usa as mesmas classes da página de verdade: por isso fica no mesmo lugar e a troca não se nota.
import silhueta from "./dados/silhueta.json" with { type: "json" };
import { en } from "./idioma/en.ts";
import { pt } from "./idioma/pt.ts";
import { ICONES, traco } from "./pecas/desenhos.ts";
import { MARCA } from "./pecas/marca.ts";
import { ITENS, PAGINAS } from "./pecas/menu.ts";

const REGIOES = ["americas", "europa", "africa", "asia", "oceania"] as const;

function pagina(idioma: "pt" | "en"): string {
  const t = idioma === "pt" ? pt : en;
  const paginas = Object.entries(PAGINAS)
    .map(([id, forma]) => {
      const nome = t.paginas[id as keyof typeof PAGINAS];
      return `<span class="aba-pagina"${id === "inicio" ? ' data-atual=""' : ""}><span>${traco(forma)}</span>${nome}</span>`;
    })
    .join("");
  const modos = ITENS.map(
    (id) =>
      `<span class="item-modo"${id === "revisao" ? ' data-revisao=""' : ""}><span class="modo-icone">${ICONES[id]}</span><span>${t.modos[id][0]}<small>${t.modos[id][1]}</small></span></span>`,
  ).join("");
  const progresso = [...REGIOES.map((id) => t.continentes[id]), t.territorios]
    .map((nome) => `<span class="continente"><span>${nome}</span><span class="trilho"></span></span>`)
    .join("");
  const filtros = [t.mapa.mundo, ...REGIOES.map((id) => t.continentes[id])]
    .map((nome, i) => `<span class="filtro"${i ? "" : ' aria-pressed="true"'}>${nome}</span>`)
    .join("");
  return `<div class="esqueleto" data-idioma="${idioma}">
<div class="topo"><span class="marca">${MARCA}<span>${t.titulo}</span></span><div class="paginas">${paginas}</div></div>
<div class="corpo"><div class="lateral"><p class="titulo-lateral">${t.lateral.jogar}</p><div class="modos">${modos}</div><div class="progresso"><p class="titulo-lateral">${t.lateral.progresso}</p>${progresso}</div></div>
<div class="conteudo"><div class="tela so-inicio"><div class="abertura"><div><p class="titulo-grande">${t.inicio.titulo}</p><p class="apoio">${t.inicio.convite}</p></div><span class="botao">${t.inicio.jogarClassico}</span></div>
<div class="atlas"><div class="atlas-barra"><div class="filtros">${filtros}</div><div class="atlas-busca"><span class="campo-vazio">${t.mapa.buscar}</span><span class="filtro">${t.mapa.sortear}</span></div></div>
<div class="quadro"><div class="agua"><svg class="mundo" viewBox="40 22 1390 572"><use href="#silhueta"/></svg></div></div></div></div>
<div class="tela so-outra"><span class="vulto titulo"></span><span class="vulto linha"></span><span class="vulto cartao"></span></div></div></div></div>`;
}

export const esqueleto = (): string =>
  `<svg width="0" height="0" class="so-definicao"><defs><path id="silhueta" class="silhueta" d="${silhueta.terra}"/></defs></svg>${pagina("pt")}${pagina("en")}`;
