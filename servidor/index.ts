// Servidor do ranking e do bule (Cloudflare Workers). O resto do site são arquivos e nem passa por aqui.
import type { Periodo } from "../src/regras/ranking";
import { atenderNoBule, pedidoAoBule } from "./bule";
import { abrirPartida, responderPergunta } from "./partida";
import { apagarJogador, lerRanking, limpar, registrarNoRanking } from "./placar";
import { conferirOrigem, fichaDoPedido, lerCorpo, limitar, Recusa, responder } from "./protecao";

type Rota = (pedido: Request, env: Env, url: URL) => Promise<Response>;

const ROTAS: Record<string, Rota> = {
  "POST /api/partidas": async (pedido, env, url) => {
    await limitar(env.LIMITE_PARTIDA, pedido);
    await lerCorpo(pedido);
    return responder(await abrirPartida(env, url.origin, Date.now()), 201);
  },
  "POST /api/partidas/resposta": async (pedido, env, url) => {
    const agora = Date.now(); // antes de ler o resto, para a rede lenta não virar tempo de resposta
    return responder(await responderPergunta(env, url.origin, fichaDoPedido(pedido), await lerCorpo(pedido), agora));
  },
  "POST /api/placar": async (pedido, env) => {
    await limitar(env.LIMITE_PLACAR, pedido);
    return responder(await registrarNoRanking(env, fichaDoPedido(pedido), await lerCorpo(pedido), Date.now()), 201);
  },
  "GET /api/ranking": async (_pedido, env, url) => {
    const periodo = url.searchParams.get("periodo");
    if (periodo !== "semana" && periodo !== "geral") throw new Recusa("pedido-invalido");
    return responder(await lerRanking(env, periodo satisfies Periodo, Date.now()));
  },
  "DELETE /api/jogador": async (pedido, env) => {
    await limitar(env.LIMITE_PLACAR, pedido);
    await apagarJogador(env, await lerCorpo(pedido));
    return responder({ apagado: true });
  },
};

export default {
  async fetch(pedido, env) {
    const url = new URL(pedido.url);
    try {
      if (pedidoAoBule(url.pathname)) return await atenderNoBule(env, url);
      const rota = ROTAS[`${pedido.method} ${url.pathname}`];
      if (!rota) throw new Recusa("nao-encontrado", 404);
      conferirOrigem(pedido);
      await limitar(env.LIMITE_GERAL, pedido);
      return await rota(pedido, env, url);
    } catch (falha) {
      if (falha instanceof Recusa) return responder({ erro: falha.codigo }, falha.status);
      console.error(falha); // o detalhe fica no registro do servidor, nunca na resposta
      return responder({ erro: "indisponivel" }, 500);
    }
  },
  async scheduled(_evento, env) {
    await limpar(env.DB, Date.now());
  },
} satisfies ExportedHandler<Env>;
