// Regras do apelido: o que pode, o que é igual a quê e o que não entra.
import { APELIDO_MAX, APELIDO_MIN } from "../src/regras/ranking";
import { Recusa } from "./protecao";

// Só letras latinas: um "а" russo parece um "a" e serviria para imitar o apelido de alguém.
const FORMA = /^[A-Za-zÀ-ÖØ-öø-ÿ0-9](?:[A-Za-zÀ-ÖØ-öø-ÿ0-9]|[ ._-](?![ ._-]))*[A-Za-zÀ-ÖØ-öø-ÿ0-9]$/;
const RESERVADOS = new Set([
  "admin",
  "administrador",
  "administrator",
  "moderador",
  "moderator",
  "suporte",
  "support",
  "sistema",
  "system",
  "atlas",
  "root",
  "null",
  "undefined",
]);

// Começo de palavras ofensivas, em português e inglês. A lista é curta de propósito e não pega tudo:
// o resto se resolve apagando a linha pelo comando que está no README, em "Publicar e cuidar do ranking".
const OFENSAS = [
  "arrombad",
  "babaca",
  "boceta",
  "buceta",
  "caralh",
  "cuzao",
  "cuzaum",
  "foda",
  "foder",
  "fdp",
  "merda",
  "otari",
  "piroca",
  "porra",
  "punhet",
  "puta",
  "putinh",
  "viad",
  "vadia",
  "xoxota",
  "estupr",
  "nazi",
  "hitler",
  "macac",
  "asshole",
  "bitch",
  "cunt",
  "dick",
  "faggot",
  "fuck",
  "nigg",
  "pussy",
  "rape",
  "retard",
  "shit",
  "slut",
  "whore",
];
const TROCAS: Record<string, string> = { "0": "o", "1": "i", "3": "e", "4": "a", "5": "s", "7": "t", "8": "b" };

const semAcento = (texto: string) =>
  texto
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();

/** "João.B" e "joao b" viram a mesma coisa: ninguém pega um apelido quase igual ao de outra pessoa. */
export const normalizarApelido = (apelido: string): string => semAcento(apelido).replace(/[^a-z0-9]/g, "");

export interface Apelido {
  texto: string;
  norm: string;
}

export function conferirApelido(valor: unknown): Apelido {
  if (typeof valor !== "string") throw new Recusa("apelido-invalido");
  const texto = valor.normalize("NFC").trim();
  const norm = normalizarApelido(texto);
  if (texto.length < APELIDO_MIN || texto.length > APELIDO_MAX || !FORMA.test(texto) || norm.length < APELIDO_MIN) {
    throw new Recusa("apelido-invalido");
  }
  if (/\d{7,}/.test(norm)) throw new Recusa("apelido-invalido"); // parece telefone ou documento
  const lido = norm.replace(/[0134578]/g, (n) => TROCAS[n] ?? n);
  if (RESERVADOS.has(norm) || RESERVADOS.has(lido)) throw new Recusa("apelido-reservado");
  // Palavra a palavra, para "Computador" não cair por causa de um pedaço no meio.
  const palavras = semAcento(texto)
    .split(/[^a-z0-9]+/)
    .map((p) => p.replace(/[0134578]/g, (n) => TROCAS[n] ?? n));
  if ([lido, ...palavras].some((p) => OFENSAS.some((o) => p.startsWith(o)))) throw new Recusa("apelido-reservado");
  return { texto, norm };
}
