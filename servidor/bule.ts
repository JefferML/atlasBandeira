// O bule. Em 1º de abril de 1998 saiu, de brincadeira, o protocolo das cafeteiras (RFC 2324): quem pede café a um bule
// recebe o erro 418, "sou um bule de chá". Aqui o pedido de café é recusado de verdade, com esse número.
// Chá, um bule serve: responde 200, como manda a continuação da piada, de 2014 (RFC 7168).
const PEDIDOS: Record<string, number> = { "/cafe": 418, "/coffee": 418, "/cha": 200, "/tea": 200 };

export const pedidoAoBule = (caminho: string): boolean => caminho in PEDIDOS;

export async function atenderNoBule(env: Env, url: URL): Promise<Response> {
  const pagina = await env.ASSETS.fetch(new URL("/bule", url));
  const resposta = new Response(pagina.body, { status: PEDIDOS[url.pathname] ?? 418, headers: pagina.headers });
  resposta.headers.set("cache-control", "no-store");
  return resposta;
}
