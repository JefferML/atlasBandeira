// Entrada no ranking, consulta e exclusão.
import type { LinhaDoRanking, Periodo, Registro } from "../src/regras/ranking";
import { conferirApelido } from "./apelido";
import type { Partida } from "./partida";
import { criarSegredo, pareceSegredo, Recusa, resumir } from "./protecao";

const DIA = 864e5;
const FUSO = 3 * 36e5; // a semana vira à meia-noite de segunda, no horário de Brasília
const LINHAS = 50;
/** Reconhecer, ler quatro nomes e escolher em menos que isso, em média, por muitas bandeiras seguidas, não é gente. */
const RITMO_MINIMO = 650; // ms por bandeira
const RITMO_A_PARTIR_DE = 15; // bandeiras

/** Semana no padrão ISO: começa na segunda, e a primeira do ano é a que tem a primeira quinta-feira. */
export function semanaDe(agora: number): string {
  const data = new Date(agora - FUSO);
  const quinta = new Date(
    Date.UTC(data.getUTCFullYear(), data.getUTCMonth(), data.getUTCDate() + 4 - (data.getUTCDay() || 7)),
  );
  const semana = Math.ceil(((quinta.getTime() - Date.UTC(quinta.getUTCFullYear(), 0, 1)) / DIA + 1) / 7);
  return `${quinta.getUTCFullYear()}-W${String(semana).padStart(2, "0")}`;
}

/** Devolve a chave nova quando o apelido é criado agora. Se já existe, a chave precisa bater. */
async function reivindicar(
  db: D1Database,
  texto: string,
  norm: string,
  chave: unknown,
  agora: number,
): Promise<string | undefined> {
  const nova = criarSegredo();
  // Se duas pessoas pedirem o mesmo apelido ao mesmo tempo, o banco deixa só uma entrar.
  const { meta } = await db
    .prepare(
      "INSERT INTO jogadores (apelido_norm, apelido, chave_hash, criado_em) VALUES (?, ?, ?, ?) ON CONFLICT DO NOTHING",
    )
    .bind(norm, texto, await resumir(nova), agora)
    .run();
  if (meta.changes === 1) return nova;
  if (!pareceSegredo(chave)) throw new Recusa("apelido-em-uso", 409);
  const dono = await db
    .prepare("SELECT 1 FROM jogadores WHERE apelido_norm = ? AND chave_hash = ?")
    .bind(norm, await resumir(chave))
    .first();
  if (!dono) throw new Recusa("apelido-em-uso", 409);
  return undefined;
}

export async function registrarNoRanking(
  env: Env,
  ficha: string,
  corpo: Record<string, unknown>,
  agora: number,
): Promise<Registro> {
  const { texto, norm } = conferirApelido(corpo.apelido);
  const hash = await resumir(ficha);
  const partida = await env.DB.prepare("SELECT * FROM partidas WHERE ficha_hash = ?").bind(hash).first<Partida>();
  if (!partida || partida.estado === "aberta" || partida.pontos <= 0) throw new Recusa("partida-invalida", 409);
  if (partida.estado === "registrada") throw new Recusa("ja-registrada", 409);
  if (partida.acertos >= RITMO_A_PARTIR_DE && partida.duracao / partida.acertos < RITMO_MINIMO)
    throw new Recusa("ritmo", 422);

  const chave = await reivindicar(env.DB, texto, norm, corpo.chave, agora);
  // Primeiro marca a partida como usada: a mesma partida não entra duas vezes, nem com dois apelidos.
  const { meta } = await env.DB.prepare(
    "UPDATE partidas SET estado = 'registrada' WHERE ficha_hash = ? AND estado = 'encerrada'",
  )
    .bind(hash)
    .run();
  if (meta.changes !== 1) throw new Recusa("ja-registrada", 409);

  const semana = semanaDe(agora);
  // Só troca a linha se a partida nova for melhor: mais pontos ou os mesmos pontos em menos tempo.
  const gravar = env.DB.prepare(
    `INSERT INTO placar (periodo, apelido_norm, pontos, acertos, duracao, feito_em) VALUES (?, ?, ?, ?, ?, ?)
     ON CONFLICT (periodo, apelido_norm) DO UPDATE SET
       pontos = excluded.pontos, acertos = excluded.acertos, duracao = excluded.duracao, feito_em = excluded.feito_em
     WHERE excluded.pontos > placar.pontos OR (excluded.pontos = placar.pontos AND excluded.duracao < placar.duracao)`,
  );
  const valores = [norm, partida.pontos, partida.acertos, partida.duracao, agora] as const;
  const [daSemana] = await env.DB.batch([gravar.bind(semana, ...valores), gravar.bind("geral", ...valores)]);
  esquecerRanking(); // quem acabou de entrar quer se ver na lista
  const posicao = await env.DB.prepare(
    `SELECT 1 + COUNT(*) AS n FROM placar AS outros, placar AS eu
     WHERE eu.periodo = ?1 AND eu.apelido_norm = ?2 AND outros.periodo = ?1
       AND (outros.pontos, -outros.duracao, -outros.feito_em) > (eu.pontos, -eu.duracao, -eu.feito_em)`,
  )
    .bind(semana, norm)
    .first<number>("n");
  return { posicao: posicao ?? 1, recorde: daSemana?.meta.changes === 1, ...(chave && { chave }) };
}

