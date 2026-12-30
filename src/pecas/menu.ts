// O que aparece no cabeçalho e na barra lateral, na ordem. A página de verdade e a pré-desenhada usam a mesma lista.
import type { Modo } from "../jogo/modos";

export const PAGINAS = {
  inicio: "M9 4L3 6v14l6-2 6 2 6-2V4l-6 2zM9 4v14M15 6v14",
  explorar: "M4 6h11v14H4zM8 3h12v14",
  comparar: "M3 6h7v12H3zM14 6h7v12h-7zM12 3v18",
  guia: "M5 21V4M5 5c5-3 8 3 14 0v9c-6 3-9-3-14 0",
  curiosidades: "M9 18h6M10 21h4M8 15a6 6 0 1 1 8 0z",
  ranking: "M5 20v-7h4v7M10 20V5h4v15M15 20v-10h4v10M3 20h18",
} as const;

/** Os dois primeiros têm tela própria. Os outros rodam na partida local. */
export type Item = "diaria" | "valendo" | Modo;
export const ITENS: readonly Item[] = [
  "diaria",
  "valendo",
  "opcoes",
  "digitar",
  "completar",
  "distorcida",
  "localizar",
  "apontado",
  "parte",
  "montar",
  "vexilologia",
  "revisao",
];
