import { pais } from "../base/dados";
import { el } from "../base/dom";
import { t } from "../base/idioma";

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
