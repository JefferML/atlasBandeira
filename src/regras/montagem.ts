// "Monte a bandeira": as peças são as partes do país, embaralhadas, com duas cores que não são dele.
import { type Acaso, embaralhar } from "../base/sorteio";
import type { Recorte } from "../tipos";
import { area } from "./area";

export interface Peca {
  /** Posição da parte na bandeira, ou -1 para as peças que sobram */
  parte: number;
  /** Vazia quando a peça é uma figura (brasão, animal, escrita) */
  cor: string;
}

const canais = (hex: string) => [1, 3, 5].map((i) => Number.parseInt(hex.slice(i, i + 2), 16));

/** De 0 (iguais) a 765 (preto e branco). */
export function distanciaDeCor(a: string, b: string): number {
  const [ca, cb] = [canais(a), canais(b)];
  return ca.reduce((soma, v, i) => soma + Math.abs(v - (cb[i] ?? 0)), 0);
}

const INTRUSAS = ["#d21034", "#0052a5", "#009543", "#fcd116", "#f77f00", "#000000", "#ffffff", "#5eb6e4"];

export function criarPecas(recortes: readonly Recorte[], acaso: Acaso = Math.random): Peca[] {
  const cores = recortes.map(([cor]) => cor).filter(Boolean);
  // Sobram as cores mais longe das que a bandeira tem: ninguém deve errar por confundir dois tons.
  const longe = (cor: string) => Math.min(170, ...cores.map((daqui) => distanciaDeCor(cor, daqui)));
  const extras = embaralhar(INTRUSAS, acaso)
    .sort((a, b) => longe(b) - longe(a))
    .slice(0, 2);
  return embaralhar(
    [...recortes.map(([cor], parte) => ({ parte, cor })), ...extras.map((cor) => ({ parte: -1, cor }))],
    acaso,
  );
}

/** Peças da mesma cor valem uma pela outra: as duas faixas vermelhas do Peru, por exemplo. */
export function encaixa(peca: Peca, vaga: number, recortes: readonly Recorte[]): boolean {
  if (peca.parte === vaga) return true;
  const cor = recortes[vaga]?.[0] ?? "";
  return Boolean(peca.cor && cor) && distanciaDeCor(peca.cor, cor) < 40;
}

const AREA_MINIMA = 2000; // 0,2% da bandeira: menos que isso é difícil de tocar

/** Só vale montar o que tem de 2 a 8 partes, todas grandes o bastante para acertar com o dedo. */
export const daParaMontar = (recortes: readonly Recorte[]): boolean =>
  recortes.length >= 2 && recortes.length <= 8 && recortes.every(([, d]) => area(d) >= AREA_MINIMA);
