// Tema claro ou escuro. Sem escolha, vale a preferência do aparelho; public/antes.js aplica a escolha antes do primeiro desenho.
import { salvar } from "./armazem";

export type Tema = "claro" | "escuro";
const doAparelho = matchMedia("(prefers-color-scheme: dark)");

export const temaAtual = (): Tema => {
  const escolhido = document.documentElement.dataset.tema;
  return escolhido === "claro" || escolhido === "escuro" ? escolhido : doAparelho.matches ? "escuro" : "claro";
};

export function trocarTema() {
  const novo: Tema = temaAtual() === "claro" ? "escuro" : "claro";
  document.documentElement.dataset.tema = novo;
  salvar("atlas-tema", novo);
}

/** Avisa quando o aparelho muda de tema sozinho, como ao anoitecer. */
export const aoMudarNoAparelho = (f: () => void) => doAparelho.addEventListener("change", f);
