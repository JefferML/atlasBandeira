// O que protege todas as rotas: formato das respostas, origem do pedido, tamanho do corpo e limite de pedidos.
import type { ErroDaApi } from "../src/regras/ranking";

const CABECALHOS = {
  "content-type": "application/json; charset=utf-8",
  "cache-control": "no-store",
  "content-security-policy": "default-src 'none'; frame-ancestors 'none'",
  "cross-origin-resource-policy": "same-origin",
  "referrer-policy": "no-referrer",
  "strict-transport-security": "max-age=31536000; includeSubDomains",
  "x-content-type-options": "nosniff",
};

export const responder = (corpo: object, status = 200): Response =>
  new Response(JSON.stringify(corpo), { status, headers: CABECALHOS });

/** Erro esperado: vira uma resposta curta, sem contar nada sobre o servidor. */
export class Recusa extends Error {
  constructor(
    readonly codigo: ErroDaApi,
    readonly status = 400,
  ) {
    super(codigo);
  }
}

/** Só aceita pedidos feitos pela própria página. O navegador preenche estes cabeçalhos, e outro site não os muda. */
export function conferirOrigem(pedido: Request) {
  const site = pedido.headers.get("sec-fetch-site");
  const origem = pedido.headers.get("origin");
  if (site && site !== "same-origin") throw new Recusa("pedido-invalido", 403);
  if (origem && origem !== new URL(pedido.url).origin) throw new Recusa("pedido-invalido", 403);
}

const TAMANHO_MAXIMO = 512; // o maior pedido de verdade tem perto de 120 letras

/** Lê em pedaços e desiste no primeiro excesso. O tamanho que o pedido diz ter não vale nada: quem ataca não conta. */
async function lerAte(pedido: Request, limite: number): Promise<string> {
  const leitor = pedido.body?.getReader();
  if (!leitor) return "";
  const letras = new TextDecoder();
  let texto = "";
  let lidos = 0;
  for (;;) {
    const { done, value } = await leitor.read();
    if (done) return texto + letras.decode();
    lidos += value.byteLength;
    if (lidos > limite) {
      await leitor.cancel();
      throw new Recusa("pedido-invalido", 413);
    }
    texto += letras.decode(value, { stream: true });
  }
}

export async function lerCorpo(pedido: Request): Promise<Record<string, unknown>> {
  if (!pedido.headers.get("content-type")?.startsWith("application/json")) throw new Recusa("pedido-invalido", 415);
  const texto = await lerAte(pedido, TAMANHO_MAXIMO);
  try {
    const corpo: unknown = JSON.parse(texto);
    if (corpo && typeof corpo === "object" && !Array.isArray(corpo)) return corpo as Record<string, unknown>;
  } catch {
    // cai na recusa abaixo
  }
  throw new Recusa("pedido-invalido");
}

/** Em IPv6, uma casa costuma receber um bloco /64 inteiro. Contar o bloco evita que alguém troque de endereço a cada pedido. */
export function visitante(ip: string): string {
  if (!ip.includes(":")) return ip;
  const [antes = "", depois = ""] = ip.split("::");
  const inicio = antes ? antes.split(":") : [];
  const fim = depois ? depois.split(":") : [];
  const zeros = ip.includes("::") ? Array(Math.max(0, 8 - inicio.length - fim.length)).fill("0") : [];
  return [...inicio, ...zeros, ...fim]
    .slice(0, 4)
    .map((g) => Number.parseInt(g, 16).toString(16))
    .join(":");
}

/** O IP entra só na conta do limite. Nada dele é gravado no banco. */
export async function limitar(limite: RateLimit, pedido: Request) {
  const { success } = await limite.limit({ key: visitante(pedido.headers.get("cf-connecting-ip") ?? "local") });
  if (!success) throw new Recusa("muitos-pedidos", 429);
}

const hex = (bytes: Uint8Array) => [...bytes].map((b) => b.toString(16).padStart(2, "0")).join("");

/** 256 bits sorteados pelo sistema: não dá para adivinhar. */
export const criarSegredo = (): string => hex(crypto.getRandomValues(new Uint8Array(32)));

/** Guardamos só o resumo. Quem ler o banco não consegue se passar por ninguém. */
export async function resumir(segredo: string): Promise<string> {
  return hex(new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(segredo))));
}

export const pareceSegredo = (valor: unknown): valor is string =>
  typeof valor === "string" && /^[0-9a-f]{64}$/.test(valor);

export function fichaDoPedido(pedido: Request): string {
  const ficha = pedido.headers.get("authorization")?.replace(/^Bearer /, "");
  if (!pareceSegredo(ficha)) throw new Recusa("partida-invalida", 401);
  return ficha;
}

/** Sorteio de 0 a 1 que ninguém consegue prever, no lugar do Math.random. */
export const acasoSeguro = (): number => (crypto.getRandomValues(new Uint32Array(1))[0] as number) / 4294967296;
