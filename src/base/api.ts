// Conversa com o servidor do ranking, que fica no mesmo endereço do site.
import type { Abertura, ErroDaApi, LinhaDoRanking, Periodo, Registro, Veredito } from "../regras/ranking";
import { ler, salvar } from "./armazem";

export class FalhaDaApi extends Error {
  constructor(readonly codigo: ErroDaApi) {
    super(codigo);
  }
}

async function chamar<T>(
  metodo: "GET" | "POST" | "DELETE",
  caminho: string,
  corpo?: object,
  ficha?: string,
): Promise<T> {
  let resposta: Response;
  try {
    resposta = await fetch(`/api/${caminho}`, {
      method: metodo,
      credentials: "omit", // não há cookie: outro site não tem como agir em nome de quem joga
      headers: {
        ...(corpo && { "content-type": "application/json" }),
        ...(ficha && { authorization: `Bearer ${ficha}` }),
      },
      body: corpo && JSON.stringify(corpo),
      signal: AbortSignal.timeout(12_000),
    });
  } catch {
    throw new FalhaDaApi("indisponivel");
  }
  const dados: unknown = await resposta.json().catch(() => null);
  if (resposta.ok && dados) return dados as T;
  throw new FalhaDaApi((dados as { erro?: ErroDaApi } | null)?.erro ?? "indisponivel");
}

interface Identidade {
  apelido: string;
  chave: string;
}
const CHAVE_LOCAL = "atlas-apelido";
export const identidade = (): Identidade | null => ler<Identidade | null>(CHAVE_LOCAL, null);

export const Api = {
  comecar: () => chamar<Abertura>("POST", "partidas", {}),
  responder: (ficha: string, numero: number, escolha: string | null) =>
    chamar<Veredito>("POST", "partidas/resposta", { numero, escolha }, ficha),
  async registrar(ficha: string, apelido: string): Promise<Registro> {
    const eu = identidade();
    const registro = await chamar<Registro>("POST", "placar", { apelido, chave: eu?.chave }, ficha);
    const chave = registro.chave ?? eu?.chave;
    if (chave) salvar(CHAVE_LOCAL, { apelido, chave });
    return registro;
  },
  ranking: (periodo: Periodo) => chamar<{ linhas: LinhaDoRanking[] }>("GET", `ranking?periodo=${periodo}`),
  async apagar(): Promise<void> {
    const eu = identidade();
    if (!eu) return;
    await chamar("DELETE", "jogador", eu);
    salvar(CHAVE_LOCAL, null);
  },
};
