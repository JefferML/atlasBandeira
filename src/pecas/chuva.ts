// Chuva de bandeiras: a festa de quem chega a 10, 25, 50 seguidas ou completa um modo.
import { embaralhar } from "../base/sorteio";
import { semMovimento } from "./andorinhas";
import { bandeira } from "./bandeira";

const MARCOS = [10, 25, 50, 75, 100, 150, 196, 254];
export const ehMarco = (seguidas: number): boolean => MARCOS.includes(seguidas);

export function choverBandeiras(codigos: string[]) {
  if (semMovimento()) return;
  for (const codigo of embaralhar(codigos).slice(0, 28)) {
    const caindo = bandeira(codigo, "caindo", "");
    const x = Math.random() * innerWidth;
    const giro = (Math.random() - 0.5) * 220;
    document.body.append(caindo);
    caindo
      .animate(
        [
          { transform: `translate(${x}px, -80px) rotate(${-giro / 2}deg)` },
          {
            transform: `translate(${x + (Math.random() - 0.5) * 260}px, ${innerHeight + 80}px) rotate(${giro}deg)`,
          },
        ],
        {
          duration: 1900 + Math.random() * 1700,
          delay: Math.random() * 900,
          easing: "cubic-bezier(0.3, 0.1, 0.7, 1)",
          fill: "both",
        },
      )
      .finished.finally(() => caindo.remove());
  }
}
