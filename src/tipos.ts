// Formato dos dados. Os arquivos ficam em src/dados e a forma é conferida em testes/unidade/dados.test.ts.
export type Continente = "africa" | "americas" | "asia" | "europa" | "oceania";

export interface Pais {
  codigo: string;
  continente: Continente;
  /** 1 fácil, 2 média, 3 difícil */
  dificuldade: 1 | 2 | 3;
  /** No idioma escolhido */
  nome: string;
  /** Só nos territórios: o país a que estão ligados. Kosovo e Saara Ocidental não têm. */
  de?: string;
}
/** Com quais bandeiras se joga: só os 196 países, só os territórios ou tudo junto. */
export type Grupo = "paises" | "territorios" | "tudo";

export interface Geografia {
  populacao: number;
  ano: number;
  area: number;
  vizinhos: string[];
}

/** Cor da parte (vazia quando é figura) e contorno em SVG, de 0 a 1000 nos dois lados. */
export type Recorte = [cor: string, caminho: string];
export type Par = [titulo: string, texto: string];

interface Historia {
  contexto: string;
  origem: string;
  simbolos: string;
  curiosidade: string;
  detalhes: Par[];
}

export interface Familia {
  id: string;
  paises: string[];
  nome: string;
  marca: string;
  licao: string;
}

export interface Pergunta {
  pergunta: string;
  certa: string;
  erradas: string[];
  explicacao: string;
}

export interface Estrela {
  constelacao: string;
  x: number;
  y: number;
  tamanho: number;
}

/** Os que pesam mais e chegam depois do mapa */
export interface TextosLongos {
  historias: Record<string, Historia>;
  partes: Record<string, Par[]>;
}

export interface Textos extends TextosLongos {
  paises: Record<string, { nome: string; capital: string; situacao?: string; apelidos?: string[] }>;
  familias: Record<string, { nome: string; marca: string; licao: string }>;
  perguntas: Pergunta[];
  guia: { partes: Par[]; desenhos: Par[]; principios: Par[] };
  ceu: { constelacoes: Record<string, Par>; estrelas: Par[] };
  duplas: Record<string, string>;
  fontes: Record<string, string>;
  documentos: Record<"privacidade" | "termos", Documento>;
}

/** Página de texto. Cada parte tem um título e blocos: um parágrafo ou uma lista. */
interface Documento {
  titulo: string;
  data: string;
  resumo: string;
  partes: [string, (string | string[])[]][];
}

export interface Contorno {
  d: string;
  /** Só para quem não tem contorno (Tuvalu) */
  x?: number;
  y?: number;
}
