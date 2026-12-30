// Contas sobre o contorno dos países. O mapa vai de 0 a 1440 na largura e de 0 a 720 na altura.
import { MAPA, pais, pegar } from "../base/dados";
import { svg } from "../base/dom";
import { t } from "../base/idioma";
import type { Ponto } from "../regras/distancia";

interface Pedaco extends Ponto {
  larg: number;
  alt: number;
}

// Cada pedaço de terra do país: centro, largura e altura.
const pedacos = (codigo: string): Pedaco[] =>
  pegar(MAPA.paises, codigo)
    .d.split("M")
    .slice(1)
    .map((pedaco) => {
      const n = (pedaco.match(/-?[\d.]+/g) ?? []).map(Number);
      const xs = n.filter((_, i) => i % 2 === 0);
      const ys = n.filter((_, i) => i % 2 === 1);
      const [x1, x2, y1, y2] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
      return { x: (x1 + x2) / 2, y: (y1 + y2) / 2, larg: x2 - x1, alt: y2 - y1 };
    });

export interface Caixa extends Ponto {
  l: number;
}
const guardadas = new Map<string, Caixa>();

/** Centro e largura do maior pedaço de terra do país, para enquadrar o mapa. */
export function enquadrar(codigo: string): Caixa {
  const pronta = guardadas.get(codigo);
  if (pronta) return pronta;
  const { x = 0, y = 0 } = pegar(MAPA.paises, codigo);
  const maior = pedacos(codigo).reduce<Pedaco | null>((m, p) => (!m || p.larg * p.alt > m.larg * m.alt ? p : m), null);
  const caixa = maior ? { x: maior.x, y: maior.y, l: Math.max(maior.larg, maior.alt * 1.6) } : { x, y, l: 0 };
  guardadas.set(codigo, caixa);
  return caixa;
}

// Círculo que abraça o arquipélago inteiro, mesmo quando ele cruza a borda do mapa (Fiji, Kiribati).
function abracar(codigo: string, centro: Ponto) {
  const ilhas = pedacos(codigo).map((p) => ({ ...p, x: p.x - Math.round((p.x - centro.x) / 1440) * 1440 }));
  if (!ilhas.length) return { x: centro.x, y: centro.y, r: 0 };
  const x = (Math.min(...ilhas.map((p) => p.x - p.larg / 2)) + Math.max(...ilhas.map((p) => p.x + p.larg / 2))) / 2;
  const y = (Math.min(...ilhas.map((p) => p.y - p.alt / 2)) + Math.max(...ilhas.map((p) => p.y + p.alt / 2))) / 2;
  return { x, y, r: Math.max(...ilhas.map((p) => Math.hypot(p.x - x, p.y - y) + Math.hypot(p.larg, p.alt) / 2)) };
}

export function mapaDoPais(codigo: string): HTMLElement {
  const centro = enquadrar(codigo);
  const pequeno = centro.l < 10;
  const { x, y, r } = pequeno ? abracar(codigo, centro) : { ...centro, r: 0 };
  const largura = Math.min(Math.max(centro.l * 2.2, r * 5, 120), 900);
  const altura = largura / 1.6;
  const forma = pegar(MAPA.paises, codigo).d || `M${x} ${y}h.01`; // Tuvalu não tem contorno: vira um ponto
  const alvo = pequeno ? `<circle class="alvo" cx="${x}" cy="${y}" r="${Math.max(r * 1.15, largura / 18)}"/>` : "";
  // O mundo se repete dos lados para não cortar quem fica perto da borda.
  const repetir = (desenho: (dx: number) => string) => [-1440, 0, 1440].map(desenho).join("");
  return svg(
    `<svg viewBox="${x - largura / 2} ${y - altura / 2} ${largura} ${altura}" role="img"
    aria-label="${t.mapaDe(pais(codigo).nome)}" class="mapa"><g class="terra">${repetir((dx) => `<use href="#terra" x="${dx}"/>`)}</g>
    ${repetir((dx) => `<path class="pais ${pequeno ? "miudo" : ""}" transform="translate(${dx})" d="${forma}"/>`)}${alvo}</svg>`,
    "mapa-caixa",
  );
}
