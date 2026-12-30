// A bandeira balançando ao vento. O tecido é a própria imagem, cortada em tiras finas que sobem e descem.
import { el } from "../base/dom";

const TIRA = 2; // largura de cada tira, em pixels da tela
const FOLGA = 0.16; // espaço em cima e embaixo para a onda não ser cortada

/** Um pano com o tamanho da imagem, que balança enquanto estiver na página. */
export function aoVento(imagem: HTMLImageElement): HTMLCanvasElement {
  const nitidez = Math.min(devicePixelRatio, 2);
  const l = imagem.clientWidth * nitidez;
  const a = imagem.clientHeight * nitidez;
  const tela = el("canvas", { classe: "vento", width: Math.round(l), height: Math.round(a * (1 + 2 * FOLGA)) });
  tela.setAttribute("aria-hidden", "true");
  const c = tela.getContext("2d");
  if (!c) return tela;
  const tira = TIRA * nitidez;
  const porPixel = imagem.naturalWidth / l;
  const inicio = performance.now();
  const desenhar = (agora: number) => {
    if (!tela.isConnected && agora - inicio > 200) return;
    const s = (agora - inicio) / 1000;
    c.clearRect(0, 0, tela.width, tela.height);
    for (let x = 0; x < l; x += tira) {
      const longe = x / l; // perto do mastro o pano quase não mexe
      const angulo = longe * 8.5 - s * 4.6;
      const forca = a * 0.085 * longe ** 0.75;
      const y = Math.sin(angulo) * forca + Math.sin(longe * 4 - s * 2.7) * forca * 0.35;
      const encolhe = 1 - 0.02 * longe * Math.cos(angulo * 0.7);
      c.drawImage(
        imagem,
        x * porPixel,
        0,
        tira * porPixel,
        imagem.naturalHeight,
        x,
        a * FOLGA + y + (a * (1 - encolhe)) / 2,
        tira + 0.7,
        a * encolhe,
      );
      // A dobra que desce fica na sombra, e a que sobe pega luz.
      const luz = Math.cos(angulo) * longe ** 0.6;
      c.fillStyle = luz > 0 ? `rgb(0 0 0 / ${luz * 0.2})` : `rgb(255 255 255 / ${-luz * 0.16})`;
      c.fillRect(x, a * FOLGA + y + (a * (1 - encolhe)) / 2, tira + 0.7, a * encolhe);
    }
    requestAnimationFrame(desenhar);
  };
  requestAnimationFrame(desenhar);
  return tela;
}
