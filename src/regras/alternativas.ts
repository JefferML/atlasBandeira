// Escolhe as alternativas erradas. Usado no site e no servidor do ranking.
import { type Acaso, embaralhar } from "../base/sorteio";

// Bandeiras que costumam ser confundidas: viram as alternativas erradas primeiro.
export const PARECIDAS: readonly (readonly string[])[] = [
  ["ro", "td", "md", "ad"],
  ["id", "mc", "pl"],
  ["ie", "ci", "it", "mx"],
  ["nl", "lu", "ru", "fr"],
  ["co", "ec", "ve"],
  ["gh", "bo", "et", "gn", "cm"],
  ["sn", "ml", "gn", "cm"],
  ["ru", "sk", "si", "rs", "hr"],
  ["dk", "no", "se", "fi", "is"],
  ["au", "nz", "fj", "tv"],
  ["jp", "bd", "pw"],
  ["sv", "ni", "hn", "gt", "ar"],
  ["jo", "ps", "sd", "kw", "ae"],
  ["eg", "iq", "ye"],
  ["at", "lv", "pe", "lb"],
  ["hu", "bg", "ir", "tj"],
  ["qa", "bh"],
  ["cr", "th", "kp"],
  ["us", "lr", "my"],
  ["py", "nl", "hr"],
  ["cu", "cz", "bs"],
];

interface ComContinente {
  codigo: string;
  continente: string;
}

/** O certo e mais 3: parecidas primeiro, depois do mesmo continente. */
export function alternativas<T extends ComContinente>(
  certo: T,
  todos: readonly T[],
  acaso: Acaso = Math.random,
  usarParecidas = true,
): T[] {
  const parecidas = new Set(usarParecidas ? PARECIDAS.filter((g) => g.includes(certo.codigo)).flat() : []);
  const outros = embaralhar(
    todos.filter((p) => p.codigo !== certo.codigo),
    acaso,
  );
  const erradas = [
    ...outros.filter((p) => parecidas.has(p.codigo)),
    ...outros.filter((p) => !parecidas.has(p.codigo) && p.continente === certo.continente),
  ].slice(0, 3);
  return embaralhar([certo, ...erradas], acaso);
}
