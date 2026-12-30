// Coleção de curiosidades, com busca por país ou assunto.
import { ehTerritorio, PAISES, pegar, TERRITORIOS, TEXTOS, TODOS } from "../base/dados";
import { el, porId } from "../base/dom";
import { numero, t } from "../base/idioma";
import { normalizar } from "../base/texto";
import { bandeira } from "../pecas/bandeira";
import { abrirPais } from "../pecas/ficha";
import type { Continente, Par } from "../tipos";

type Filtro = Continente | "todos" | "territorios";
let filtro: Filtro = "todos";

export function abrirCuriosidades(novo: Filtro = filtro) {
  filtro = novo;
  const lista = el("div", { classe: "grade curiosidades", id: "lista-curiosidades" });
  const busca = el("input", {
    type: "search",
    placeholder: t.curiosidades.buscar,
    "aria-label": t.curiosidades.buscar,
  });
  const filtros = el("div", { classe: "filtros" });
  const total = TODOS.reduce((n, p) => n + 1 + pegar(TEXTOS.historias, p.codigo).detalhes.length, 0);

  function filtrar() {
    const termo = normalizar(busca.value);
    // Sem busca, uma por país. Com busca, todas as que falam do assunto.
    const daqui = TODOS.filter(
      (p) => filtro === "todos" || (filtro === "territorios" ? ehTerritorio(p.codigo) : p.continente === filtro),
    );
    const achados = daqui.flatMap((p) => {
      const h = pegar(TEXTOS.historias, p.codigo);
      const fatos: Par[] = [["", h.curiosidade], ...h.detalhes];
      const servem = termo
        ? fatos.filter((f) => normalizar(`${p.nome} ${f.join(" ")}`).includes(termo))
        : fatos.slice(0, 1);
      return servem.map((fato) => ({ p, fato }));
    });
    lista.replaceChildren(
      ...(achados.length
        ? achados.map(({ p, fato: [titulo, texto] }) =>
            el(
              "button",
              { classe: "curiosidade", onclick: () => abrirPais(p.codigo) },
              bandeira(p.codigo, "", ""),
              el("strong", {}, titulo ? `${p.nome}: ${titulo}` : p.nome),
              el("span", {}, texto),
            ),
          )
        : [el("p", { classe: "apoio" }, t.curiosidades.nada)]),
    );
    const opcoes: Filtro[] = ["todos", ...new Set(PAISES.map((p) => p.continente)), "territorios"];
    filtros.replaceChildren(
      ...opcoes.map((c) =>
        el(
          "button",
          {
            classe: "filtro",
            "aria-pressed": String(c === filtro),
            onclick: () => {
              filtro = c;
              filtrar();
            },
          },
          c === "todos" ? t.curiosidades.todos : c === "territorios" ? t.territorios : t.continentes[c],
        ),
      ),
    );
  }
  busca.oninput = filtrar;
  porId("curiosidades").replaceChildren(
    el(
      "div",
      { classe: "cabeca" },
      el("h1", {}, t.paginas.curiosidades),
      el("p", { classe: "apoio" }, t.curiosidades.explica(numero(total), PAISES.length, TERRITORIOS.length)),
    ),
    busca,
    filtros,
    lista,
  );
  filtrar();
}
