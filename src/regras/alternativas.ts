// Escolhe as alternativas erradas de uma bandeira sem distorção. Usado no site e no servidor do ranking.
import { type Acaso, embaralhar } from "../base/sorteio";
import { PARECIDAS } from "./parecidas";

interface ComContinente {
  codigo: string;
  continente: string;
}

/** O certo e mais 3: parecidas primeiro, depois do mesmo continente e, se ainda faltar, de qualquer lugar. */
export function alternativas<T extends ComContinente>(certo: T, todos: readonly T[], acaso: Acaso = Math.random): T[] {
  const parecidas = new Set(PARECIDAS.filter((g) => g.includes(certo.codigo)).flat());
  const outros = embaralhar(
    todos.filter((p) => p.codigo !== certo.codigo),
    acaso,
  );
  const perto = (p: T) => (parecidas.has(p.codigo) ? 0 : p.continente === certo.continente ? 1 : 2);
  const erradas = [0, 1, 2].flatMap((n) => outros.filter((p) => perto(p) === n)).slice(0, 3);
  return embaralhar([certo, ...erradas], acaso);
}
