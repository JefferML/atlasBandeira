import { t } from "../base/idioma";
import { PESO_DA_DISTORCIDA } from "../regras/ranking";
import type { Grupo } from "../tipos";

// Os modos que rodam no navegador, com o multiplicador de pontos de cada um.
export const PESOS = {
  opcoes: 1,
  digitar: 2,
  completar: 1.5,
  distorcida: PESO_DA_DISTORCIDA,
  localizar: 2,
  apontado: 3,
  parte: 2,
  montar: 2,
  vexilologia: 1.5,
  revisao: 0,
} as const;
export type Modo = keyof typeof PESOS;

/** O nome do modo sozinho guarda o recorde dos países, como sempre foi: quem já tinha recorde não perde. */
export const chaveDoRecorde = (modo: string, grupo: Grupo): string => (grupo === "paises" ? modo : `${modo}-${grupo}`);

export const nomeDoModo = (modo: Modo) => t.modos[modo][0];
/** Saber a família ou o significado não é o mesmo que reconhecer o país: esses modos não pintam o mapa. */
export const contaNoMapa = (modo: Modo) => !["vexilologia", "parte", "montar"].includes(modo);
