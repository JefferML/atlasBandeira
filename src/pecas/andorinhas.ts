// As andorinhas do atlas. A da marca voa quando alguém clica nela. Um bando cruza o mapa de vez em quando:
// foge do mouse e, se alguém acertar o clique, conta uma curiosidade. Nada disso roda para quem pede menos movimento.
import { el, porId, svg } from "../base/dom";
import { t } from "../base/idioma";
import { ponto } from "../regras/voo";
import { MARCA } from "./marca";

export const semMovimento = (): boolean => matchMedia("(prefers-reduced-motion: reduce)").matches;
const entre = (a: number, b: number) => a + Math.random() * (b - a);
const graus = (radianos: number) => (radianos * 180) / Math.PI;

// Vista de cima, voando para a direita: corpo com a cauda em forquilha e um par de asas em foice.
const AVE = `<svg viewBox="-24 -24 48 48" aria-hidden="true"><path class="ave-asas" d="M5-1C3-9-4-17-14-22C-9-14-8-7-7-1V1C-8 7-9 14-14 22C-4 17 3 9 5 1Z"/><path class="ave-corpo" d="M12 0C10-3 4-3.500-3-2.500L-20-7L-11 0L-20 7L-3 2.500C4 3.500 10 3 12 0Z"/></svg>`;

interface Ave {
  no: HTMLElement;
  /** Quanto voa atrás da primeira, em segundos, e para que lado do caminho */
  atraso: number;
  lado: number;
  /** O desvio de quem fugiu do mouse. Volta a zero aos poucos. */
  dx: number;
  dy: number;
  fase: number;
}

const novaAve = (tamanho: number): HTMLElement => {
  const no = svg(AVE, "ave");
  no.style.width = `${tamanho}px`;
  no.style.setProperty("--ritmo", `${entre(0.24, 0.38).toFixed(2)}s`);
  return no;
};

/** O bando que cruza o mapa. "ceu" é a caixa por cima da qual ele voa. */
export function criarRevoada(ceu: HTMLElement) {
  const camada = el("div", { classe: "revoada", "aria-hidden": "true" });
  const recado = el("p", { classe: "recado", hidden: true });
  ceu.append(camada, recado);
  let aves: Ave[] = [];
  let visivel = false;
  let espera = 0;
  let sumir = 0;
  let mouse: [number, number] | null = null;
  let qual = Math.floor(entre(0, t.andorinhas.length));

  function contar() {
    recado.textContent = t.andorinhas[qual++ % t.andorinhas.length] ?? "";
    recado.hidden = false;
    clearTimeout(sumir);
    sumir = window.setTimeout(() => {
      recado.hidden = true;
    }, 9000);
  }

  function passar() {
    const [l, a] = [ceu.clientWidth, ceu.clientHeight];
    const paraDireita = Math.random() < 0.5;
    const [de, ate] = paraDireita ? [-60, l + 60] : [l + 60, -60];
    const caminho = [
      [de, entre(0.15, 0.85) * a],
      [de + (ate - de) * 0.35, entre(-0.1, 1.1) * a],
      [de + (ate - de) * 0.65, entre(-0.1, 1.1) * a],
      [ate, entre(0.15, 0.85) * a],
    ] as const;
    const quantas = l < 500 ? 5 : 8;
    aves = Array.from({ length: quantas }, (_, i) => {
      const no = novaAve(i ? entre(20, 27) : 30);
      no.onclick = contar;
      const fila = Math.ceil(i / 2);
      return {
        no,
        atraso: fila * entre(0.28, 0.42),
        lado: (i % 2 ? 1 : -1) * fila * entre(15, 24),
        dx: 0,
        dy: 0,
        fase: entre(0, 6),
      };
    });
    camada.replaceChildren(...aves.map(({ no }) => no));
    const duracao = Math.max(9, l / 85);
    const inicio = performance.now();
    const quadro = (agora: number) => {
      const s = (agora - inicio) / 1000;
      for (const ave of aves) {
        const { x, y, rumo } = ponto(caminho, (s - ave.atraso) / duracao);
        const balanco = Math.sin(s * 1.7 + ave.fase) * 5;
        const px = x - Math.sin(rumo) * (ave.lado + balanco);
        const py = y + Math.cos(rumo) * (ave.lado + balanco);
        if (mouse) {
          const [fx, fy] = [px + ave.dx - mouse[0], py + ave.dy - mouse[1]];
          const longe = Math.hypot(fx, fy);
          // Fogem de quem chega perto depressa demais, mas deixam uma beirada para o clique.
          if (longe < 70 && longe > 14) {
            ave.dx += (fx / longe) * (70 - longe) * 0.09;
            ave.dy += (fy / longe) * (70 - longe) * 0.09;
          }
        }
        ave.dx *= 0.965;
        ave.dy *= 0.965;
        ave.no.style.transform = `translate(${px + ave.dx}px, ${py + ave.dy}px) translate(-50%, -50%) rotate(${graus(rumo)}deg)`;
      }
      if (s < duracao + 3 && visivel) return requestAnimationFrame(quadro);
      camada.replaceChildren();
      aves = [];
      return marcar(entre(18, 40));
    };
    requestAnimationFrame(quadro);
  }

  function marcar(segundos: number) {
    clearTimeout(espera);
    if (!visivel || semMovimento()) return;
    espera = window.setTimeout(() => (document.hidden ? marcar(10) : passar()), segundos * 1000);
  }

  ceu.addEventListener("pointermove", (e) => {
    if (!aves.length) return;
    const r = ceu.getBoundingClientRect();
    mouse = [e.clientX - r.left, e.clientY - r.top];
  });
  ceu.addEventListener("pointerleave", () => {
    mouse = null;
  });
  // Só voa com o mapa à vista: fora da tela, seria gastar bateria à toa.
  new IntersectionObserver(([alvo]) => {
    const antes = visivel;
    visivel = alvo?.isIntersecting ?? false;
    if (visivel && !antes) marcar(4);
    if (!visivel) clearTimeout(espera);
  }).observe(ceu);
}

