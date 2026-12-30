// A partida valendo ranking acontece aqui. O navegador nunca manda pontos: manda só qual alternativa escolheu.

import { sortear } from "../src/base/sorteio";
import paisesBase from "../src/dados/paises.json";
import rivaisBase from "../src/dados/rivais.json";
import { alternativas } from "../src/regras/alternativas";
import { distorcer, type Efeito, type Rivais } from "../src/regras/distorcao";
import { pontosDaBandeira } from "../src/regras/pontuacao";
import {
  type Abertura,
  type Motivo,
  PAUSA_ENTRE,
  PESO_DA_DISTORCIDA,
  type PerguntaServida,
  segundosDe,
  type Veredito,
  vemDistorcida,
} from "../src/regras/ranking";
import { acasoSeguro, criarSegredo, Recusa, resumir } from "./protecao";

interface PaisBase {
  codigo: string;
  continente: string;
  dificuldade: number;
}
const PAISES = paisesBase as PaisBase[];
const RIVAIS: Rivais = rivaisBase.rivais;
const DIFICULDADE = new Map(PAISES.map((p) => [p.codigo, p.dificuldade]));

/** Folga para a rede: a resposta pode chegar um pouco depois de o relógio da tela zerar. */
const FOLGA = 3000;
/** Menos que isso, entre ver a bandeira e responder, não é gente. */
const MINIMO_HUMANO = 250;

export interface Partida {
  ficha_hash: string;
  numero: number;
  codigo: string;
  opcoes: string;
  usadas: string;
  pontos: number;
  acertos: number;
  duracao: number;
  servida_em: number;
  criada_em: number;
  estado: "aberta" | "encerrada" | "registrada";
}

interface Sorteada {
  codigo: string;
  opcoes: string[];
  efeito?: Efeito;
}

// Das fáceis às difíceis, sem repetir. Devolve null quando todas já saíram.
function sortearPergunta(numero: number, usadas: ReadonlySet<string>): Sorteada | null {
  for (const nivel of [1, 2, 3]) {
    const restam = PAISES.filter((p) => p.dificuldade === nivel && !usadas.has(p.codigo));
    if (!restam.length) continue;
    const certo = sortear(restam, acasoSeguro);
    const { opcoes, efeito } = vemDistorcida(numero)
      ? distorcer(certo, PAISES, RIVAIS, acasoSeguro)
      : { opcoes: alternativas(certo, PAISES, acasoSeguro), efeito: undefined };
    return { codigo: certo.codigo, opcoes: opcoes.map((p) => p.codigo), ...(efeito && { efeito }) };
  }
  return null;
}

// A imagem vai dentro da mensagem: um endereço como /bandeiras/br.webp entregaria a resposta.
async function servir(
  env: Env,
  origem: string,
  numero: number,
  { codigo, ...resto }: Sorteada,
): Promise<PerguntaServida> {
  const arquivo = await env.ASSETS.fetch(new URL(`/bandeiras/${codigo}.webp`, origem));
  if (!arquivo.ok) throw new Error(`Sem imagem para ${codigo}`);
  const bytes = new Uint8Array(await arquivo.arrayBuffer());
  let texto = "";
  for (let i = 0; i < bytes.length; i += 8192) texto += String.fromCharCode(...bytes.subarray(i, i + 8192));
  return { numero, ...resto, segundos: segundosDe(numero), imagem: `data:image/webp;base64,${btoa(texto)}` };
}

export async function abrirPartida(env: Env, origem: string, agora: number): Promise<Abertura> {
  const primeira = sortearPergunta(1, new Set());
  if (!primeira) throw new Error("Sem países");
  const pergunta = await servir(env, origem, 1, primeira);
  const ficha = criarSegredo();
  await env.DB.prepare(
    "INSERT INTO partidas (ficha_hash, numero, codigo, opcoes, usadas, servida_em, criada_em) VALUES (?, 1, ?, ?, ?, ?, ?)",
  )
    .bind(await resumir(ficha), primeira.codigo, primeira.opcoes.join(), primeira.codigo, agora, agora)
    .run();
  return { ficha, pergunta };
}

/** Decide se a resposta vale. O tempo é o do servidor, e a pausa entre as bandeiras não conta contra ninguém. */
export function julgar(partida: Partida, escolha: string | null, agora: number): { motivo?: Motivo; tempo: number } {
  const pausa = partida.numero > 1 ? PAUSA_ENTRE : 0;
  const tempo = agora - partida.servida_em - pausa;
  if (tempo < MINIMO_HUMANO) return { motivo: "rapido", tempo: Math.max(0, tempo) };
  if (escolha === null || tempo > segundosDe(partida.numero) * 1000 + FOLGA) return { motivo: "tempo", tempo };
  return escolha === partida.codigo ? { tempo } : { motivo: "errou", tempo };
}

export async function responderPergunta(
  env: Env,
  origem: string,
  ficha: string,
  corpo: Record<string, unknown>,
  agora: number,
): Promise<Veredito> {
  const { numero, escolha } = corpo;
  if (!Number.isInteger(numero) || (escolha !== null && typeof escolha !== "string"))
    throw new Recusa("pedido-invalido");
  const hash = await resumir(ficha);
  const partida = await env.DB.prepare("SELECT * FROM partidas WHERE ficha_hash = ?").bind(hash).first<Partida>();
  if (partida?.estado !== "aberta" || partida.numero !== numero) throw new Recusa("partida-invalida", 409);
  if (escolha !== null && !partida.opcoes.split(",").includes(escolha)) throw new Recusa("pedido-invalido");

  const { motivo: falha, tempo } = julgar(partida, escolha, agora);
  const certo = !falha;
  const peso = vemDistorcida(partida.numero) ? PESO_DA_DISTORCIDA : 1;
  const pontos = partida.pontos + (certo ? pontosDaBandeira(DIFICULDADE.get(partida.codigo) ?? 1, peso) : 0);
  const acertos = partida.acertos + (certo ? 1 : 0);
  const seguinte = certo ? sortearPergunta(partida.numero + 1, new Set(partida.usadas.split(","))) : null;
  const motivo: Motivo | undefined = falha ?? (seguinte ? undefined : "completou");
  const proxima = seguinte ? await servir(env, origem, partida.numero + 1, seguinte) : null;

  // A condição no fim é a trava: se quatro respostas chegarem juntas, uma para cada alternativa, só a primeira grava.
  const { meta } = await env.DB.prepare(
    `UPDATE partidas SET numero = ?, codigo = ?, opcoes = ?, usadas = ?, pontos = ?, acertos = ?, duracao = ?, servida_em = ?, estado = ?
     WHERE ficha_hash = ? AND numero = ? AND estado = 'aberta'`,
  )
    .bind(
      partida.numero + (seguinte ? 1 : 0),
      seguinte?.codigo ?? partida.codigo,
      seguinte?.opcoes.join() ?? partida.opcoes,
      seguinte ? `${partida.usadas},${seguinte.codigo}` : partida.usadas,
      pontos,
      acertos,
      partida.duracao + (certo ? tempo : 0),
      agora,
      seguinte ? "aberta" : "encerrada",
      hash,
      partida.numero,
    )
    .run();
  if (meta.changes !== 1) throw new Recusa("partida-invalida", 409);
  return { certo, correta: partida.codigo, pontos, acertos, ...(motivo && { motivo }), proxima };
}
