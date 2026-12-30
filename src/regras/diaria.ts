// Bandeira do dia: a mesma para todo mundo, sem servidor.
// O truque: o dia vira um número, e esse número escolhe a posição em uma lista embaralhada sempre do mesmo jeito.
import { comSemente, embaralhar } from "../base/sorteio";

export const PALPITES = 5;
const DIA = 864e5;
const FUSO = 3 * 36e5; // Brasília está 3 horas atrás do horário universal
export const PRIMEIRO_DIA = Date.UTC(2026, 11, 30) / DIA;
const SEMENTE = 1889;

/** O dia no horário de Brasília, para virar à mesma hora no mundo inteiro. */
export const diaDoDesafio = (agora: number): number => Math.floor((agora - FUSO) / DIA);
export const numeroDoDesafio = (dia: number): number => dia - PRIMEIRO_DIA + 1;
export const proximoDesafio = (dia: number): number => (dia + 1) * DIA + FUSO;

/** Todas aparecem uma vez antes de alguma repetir. A cada volta, a ordem muda. */
export function codigoDoDia(dia: number, codigos: readonly string[]): string {
  const n = codigos.length;
  const volta = Math.floor(dia / n);
  const ordem = embaralhar([...codigos].sort(), comSemente(SEMENTE + volta));
  return ordem[((dia % n) + n) % n] as string;
}

/** Quantas partes da bandeira ficam à mostra em cada palpite (de 1 a 5). No último, todas. */
export const partesVisiveis = (total: number, palpite: number): number =>
  Math.min(total, Math.max(1, Math.ceil((total * palpite) / PALPITES)));

export interface Estatistica {
  jogos: number;
  vitorias: number;
  sequencia: number;
  melhor: number;
  /** Quantas vezes acertou no 1º, 2º... palpite */
  distribuicao: number[];
  ultimoDia: number;
}

export const SEM_JOGOS: Estatistica = {
  jogos: 0,
  vitorias: 0,
  sequencia: 0,
  melhor: 0,
  distribuicao: Array(PALPITES).fill(0) as number[],
  ultimoDia: -1,
};

/** Soma o resultado do dia. Contar o mesmo dia duas vezes não muda nada. */
export function somarResultado(antes: Estatistica, dia: number, palpites: number, acertou: boolean): Estatistica {
  if (antes.ultimoDia === dia) return antes;
  const sequencia = acertou ? (antes.ultimoDia === dia - 1 ? antes.sequencia : 0) + 1 : 0;
  return {
    jogos: antes.jogos + 1,
    vitorias: antes.vitorias + (acertou ? 1 : 0),
    sequencia,
    melhor: Math.max(antes.melhor, sequencia),
    distribuicao: antes.distribuicao.map((n, i) => (acertou && i === palpites - 1 ? n + 1 : n)),
    ultimoDia: dia,
  };
}

/** A sequência só vale se a pessoa jogou hoje ou ontem. */
export const sequenciaViva = (e: Estatistica, hoje: number): number => (e.ultimoDia >= hoje - 1 ? e.sequencia : 0);