// Leva um elemento por um caminho na tela inteira, virado para onde vai.
function voar(
  no: HTMLElement,
  caminho: readonly (readonly [number, number])[],
  ms: number,
  inclina: (r: number) => number,
) {
  const quadros = Array.from({ length: 41 }, (_, i) => {
    const { x, y, rumo } = ponto(caminho, i / 40);
    return { transform: `translate(${x}px, ${y}px) translate(-50%, -50%) rotate(${inclina(rumo)}deg)` };
  });
  document.body.append(no);
  const voo = no.animate(quadros, { duration: ms, easing: "cubic-bezier(0.45, 0.1, 0.5, 1)", fill: "both" });
  return voo.finished.finally(() => no.remove());
}

let cliques = 0;
let zerar = 0;
let emVoo = false;

/** A andorinha da marca dá uma volta pela tela e pousa de novo. Cinco cliques seguidos soltam o bando inteiro. */
export function soltarMarca() {
  if (semMovimento()) return;
  const marca = porId("marca");
  const r = marca.querySelector("svg")?.getBoundingClientRect();
  if (!r) return;
  const casa = [r.left + r.width / 2, r.top + r.height / 2] as const;
  const [l, a] = [innerWidth, innerHeight];
  cliques++;
  clearTimeout(zerar);
  zerar = window.setTimeout(() => {
    cliques = 0;
  }, 2500);
  if (cliques === 5) {
    cliques = 0;
    for (let i = 0; i < 16; i++) {
      const fim = [entre(0.3, 1.2) * l, entre(-0.2, 0.2) * a - 60] as const;
      const meio = [entre(0.1, 0.8) * l, entre(0.3, 1.1) * a] as const;
      const ave = novaAve(entre(24, 40));
      ave.classList.add("solta");
      voar(ave, [casa, meio, [entre(0.4, 1) * l, entre(0.2, 0.9) * a], fim], entre(2200, 4200), graus);
    }
  }
  if (emVoo) return;
  emVoo = true;
  marca.classList.add("voando");
  const ave = svg(MARCA, "marca-solta");
  ave.style.width = `${r.width}px`;
  const volta = [
    casa,
    [l * 0.75, a * 0.2],
    [l * 0.95, a * 0.95],
    [l * 0.35, a * 0.75],
    [l * 0.12, a * 0.45],
    casa,
  ] as const;
  // O desenho já olha para a direita e um pouco para cima: gira pouco, para nunca ficar de cabeça para baixo.
  voar(ave, volta, 3200, (rumo) => 14 * Math.sin(rumo)).then(() => {
    marca.classList.remove("voando");
    emVoo = false;
  });
}
