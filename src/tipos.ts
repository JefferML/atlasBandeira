// Formato dos dados. Os arquivos ficam em src/dados e a forma é conferida em testes/unidade/dados.test.ts.
export type Continente = "africa" | "americas" | "asia" | "europa" | "oceania";

export interface Pais {
  codigo: string;
  continente: Continente;
  /** 1 fácil, 2 média, 3 difícil */
  dificuldade: 1 | 2 | 3;
  /** No idioma escolhido */
  nome: string;
}

export interface Geografia {
  populacao: number;
  ano: number;
  area: number;
  vizinhos: string[];
}

/** Cor da parte (vazia quando é figura) e contorno em SVG, de 0 a 1000 nos dois lados. */
export type Recorte = [cor: string, caminho: string];
export type Par = [titulo: string, texto: string];

export interface Historia {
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

/** Duas bandeiras fáceis de confundir e como separar uma da outra. */
export interface Dupla {
  a: string;
  b: string;
  texto: string;
}

export interface Textos {
  paises: Record<string, { nome: string; capital: string; outros?: string[]; apelidos?: string[] }>;
  historias: Record<string, Historia>;
  partes: Record<string, Par[]>;
  familias: Record<string, { nome: string; marca: string; licao: string }>;
  perguntas: Pergunta[];
  guia: { partes: Par[]; desenhos: Par[]; principios: Par[] };
  ceu: { constelacoes: Record<string, Par>; estrelas: Par[] };
  duplas: Record<string, string>;
  fontes: Record<string, string>;
  documentos: Record<"privacidade" | "termos", Documento>;
}

/** Página de texto. Cada parte tem um título e blocos: um parágrafo ou uma lista. */
export interface Documento {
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
