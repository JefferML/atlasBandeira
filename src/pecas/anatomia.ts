// A bandeira dividida em partes. Usada na ficha, na bandeira do dia, em "Qual parte é esta?" e em "Monte a bandeira".
import { PROPORCOES, pegar, RECORTES, TEXTOS } from "../base/dados";
import { el, svg } from "../base/dom";
import { t } from "../base/idioma";
import { area } from "../regras/area";
import { semMovimento } from "./andorinhas";
import { bandeira } from "./bandeira";
import { traco } from "./desenhos";
import { aoVento } from "./vento";

/** Índices das partes, da maior para a menor. */
export const porTamanho = (codigo: string): number[] =>
  pegar(RECORTES, codigo)
    .map(([, d], i) => [i, area(d)] as const)
    .sort((a, b) => b[1] - a[1])
    .map(([i]) => i);

const caminho = (codigo: string, i: number) => pegar(RECORTES, codigo)[i]?.[1] ?? "";

function pano(codigo: string, alt: string | undefined, camada: HTMLElement) {
  return el(
    "div",
    { classe: "anatomia-pano", style: `--proporcao:${pegar(PROPORCOES, codigo)}` },
    bandeira(codigo, "grande", alt),
    camada,
  );
}

// Um véu cobre a bandeira toda e abre um buraco na parte escolhida.
function acender(camada: HTMLElement, codigo: string, i: number) {
  const [veu, contorno] = camada.querySelectorAll<SVGPathElement>(".veu, .contorno");
  camada.classList.toggle("acesa", i >= 0);
  if (i < 0 || !veu || !contorno) return;
  const d = caminho(codigo, i);
  veu.setAttribute("d", `M-6 -6H1006V1006H-6Z${d}`);
  contorno.setAttribute("d", d);
  // Traço mais fino em desenho fino, para o contorno não cobrir a própria figura (letras, estrelas miúdas).
  const espessura = (2 * area(d)) / contorno.getTotalLength();
  contorno.style.strokeWidth = String(Math.min(Math.max(espessura / 14, 0.4), 1.5));
}

const VEU = `<path class="veu" fill-rule="evenodd"/><path class="contorno"/>`;
const quadro = (miolo: string) =>
  `<svg viewBox="0 0 1000 1000" preserveAspectRatio="none" aria-hidden="true">${miolo}</svg>`;

// A bandeira aparece limpa. Cada faixa, estrela ou brasão é uma área de toque:
// a escolhida fica acesa e o resto clareia. A lista embaixo faz o mesmo, também pelo teclado.
export function anatomia(codigo: string, inicial = -1): HTMLElement {
  const partes = pegar(TEXTOS.partes, codigo);
  const recortes = pegar(RECORTES, codigo);
  let atual = -1;
  const zonas = porTamanho(codigo)
    // A margem invisível em volta ajuda a acertar o que é fino ou miúdo.
    .map((i) => {
      const d = caminho(codigo, i);
      return `<path class="margem" data-i="${i}" d="${d}"/><path class="zona" data-i="${i}" fill-rule="evenodd" d="${d}"/>`;
    })
    .join("");
  const camada = svg(quadro(VEU + zonas), "anatomia-camada");
  const texto = el("div", { classe: "parte-texto", "aria-live": "polite" });

  const botao = (i: number, cor: string | null, nome: string) =>
    el(
      "button",
      {
        classe: "nome-parte",
        onclick: () => escolher(i),
        onpointerenter: (e: PointerEvent) => e.pointerType === "mouse" && acender(camada, codigo, i),
        onpointerleave: () => acender(camada, codigo, atual),
      },
      cor !== null && el("i", { classe: cor ? "" : "figura", style: cor ? `background:${cor}` : "" }),
      nome,
    );
  const nomes = [
    botao(-1, null, t.ficha.bandeiraInteira),
    ...partes.map(([nome], i) => botao(i, recortes[i]?.[0] ?? "", nome)),
  ];

  function escolher(i: number) {
    if (palco.querySelector(".vento")) soprar(false);
    atual = i;
    acender(camada, codigo, i);
    nomes.forEach((b, j) => {
      b.setAttribute("aria-pressed", String(j === i + 1));
    });
    const parte = partes[i];
    texto.replaceChildren(
      ...(parte
        ? [el("h3", {}, parte[0]), el("p", {}, parte[1])]
        : [el("p", {}, pegar(TEXTOS.historias, codigo).simbolos), el("p", { classe: "apoio" }, t.ficha.toque)]),
    );
  }
  const palco = el("div", { classe: "anatomia-palco" }, pano(codigo, undefined, camada));
  // Ao vento, a bandeira cobre a camada das partes. Escolher uma parte acalma o vento.
  function soprar(liga: boolean) {
    const caixa = palco.querySelector<HTMLElement>(".anatomia-pano");
    const imagem = caixa?.querySelector("img");
    caixa?.querySelector(".vento")?.remove();
    caixa?.classList.toggle("ao-vento", liga);
    if (liga && imagem) caixa?.append(aoVento(imagem));
    vento.setAttribute("aria-pressed", String(liga));
  }
  const vento = el(
    "button",
    {
      classe: "soprar",
      title: t.ficha.aoVento,
      "aria-label": t.ficha.aoVento,
      "aria-pressed": "false",
      onclick: () => {
        const liga = vento.getAttribute("aria-pressed") !== "true";
        if (liga) escolher(-1);
        soprar(liga);
      },
    },
    svg(traco("M3 9h11a3 3 0 1 0-3-3M3 13h15a3 3 0 1 1-3 3M3 17h7a2 2 0 1 1-2 2")),
  );
  if (!semMovimento()) palco.append(vento);

  camada.onclick = (e) => {
    const i = Number((e.target as SVGElement).dataset.i ?? -1);
    escolher(i === atual ? -1 : i);
  };
  escolher(inicial);
  return el("div", { classe: "anatomia" }, palco, el("div", { classe: "nomes-partes" }, nomes), texto);
}

