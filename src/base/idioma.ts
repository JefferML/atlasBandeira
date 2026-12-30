// Idioma escolhido e os textos da interface. Trocar de idioma recarrega a página.
import { en } from "../idioma/en";
import { pt, type TextosDaTela } from "../idioma/pt";
import { ler, salvar } from "./armazem";

export type Idioma = "pt" | "en";

function escolher(): Idioma {
  const salvo = ler<string>("atlas-idioma", "");
  if (salvo === "pt" || salvo === "en") return salvo;
  const doNavegador = typeof navigator === "undefined" ? "pt" : navigator.language;
  return doNavegador.toLowerCase().startsWith("pt") ? "pt" : "en";
}

export const idioma: Idioma = escolher();
export const t: TextosDaTela = idioma === "en" ? en : pt;
const LOCAL = idioma === "en" ? "en-US" : "pt-BR";

export function trocarIdioma(novo: Idioma) {
  salvar("atlas-idioma", novo);
  location.reload();
}

export const numero = (n: number, casas = 0): string => n.toLocaleString(LOCAL, { maximumFractionDigits: casas });
export const dataCurta = (d: Date): string => d.toLocaleDateString(LOCAL, { day: "numeric", month: "long" });

export function populacao(n: number): string {
  if (n >= 1e9) return `${numero(n / 1e9, 2)} ${n < 2e9 ? t.numeros.bilhao : t.numeros.bilhoes}`;
  if (n >= 1e6) return `${numero(n / 1e6, n < 1e7 ? 1 : 0)} ${n < 2e6 ? t.numeros.milhao : t.numeros.milhoes}`;
  if (n >= 1e4) return `${numero(n / 1e3)} ${t.numeros.mil}`;
  return numero(n);
}
