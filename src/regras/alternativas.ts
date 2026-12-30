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
  // Territórios: só entram quando estão na lista de quem joga.
  ["ky", "tc", "vg", "ai", "ms", "fk", "gs", "sh", "ac", "ta", "pn", "ck", "au", "nz"],
  ["bm", "gi", "im"],
  ["nu", "io", "ck"],
  ["fo", "no", "is"],
  ["ax", "se", "fi"],
  ["gb-eng", "gg", "gb-nir", "ge", "je"],
  ["gb-sct", "je", "jm"],
  ["gl", "pl", "id"],
  ["pr", "cu"],
  ["eh", "ps", "jo", "sd"],
  ["nf", "ng"],
  ["nf", "lb"],
  ["sx", "ph", "cz"],
  ["cw", "aw", "nr"],
  ["bq-bo", "bq-sa", "bq-se"],
  ["xk", "cy", "ba"],
  ["cx", "cc", "tk"],
  ["as", "gu", "mp", "vi"],
  ["hk", "mo", "cn"],
  ["pf", "at", "lv", "pe"],
  ["tf", "wf"],
  ["bl", "yt", "gp", "pm"],
  ["mq", "re", "gf", "nc"],
];

interface ComContinente {
  codigo: string;
  continente: string;
}

/** O certo e mais 3: parecidas primeiro, depois do mesmo continente e, se ainda faltar, de qualquer lugar. */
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
  const perto = (p: T) => (parecidas.has(p.codigo) ? 0 : p.continente === certo.continente ? 1 : 2);
  const erradas = [0, 1, 2].flatMap((n) => outros.filter((p) => perto(p) === n)).slice(0, 3);
  return embaralhar([certo, ...erradas], acaso);
}
