import { pais } from "../base/dados";
import { el } from "../base/dom";
import { t } from "../base/idioma";
import type { Efeito } from "../regras/distorcao";

// As imagens ficam no próprio projeto: nenhum outro site fica sabendo quem está jogando.
export const urlBandeira = (codigo: string) => `/bandeiras/${codigo}.webp`;

export function bandeira(codigo: string, classe = "", alt?: string): HTMLImageElement {
  return el("img", {
    src: urlBandeira(codigo),
    alt: alt ?? t.bandeiraDe(pais(codigo).nome),
    classe: `bandeira ${classe}`,
    decoding: "async",
  });
}

/** A bandeira grande da pergunta. Com efeito, vem o nome dele embaixo; a distorção está no CSS, na classe de mesmo nome. */
export function naMoldura(imagem: HTMLImageElement, efeito?: Efeito): HTMLElement[] {
  const moldura = el("div", { classe: "moldura" }, imagem);
  if (!efeito) return [moldura];
  imagem.classList.add(`efeito-${efeito}`);
  return [moldura, el("p", { classe: "apoio efeito" }, t.efeitos[efeito])];
}
