// Tabela do ranking e o que é guardado sobre quem joga.
import { Api, FalhaDaApi, identidade } from "../base/api";
import { el, porId } from "../base/dom";
import { numero, t } from "../base/idioma";
import { irPara } from "../base/navegacao";
import { perguntar } from "../pecas/janela";
import type { LinhaDoRanking, Periodo } from "../regras/ranking";

let periodo: Periodo = "semana";
let pedido = 0;

function tabela(linhas: LinhaDoRanking[]): HTMLElement {
  if (!linhas.length) return el("p", { classe: "vazio" }, t.ranking.vazio);
  const eu = identidade()?.apelido;
  const titulos = [t.ranking.posicao, t.ranking.apelido, t.jogo.pontos, t.jogo.seguidas, t.ranking.tempo];
  return el(
    "table",
    { classe: "ranking" },
    el(
      "thead",
      {},
      el(
        "tr",
        {},
        titulos.map((nome) => el("th", { scope: "col" }, nome)),
      ),
    ),
    el(
      "tbody",
      {},
      linhas.map((l, i) =>
        el(
          "tr",
          { classe: `${i < 3 ? "podio" : ""} ${l.apelido === eu ? "eu" : ""}` },
          el("td", {}, i + 1),
          el("td", {}, l.apelido),
          el("td", {}, numero(l.pontos)),
          el("td", {}, l.acertos),
          el("td", {}, t.ranking.duracao(Math.floor(l.segundos / 60), l.segundos % 60)),
        ),
      ),
    ),
  );
}

export function desenharRanking() {
  const lugar = el(
    "div",
    { classe: "ranking-lugar", "aria-live": "polite" },
    el("p", { classe: "apoio" }, t.ranking.carregando),
  );
  const eu = identidade();
  const apagar = el("button", { classe: "botao claro pequeno", id: "apagar-dados" }, t.ranking.apagar);
  const recado = el("p", { classe: "recado", role: "alert" });
  apagar.onclick = async () => {
    const certeza = await perguntar({
      titulo: t.ranking.apagarTitulo,
      texto: t.ranking.apagarTexto(eu?.apelido ?? ""),
      sim: t.ranking.apagarSim,
      nao: t.ranking.apagarNao,
    });
    if (!certeza) return;
    try {
      await Api.apagar();
      desenharRanking();
    } catch (falha) {
      recado.textContent = t.erros[falha instanceof FalhaDaApi ? falha.codigo : "indisponivel"];
    }
  };
  const filtro = (id: Periodo, nome: string) =>
    el(
      "button",
      {
        classe: "filtro",
        "aria-pressed": String(id === periodo),
        onclick: () => {
          periodo = id;
          desenharRanking();
        },
      },
      nome,
    );
  porId("ranking").replaceChildren(
    el(
      "div",
      { classe: "abertura" },
      el("div", {}, el("h1", {}, t.paginas.ranking), el("p", { classe: "apoio" }, t.ranking.explica)),
      el("button", { classe: "botao", id: "jogar-valendo", onclick: () => irPara("valendo") }, t.ranking.jogar),
    ),
    el("div", { classe: "filtros" }, filtro("semana", t.ranking.semana), filtro("geral", t.ranking.geral)),
    lugar,
    el(
      "section",
      { classe: "privacidade" },
      el("h2", {}, t.ranking.privacidade),
      el("p", {}, t.ranking.oQueGuarda),
      eu && el("p", {}, t.ranking.voceE(eu.apelido)),
      eu && apagar,
      recado,
    ),
  );
  const este = ++pedido;
  Api.ranking(periodo)
    .then(({ linhas }) => tabela(linhas))
    .catch((falha) =>
      el("p", { classe: "vazio" }, t.erros[falha instanceof FalhaDaApi ? falha.codigo : "indisponivel"]),
    )
    .then((conteudo) => {
      if (este === pedido) lugar.replaceChildren(conteudo); // resposta atrasada de outro filtro não entra
    });
}
