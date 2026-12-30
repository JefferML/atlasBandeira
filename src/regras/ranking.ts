// O combinado entre o site e o servidor do ranking: tempos, distorção e formato das mensagens.
import type { Efeito } from "./distorcao";

export const TEMPO = { inicial: 14, minimo: 6, encolheACada: 3 };
/** 14 segundos nas três primeiras, 13 nas três seguintes, e assim até 6, da 25ª em diante. */
export const segundosDe = (numero: number): number =>
  Math.max(TEMPO.minimo, TEMPO.inicial - Math.floor((numero - 1) / TEMPO.encolheACada));

export const PRIMEIRA_DISTORCIDA = 16;
export const vemDistorcida = (numero: number): boolean => numero >= PRIMEIRA_DISTORCIDA;
/** O mesmo que vale no modo Distorcida */
export const PESO_DA_DISTORCIDA = 2;

/** Tempo para ver se acertou, antes da próxima. O servidor já conta esse tempo. */
export const PAUSA_ENTRE = 1200; // ms

export interface PerguntaServida {
  numero: number;
  /** Quatro códigos de país. O certo é um deles, e só o servidor sabe qual. */
  opcoes: string[];
  /** A imagem vem dentro da mensagem, sem nome de arquivo: o endereço entregaria a resposta. */
  imagem: string;
  segundos: number;
  /** Só vem nas distorcidas. Quem aplica é a tela. */
  efeito?: Efeito;
}
export interface Abertura {
  ficha: string;
  pergunta: PerguntaServida;
}
export type Motivo = "errou" | "tempo" | "rapido" | "completou";
export interface Veredito {
  certo: boolean;
  correta: string;
  pontos: number;
  acertos: number;
  /** Só vem quando a partida acabou */
  motivo?: Motivo;
  proxima: PerguntaServida | null;
}
export interface LinhaDoRanking {
  apelido: string;
  pontos: number;
  acertos: number;
  segundos: number;
}
export type Periodo = "semana" | "geral";
export interface Registro {
  posicao: number;
  recorde: boolean;
  /** Só vem na primeira vez: é a chave que prova que o apelido é seu */
  chave?: string;
}

export const APELIDO_MIN = 3;
export const APELIDO_MAX = 16;
export type ErroDaApi =
  | "apelido-invalido"
  | "apelido-reservado"
  | "apelido-em-uso"
  | "partida-invalida"
  | "ja-registrada"
  | "ritmo"
  | "muitos-pedidos"
  | "pedido-invalido"
  | "nao-encontrado"
  | "indisponivel";
