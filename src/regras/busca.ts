// Procura países pelo que a pessoa digitou. Sem tela, para poder ser testada sozinha.
import { normalizar } from "../base/texto";

export interface Procurado {
  codigo: string;
  nome: string;
  apelidos?: string[];
}

// Quanto menor, mais em cima: começo do nome, começo de outra palavra, outro nome conhecido, meio do nome.
function ordem({ nome, apelidos = [] }: Procurado, dado: string): number {
  const alvo = normalizar(nome);
  if (alvo.startsWith(dado)) return 0;
  if (alvo.includes(` ${dado}`)) return 1;
  if (apelidos.some((a) => normalizar(a).startsWith(dado))) return 2;
  return dado.length > 2 && alvo.includes(dado) ? 3 : -1;
}

/** Devolve os que combinam, do mais provável ao menos. Quem chega em ordem alfabética continua assim no empate. */
export function procurar<T extends Procurado>(texto: string, itens: readonly T[]): T[] {
  const dado = normalizar(texto);
  if (!dado) return [...itens];
  return itens
    .map((item) => ({ item, lugar: ordem(item, dado) }))
    .filter(({ lugar }) => lugar >= 0)
    .sort((x, y) => x.lugar - y.lugar)
    .map(({ item }) => item);
}

/** Divide o nome em antes, trecho digitado e depois, para destacar o meio. */
export function trecho(nome: string, texto: string): [string, string, string] {
  const simples = (s: string) => [...s].map((c) => (c.normalize("NFD")[0] ?? c).toLowerCase()).join("");
  const dado = simples(texto.trim());
  const i = dado ? simples(nome).indexOf(dado) : -1;
  return i < 0 ? [nome, "", ""] : [nome.slice(0, i), nome.slice(i, i + dado.length), nome.slice(i + dado.length)];
}