/** Só uma parte acesa, sem toque. */
export function parteAcesa(codigo: string, i: number): HTMLElement {
  const camada = svg(quadro(VEU), "anatomia-camada");
  // O contorno só pode ser medido depois de entrar na página.
  requestAnimationFrame(() => acender(camada, codigo, i));
  return el("div", { classe: "anatomia-palco" }, pano(codigo, t.jogo.identificar, camada));
}

let contador = 0;
/** Bandeira coberta por um papel opaco. "mostrar" recorta no papel as partes pedidas. */
export function coberta(codigo: string, alt: string, vagas = "") {
  const id = `papel-${++contador}`;
  const camada = svg(
    quadro(`<mask id="${id}" maskUnits="userSpaceOnUse" x="-20" y="-20" width="1040" height="1040"><path d="M-20 -20H1020V1020H-20Z" fill="#fff"/><g class="furos"></g></mask>
      <path class="papel" d="M-6 -6H1006V1006H-6Z" mask="url(#${id})"/>${vagas}`),
    "anatomia-camada",
  );
  if (vagas) camada.querySelector("svg")?.removeAttribute("aria-hidden");
  const furos = camada.querySelector(".furos");
  return {
    elemento: el("div", { classe: "anatomia-palco" }, pano(codigo, alt, camada)),
    camada,
    mostrar(indices: number[]) {
      furos?.replaceChildren(
        ...indices.map((i) => {
          const furo = document.createElementNS("http://www.w3.org/2000/svg", "path");
          furo.setAttribute("d", caminho(codigo, i));
          furo.setAttribute("class", "furo");
          return furo;
        }),
      );
    },
    descobrir() {
      camada.querySelector(".papel")?.classList.add("sumindo");
    },
  };
}

/** Áreas vazias da bandeira, para montar: cada uma é um botão. */
export const vagasDe = (codigo: string): string =>
  porTamanho(codigo)
    .map(
      (i) =>
        `<path class="vaga-parte" data-i="${i}" tabindex="0" role="button" fill-rule="evenodd" d="${caminho(codigo, i)}"/>`,
    )
    .join("");

/** Recorte de uma figura (brasão, estrela, animal) para virar peça. */
export function miniatura(codigo: string, i: number): HTMLElement {
  const d = caminho(codigo, i);
  const n = (d.match(/[\d.]+/g) ?? []).map(Number);
  const xs = n.filter((_, k) => k % 2 === 0);
  const ys = n.filter((_, k) => k % 2 === 1);
  const [x1, y1] = [Math.min(...xs), Math.min(...ys)];
  const [l, a] = [Math.max(...xs) - x1, Math.max(...ys) - y1];
  const proporcao = (l * pegar(PROPORCOES, codigo)) / a;
  const id = `figura-${++contador}`;
  const [w, h] = proporcao > 1.5 ? [66, 66 / proporcao] : [44 * proporcao, 44];
  return svg(
    `<svg viewBox="${x1 - l * 0.03} ${y1 - a * 0.03} ${l * 1.06} ${a * 1.06}" preserveAspectRatio="none" width="${w.toFixed(1)}" height="${h.toFixed(1)}" aria-hidden="true">
      <clipPath id="${id}"><path clip-rule="evenodd" d="${d}"/></clipPath>
      <image href="/bandeiras/${codigo}.webp" width="1000" height="1000" preserveAspectRatio="none" clip-path="url(#${id})"/></svg>`,
    "miniatura",
  );
}