/** A última lista de cada período, por alguns segundos: mil pessoas olhando juntas custam uma leitura no banco. */
const GUARDAR_POR = 10_000;
const guardado = new Map<string, { ate: number; linhas: LinhaDoRanking[] }>();
export const esquecerRanking = () => guardado.clear();

export async function lerRanking(env: Env, periodo: Periodo, agora: number): Promise<{ linhas: LinhaDoRanking[] }> {
  const qual = periodo === "geral" ? "geral" : semanaDe(agora);
  const pronto = guardado.get(qual);
  if (pronto && pronto.ate > agora) return { linhas: pronto.linhas };
  const { results } = await env.DB.prepare(
    `SELECT j.apelido, p.pontos, p.acertos, CAST(ROUND(p.duracao / 1000.0) AS INTEGER) AS segundos
     FROM placar AS p JOIN jogadores AS j USING (apelido_norm)
     WHERE p.periodo = ? ORDER BY p.pontos DESC, p.duracao, p.feito_em LIMIT ?`,
  )
    .bind(qual, LINHAS)
    .all<LinhaDoRanking>();
  guardado.clear(); // a semana passada não fica ocupando memória
  guardado.set(qual, { ate: agora + GUARDAR_POR, linhas: results });
  return { linhas: results };
}

/** Apaga o apelido e tudo o que é dele. Só quem tem a chave consegue. */
export async function apagarJogador(env: Env, corpo: Record<string, unknown>): Promise<void> {
  const { norm } = conferirApelido(corpo.apelido);
  if (!pareceSegredo(corpo.chave)) throw new Recusa("apelido-em-uso", 403);
  const hash = await resumir(corpo.chave);
  const dono = "SELECT apelido_norm FROM jogadores WHERE apelido_norm = ?1 AND chave_hash = ?2";
  const [, apagado] = await env.DB.batch([
    env.DB.prepare(`DELETE FROM placar WHERE apelido_norm IN (${dono})`).bind(norm, hash),
    env.DB.prepare("DELETE FROM jogadores WHERE apelido_norm = ?1 AND chave_hash = ?2").bind(norm, hash),
  ]);
  if (apagado?.meta.changes !== 1) throw new Recusa("apelido-em-uso", 403);
  esquecerRanking();
}

const SEMANAS_GUARDADAS = 8;

/** Roda uma vez por dia. Guardar menos é a proteção mais simples que existe. */
export async function limpar(db: D1Database, agora: number): Promise<void> {
  await db.batch([
    db.prepare("DELETE FROM partidas WHERE criada_em < ?").bind(agora - DIA),
    db
      .prepare("DELETE FROM placar WHERE periodo <> 'geral' AND periodo < ?")
      .bind(semanaDe(agora - SEMANAS_GUARDADAS * 7 * DIA)),
    db
      .prepare("DELETE FROM jogadores WHERE criado_em < ? AND apelido_norm NOT IN (SELECT apelido_norm FROM placar)")
      .bind(agora - DIA),
  ]);
}
