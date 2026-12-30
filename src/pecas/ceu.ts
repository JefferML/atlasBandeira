// Mapa das estrelas da bandeira do Brasil: tocar em uma mostra o estado e a constelação.
import { ESTRELAS, pegar, TEXTOS } from "../base/dados";
import { el, svg } from "../base/dom";
import { t } from "../base/idioma";

const RAIO = [0, 27, 23, 19, 16, 13]; // tamanho 1 é a maior

function pontas({ x, y, tamanho }: { x: number; y: number; tamanho: number }): string {
  return Array.from({ length: 10 }, (_, i) => {
    const a = (i * Math.PI) / 5 - Math.PI / 2;
    const r = (RAIO[tamanho] ?? 13) * (i % 2 ? 0.45 : 1.25);
    return `${(x + r * Math.cos(a)).toFixed(1)},${(y + r * Math.sin(a)).toFixed(1)}`;
  }).join(" ");
}

export function ceuDoBrasil(): HTMLElement {
  const { constelacoes } = TEXTOS.ceu;
  const globo = svg(
    `<svg viewBox="-745 -745 1490 1490" role="group" aria-label="${t.ceu.globo}">
    <defs><clipPath id="ceu-corte"><circle r="735"/></clipPath></defs><circle r="735" class="ceu-fundo"/>
    <path class="ceu-faixa" clip-path="url(#ceu-corte)" d="m-2205 1470a1785 1785 0 0 1 3570 0h-105a1680 1680 0 1 0 -3360 0z"/>
    ${ESTRELAS.map(
      (e) => `<g class="estrela" tabindex="0" role="button" aria-label="${e.estado}: ${e.estrela}">
      <circle cx="${e.x}" cy="${e.y}" r="44"/><polygon points="${pontas(e)}"/></g>`,
    ).join("")}</svg>`,
    "ceu-globo",
  );
  const legenda = el("div", { classe: "ceu-legenda", "aria-live": "polite" });
  const pontos = [...globo.querySelectorAll<SVGGElement>(".estrela")];
  const siglas = Object.keys(constelacoes);
  const botoes = siglas.map((sigla) =>
    el("button", { classe: "filtro", onclick: () => mostrar(sigla) }, pegar(constelacoes, sigla)[0]),
  );

  function mostrar(sigla: string, indice = -1) {
    pontos.forEach((p, i) => {
      p.classList.toggle("acesa", ESTRELAS[i]?.constelacao === sigla);
      p.classList.toggle("escolhida", i === indice);
    });
    botoes.forEach((b, i) => {
      b.setAttribute("aria-pressed", String(siglas[i] === sigla));
    });
    const [nome, texto] = pegar(constelacoes, sigla);
    const escolhida = ESTRELAS[indice];
    legenda.replaceChildren(
      escolhida
        ? el("p", {}, el("strong", {}, escolhida.estado), `: ${escolhida.estrela}.`)
        : el(
            "p",
            {},
            el("strong", {}, nome),
            `: ${ESTRELAS.filter((e) => e.constelacao === sigla)
              .map((e) => e.estado)
              .join(", ")}.`,
          ),
      el("p", {}, texto),
    );
  }
  pontos.forEach((p, i) => {
    const escolher = () => mostrar(ESTRELAS[i]?.constelacao ?? "Cru", i);
    p.onclick = escolher;
    p.onkeydown = (e) => {
      if (e.key !== "Enter" && e.key !== " ") return;
      e.preventDefault();
      escolher();
    };
  });
  mostrar("Cru");
  return el(
    "div",
    { classe: "ceu" },
    globo,
    el(
      "div",
      {},
      el("p", { classe: "apoio" }, t.ceu.toque),
      legenda,
      el("div", { classe: "ceu-constelacoes" }, botoes),
    ),
  );
}
