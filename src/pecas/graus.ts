// O que faz o mapa parecer carta náutica: a moldura graduada, a coordenada do ponto e o nome dos oceanos.
// O mapa tem 1440 por 720 unidades, 4 por grau: a conta entre pixel e coordenada é só uma divisão.
import { noSvg } from "../base/dom";
import { t } from "../base/idioma";

interface Vista {
  x: number;
  y: number;
  l: number;
  a: number;
}

const PASSOS = [1, 2, 5, 10, 15, 30];
const FAIXA = 5; // espessura da régua, em pixels

const longitude = (x: number) => ((((x / 4) % 360) + 360) % 360) - 180;
const latitude = (y: number) => 90 - y / 4;
const grau = (n: number, positivo: string, negativo: string) => {
  const inteiro = Math.round(n);
  return `${Math.abs(inteiro)}°${inteiro > 0 && inteiro < 180 ? positivo : inteiro < 0 && inteiro > -180 ? negativo : ""}`;
};

/** "23°S 47°O": latitude primeiro, como se escreve em qualquer carta. */
export const coordenada = (x: number, y: number): string =>
  `${grau(latitude(y), t.mapa.norte, t.mapa.sul)} ${grau(longitude(x), t.mapa.leste, t.mapa.oeste)}`;

/** Régua em volta do mapa. Cada trecho claro ou escuro vale o mesmo número de graus, que diminui quando se aproxima. */
export function criarRegua() {
  const elemento = noSvg("svg", { class: "regua", "aria-hidden": "true" });
  const trechos = noSvg("path", { class: "regua-trechos" });
  const numeros = noSvg("g");
  elemento.append(trechos, numeros);

  function escrever(texto: string, x: number, y: number, deLado: boolean) {
    const no = noSvg("text", { x, y, ...(deLado && { transform: `rotate(-90 ${x} ${y})`, class: "de-lado" }) });
    no.textContent = texto;
    numeros.append(no);
  }

  return {
    elemento,
    desenhar({ x, y, l, a }: Vista, largura: number, altura: number, margem: { x: number; y: number }) {
      const pixel = largura / l;
      // A contagem parte do meridiano de Greenwich e do equador, para o 0° sempre aparecer.
      const passo = PASSOS.find((p) => p * 4 * pixel >= 22) ?? 30;
      const cada = passo * 4;
      // Um número a cada tantos trechos, sem um encostar no outro.
      const pular = Math.max(2, Math.ceil(76 / (cada * pixel) / 2) * 2);
      let d = "";
      numeros.replaceChildren();
      for (let i = Math.floor(x / cada); i * cada < x + l; i++) {
        const [de, ate] = [Math.max(i * cada, x), Math.min((i + 1) * cada, x + l)].map(
          (v) => (v - x) * pixel + margem.x,
        );
        if (de === undefined || ate === undefined) continue;
        if (i % 2)
          for (const topo of [margem.y - FAIXA, margem.y + altura]) d += `M${de} ${topo}H${ate}v${FAIXA}H${de}z`;
        const px = (i * cada - x) * pixel;
        if ((i - 180 / passo) % pular === 0 && px > 26 && px < largura - 26)
          escrever(grau(longitude(i * cada), t.mapa.leste, t.mapa.oeste), px + margem.x, margem.y - FAIXA - 4, false);
      }
      for (let i = Math.floor(y / cada); i * cada < y + a; i++) {
        const [de, ate] = [Math.max(i * cada, y), Math.min((i + 1) * cada, y + a)].map(
          (v) => (v - y) * pixel + margem.y,
        );
        if (de === undefined || ate === undefined) continue;
        if (i % 2)
          for (const lado of [margem.x - FAIXA, margem.x + largura]) d += `M${lado} ${de}V${ate}h${FAIXA}V${de}z`;
        const py = (i * cada - y) * pixel;
        const dentro = i >= 0 && i * cada <= 720; // em tela alta, sobra um pouco além dos polos
        if (dentro && (i - 90 / passo) % pular === 0 && py > 26 && py < altura - 26)
          escrever(grau(latitude(i * cada), t.mapa.norte, t.mapa.sul), margem.x - FAIXA - 4, py + margem.y, true);
      }
      trechos.setAttribute("d", d);
    },
  };
}

// Onde cada nome cai no meio da água, em longitude e latitude.
const MARES = [
  ["pacifico", -142, 9],
  ["pacifico", 151, 25],
  ["atlantico", -46, 27],
  ["atlantico", -16, -27],
  ["indico", 80, -22],
  ["antartico", 40, -58],
] as const;

/** Meridianos e paralelos a cada 30°, o equador e o nome dos oceanos. */
export function criarMares() {
  const elemento = noSvg("g", { class: "mares", "aria-hidden": "true" });
  let grade = "";
  for (let lon = -180; lon <= 180; lon += 30) grade += `M${(lon + 180) * 4} -300V1020`;
  for (let lat = -60; lat <= 60; lat += 30) if (lat) grade += `M0 ${(90 - lat) * 4}H1440`;
  elemento.append(noSvg("path", { class: "grade-do-mapa", d: grade }));
  elemento.append(noSvg("path", { class: "grade-do-mapa equador", d: "M0 360H1440" }));
  const nomes = MARES.map(([mar, lon, lat]) => {
    const no = noSvg("text", { x: (lon + 180) * 4, y: (90 - lat) * 4 });
    no.textContent = t.mapa.mares[mar];
    elemento.append(no);
    return no;
  });
  return {
    elemento,
    /** O nome fica do mesmo tamanho na tela, de perto ou de longe. */
    medir(unidade: number, largura: number) {
      const tamanho = Math.min(Math.max(largura / 62, 9.5), 19) * unidade;
      for (const no of nomes) no.setAttribute("font-size", String(tamanho));
      // De longe, em tela pequena, um nome cobriria continentes. Ele aparece quando se aproxima.
      elemento.classList.toggle("longe", tamanho * 8 > 230);
    },
  };
}
