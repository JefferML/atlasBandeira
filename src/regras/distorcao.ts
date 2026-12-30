// As quatro distorções da bandeira e quem pode concorrer com ela em cada uma. Usado no site e no servidor do ranking.
// Sem cor, Chade e Romênia são a mesma imagem: não haveria como acertar. A lista de quem ainda dá para separar vem de
// src/dados/rivais.json, medida pixel a pixel por ferramentas/rivais.mjs.
import { type Acaso, embaralhar, sortear } from "../base/sorteio";

export const EFEITOS = ["espelhada", "semCor", "desfocada", "coresTrocadas"] as const;
export type Efeito = (typeof EFEITOS)[number];
/** Para cada bandeira e cada efeito, os códigos que podem ser alternativa errada, separados por espaço. */
export type Rivais = Record<string, Partial<Record<Efeito, string>>>;

/** Só os efeitos que mudam a bandeira sem apagar o desenho dela: o Japão espelhado seria o próprio Japão. */
export const efeitosDe = (codigo: string, rivais: Rivais): Efeito[] => EFEITOS.filter((e) => rivais[codigo]?.[e]);

/** Sorteia um efeito e as quatro alternativas, todas distinguíveis da certa mesmo com ele. */
export function distorcer<T extends { codigo: string }>(
  certo: T,
  todos: readonly T[],
  rivais: Rivais,
  acaso: Acaso = Math.random,
): { efeito: Efeito; opcoes: T[] } {
  const efeito = sortear(efeitosDe(certo.codigo, rivais), acaso);
  const podem = new Set(rivais[certo.codigo]?.[efeito]?.split(" "));
  const erradas = embaralhar(
    todos.filter((p) => podem.has(p.codigo)),
    acaso,
  ).slice(0, 3);
  return { efeito, opcoes: embaralhar([certo, ...erradas], acaso) };
}
