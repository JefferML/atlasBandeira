// Junta os dados que não mudam (mapa, contornos, números) com os textos do idioma escolhido.
// Só os textos desse idioma são baixados.

import ceuBase from "../dados/ceu.json";
import duplasBase from "../dados/duplas.json";
import familiasBase from "../dados/familias.json";
import fontesBase from "../dados/fontes.json";
import geografiaBase from "../dados/geografia.json";
import guiaBase from "../dados/guia.json";
import mapaBase from "../dados/mapa.json";
import paisesBase from "../dados/paises.json";
import proporcoesBase from "../dados/proporcoes.json";
import type { Contorno, Estrela, Familia, Geografia, Pais, Par, Recorte, Textos } from "../tipos";
import { idioma } from "./idioma";

const pacote = await (idioma === "en" ? import("../dados/en") : import("../dados/pt"));
const textos: Textos = pacote.default;

/** Lê uma chave que precisa existir. Os testes de dados garantem que os 196 países estão em todos os arquivos. */
export function pegar<T>(tabela: Record<string, T>, chave: string): T {
  const valor = tabela[chave];
  if (valor === undefined) throw new Error(`Sem dados para "${chave}"`);
  return valor;
}

export const PAISES = (paisesBase as Omit<Pais, "nome">[]).map(
  (p): Pais => ({ ...p, nome: pegar(textos.paises, p.codigo).nome }),
);
const POR_CODIGO = new Map(PAISES.map((p) => [p.codigo, p]));
export function pais(codigo: string): Pais {
  const achado = POR_CODIGO.get(codigo);
  if (!achado) throw new Error(`País desconhecido: ${codigo}`);
  return achado;
}
/** Em ordem alfabética no idioma da tela, para listas de escolha. */
export const EM_ORDEM = [...PAISES].sort((a, b) => a.nome.localeCompare(b.nome, idioma));

export const GEOGRAFIA = geografiaBase as Record<string, Geografia>;

/** O contorno de cada parte das bandeiras. É quase metade do peso do site e a tela inicial não usa: chega depois dela. */
export const RECORTES: Record<string, Recorte[]> = {};
export async function carregarRecortes(): Promise<void> {
  Object.assign(RECORTES, (await import("../dados/recortes.json")).default);
}

export const PROPORCOES = proporcoesBase as Record<string, number>;
export const FONTES = fontesBase as unknown as Record<string, Par[]>;
export const MAPA = mapaBase as unknown as {
  outras: string;
  /** Água rasa em volta de toda a terra: a faixa de fora e a de dentro */
  raso: [string, string];
  paises: Record<string, Contorno>;
};
export const TODA_TERRA =
  MAPA.outras +
  Object.values(MAPA.paises)
    .map((p) => p.d)
    .join("");

export const TEXTOS = textos;
export const FAMILIAS: Familia[] = familiasBase.map((f) => ({ ...f, ...pegar(textos.familias, f.id) }));
export const familiasDe = (codigo: string): Familia[] => FAMILIAS.filter((f) => f.paises.includes(codigo));
export const DUPLAS = (duplasBase as [string, string][]).map(([a, b]) => ({
  a,
  b,
  texto: pegar(textos.duplas, `${a}-${b}`),
}));
export const ESTRELAS = (ceuBase as Estrela[]).map((e, i) => {
  const [estado, estrela] = textos.ceu.estrelas[i] ?? ["", ""];
  return { ...e, estado, estrela };
});

type Secao = keyof Textos["guia"];
const montarSecao = (secao: Secao) =>
  (guiaBase[secao] as { desenho?: string; exemplos?: string[] }[]).map((item, i) => {
    const [nome, texto] = textos.guia[secao][i] ?? ["", ""];
    return { nome, texto, desenho: item.desenho ?? "", exemplos: item.exemplos ?? [] };
  });
export const GUIA = {
  partes: montarSecao("partes"),
  desenhos: montarSecao("desenhos"),
  principios: montarSecao("principios"),
};
export type ItemDoGuia = (typeof GUIA)["partes"][number];
