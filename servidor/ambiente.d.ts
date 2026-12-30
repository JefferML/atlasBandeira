// O que o wrangler.jsonc entrega ao servidor.
interface Env {
  ASSETS: Fetcher;
  DB: D1Database;
  LIMITE_GERAL: RateLimit;
  LIMITE_PARTIDA: RateLimit;
  LIMITE_PLACAR: RateLimit;
}
