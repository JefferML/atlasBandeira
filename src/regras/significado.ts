// "Qual parte é esta?": uma parte da bandeira acende e a pessoa escolhe o significado.
import { type Acaso, embaralhar, sortear } from "../base/sorteio";
import { normalizar } from "../base/texto";
import type { Par } from "../tipos";

export interface PerguntaDeParte {
  codigo: string;
  parte: number;
  opcoes: { texto: string; certa: boolean }[];
}

// Palavras que não dizem nada sobre o sentido. As duas línguas ficam juntas porque não se atrapalham.
const VAZIAS = new Set(
  (
    "para pela pelo pelos pelas como mais entre sobre esta este essa esse isso dois duas tres quatro cinco uma umas uns dos das nos nas com " +
    "que por seu sua seus suas foi sao ser tem cor cores pais paises bandeira faixa parte povo " +
    "the and for with from that this its his her their they was were are has have had two three four five one color colour colors " +
    "colours country countries flag band stripe part people into over under between also"
  ).split(" "),
);
/** A primeira frase da explicação diz o sentido. As outras contam mais, e só aparecem na ficha. */
export const sentido = (texto: string): string => texto.split(/(?<=[.!?])\s/)[0] ?? texto;

/** As raízes das palavras com sentido: "sangue", "natur"... Cinco letras juntam singular, plural e parecidas. */
function raizes(texto: string): Set<string> {
  return new Set(
    normalizar(texto)
      .split(" ")
      .filter((p) => p.length > 2 && !VAZIAS.has(p))
      // União, unidade e unido dizem a mesma coisa (em inglês também), mas se separam já na quarta letra.
      .map((p) => (p.startsWith("uni") ? "uni" : p.slice(0, 5))),
  );
}

/** Duas explicações se parecem demais quando dividem uma palavra com sentido: as duas poderiam estar certas. */
export function parecidas(a: string, b: string): boolean {
  const ra = raizes(a);
  return [...raizes(b)].some((r) => ra.has(r));
}

const TAMANHO_MAXIMO = 120;

/** Sorteia uma parte do país. Devolve null quando não dá para montar 4 alternativas sem ambiguidade. */
export function perguntaDeParte(
  codigo: string,
  partes: Record<string, Par[]>,
  acaso: Acaso = Math.random,
): PerguntaDeParte | null {
  const daqui = (partes[codigo] ?? []).map(([, texto]) => sentido(texto));
  for (const parte of embaralhar(
    daqui.map((_, i) => i),
    acaso,
  )) {
    const certa = daqui[parte] ?? "";
    if (!certa || certa.length > TAMANHO_MAXIMO || !raizes(certa).size) continue;
    // Se outra parte da mesma bandeira diz algo parecido, a pergunta teria duas respostas.
    if (daqui.some((texto, i) => i !== parte && parecidas(texto, certa))) continue;
    const erradas: string[] = [];
    const cabe = (texto: string) =>
      texto.length <= TAMANHO_MAXIMO &&
      raizes(texto).size > 0 &&
      [certa, ...erradas].every((outra) => !parecidas(outra, texto));
    // Primeiro as outras partes da mesma bandeira: são as mais enganosas. Depois, de qualquer lugar.
    for (const texto of embaralhar(
      daqui.filter((_, i) => i !== parte),
      acaso,
    )) {
      if (erradas.length < 2 && cabe(texto)) erradas.push(texto);
    }
    const outros = Object.keys(partes).filter((c) => c !== codigo);
    for (let i = 0; erradas.length < 3 && i < 400; i++) {
      const dali: Par[] = partes[sortear(outros, acaso)] ?? [];
      const texto = sentido(sortear(dali, acaso)[1]);
      if (cabe(texto)) erradas.push(texto);
    }
    if (erradas.length < 3) continue;
    return {
      codigo,
      parte,
      opcoes: embaralhar([certa, ...erradas], acaso).map((texto) => ({ texto, certa: texto === certa })),
    };
  }
  return null;
}
