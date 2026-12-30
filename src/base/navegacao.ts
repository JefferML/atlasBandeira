// Troca de tela. As telas se registram em principal.ts; aqui fica só o que todas podem chamar.
import { porId } from "./dom";

export const TELAS = [
  "inicio",
  "explorar",
  "guia",
  "curiosidades",
  "comparar",
  "ranking",
  "privacidade",
  "termos",
  "diaria",
  "valendo",
  "jogo",
] as const;
export type Tela = (typeof TELAS)[number];

const aoAbrir = new Map<Tela, () => void>();
let atualizar = () => {};

export function registrarTela(nome: Tela, desenhar: () => void) {
  aoAbrir.set(nome, desenhar);
}
export function aoAtualizarLateral(f: () => void) {
  atualizar = f;
}
export const atualizarLateral = () => atualizar();
export const naTela = (nome: Tela) => !porId(nome).hidden;

export function mostrarTela(nome: Tela) {
  for (const tela of TELAS) porId(tela).hidden = tela !== nome;
  for (const b of document.querySelectorAll<HTMLElement>("#nav-paginas button")) {
    b.setAttribute("aria-current", b.dataset.tela === nome ? "page" : "false");
  }
  atualizarLateral();
  window.scrollTo(0, 0);
}

// Trocar de página não encerra a partida: dá para consultar algo e voltar.
export function irPara(nome: Tela) {
  aoAbrir.get(nome)?.();
  mostrarTela(nome);
  // Quem usa teclado ou leitor de tela continua a partir do começo da página nova.
  const titulo = porId(nome).querySelector<HTMLElement>("h1");
  if (titulo) {
    titulo.tabIndex = -1;
    titulo.focus({ preventScroll: true });
  }
}
