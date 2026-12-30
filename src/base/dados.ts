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
import territoriosBase from "../dados/territorios.json";
import type { Rivais } from "../regras/distorcao";
import type { Contorno, Estrela, Familia, Geografia, Grupo, Pais, Par, Recorte, Textos } from "../tipos";
import { idioma } from "./idioma";

const pacote = await (idioma === "en" ? import("../dados/en") : import("../dados/pt"));
const textos: Textos = { ...pacote.default, historias: {}, partes: {} };

/** Lê uma chave que precisa existir. Os testes de dados garantem que todo país e território está em todos os arquivos. */
export function pegar<T>(tabela: Record<string, T>, chave: string): T {
  const valor = tabela[chave];
  if (valor === undefined) throw new Error(`Sem dados para "${chave}"`);
  return valor;
}

const comNome = (p: Omit<Pais, "nome">): Pais => ({ ...p, nome: pegar(textos.paises, p.codigo).nome });
export const PAISES = (paisesBase as Omit<Pais, "nome">[]).map(comNome);
/** Lugares com bandeira própria que não estão entre os 196: Groenlândia, Macau, Escócia, Kosovo... */
export const TERRITORIOS = (territoriosBase as Omit<Pais, "nome">[]).map(comNome);
export const TODOS = [...PAISES, ...TERRITORIOS];
const DE_TERRITORIO = new Set(TERRITORIOS.map((p) => p.codigo));
export const ehTerritorio = (codigo: string): boolean => DE_TERRITORIO.has(codigo);
export const territoriosDe = (codigo: string): Pais[] => TERRITORIOS.filter((p) => p.de === codigo);

// São Martinho usa a bandeira da França sem mudar nada. Está no atlas, mas numa pergunta não daria para saber qual é qual.
const paraJogar = TERRITORIOS.filter((p) => p.codigo !== "mf");
export const GRUPOS: Record<Grupo, Pais[]> = {
  paises: PAISES,
  territorios: paraJogar,
  tudo: [...PAISES, ...paraJogar],
};

const POR_CODIGO = new Map(TODOS.map((p) => [p.codigo, p]));
export function pais(codigo: string): Pais {
  const achado = POR_CODIGO.get(codigo);
  if (!achado) throw new Error(`País desconhecido: ${codigo}`);
  return achado;
}
/** Em ordem alfabética no idioma da tela, para listas de escolha. */
export const EM_ORDEM = [...TODOS].sort((a, b) => a.nome.localeCompare(b.nome, idioma));

export const GEOGRAFIA = geografiaBase as Record<string, Geografia>;

/** O contorno de cada parte das bandeiras. */
export const RECORTES: Record<string, Recorte[]> = {};
/** Quem pode concorrer com cada bandeira quando ela vem distorcida */
export const RIVAIS: Rivais = {};
/** Os contornos e os textos longos são metade do peso do site, e o mapa da tela inicial não usa: chegam depois dele. */
export async function carregarOResto(): Promise<void> {
  const [recortes, rivais, longos] = await Promise.all([
    import("../dados/recortes.json"),
    import("../dados/rivais.json"),
    idioma === "en" ? import("../dados/en/longos") : import("../dados/pt/longos"),
  ]);
  Object.assign(RECORTES, recortes.default);
  Object.assign(RIVAIS, rivais.default.rivais);
  Object.assign(textos, longos.default);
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
