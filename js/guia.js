// Guia de vexilologia e coleção de curiosidades.
const Guia = (() => {
  const SECOES = { familias: "Famílias", partes: "Partes da bandeira", desenhos: "Tipos de desenho", principios: "Como desenhar uma boa" };
  let secao = "familias";

  const cartao = (visual, item, extra) => el("article", { classe: "conceito" }, visual, el("h2", {}, item.nome), el("p", {}, item.texto), extra);
  const conteudo = {
    familias: () => window.FAMILIAS.map((f) =>
      el("button", { classe: "familia", onclick: () => abrirJanela(fichaFamilia(f)) },
        el("div", { classe: "mosaico" }, f.paises.slice(0, 4).map((c) => bandeira(c, "", ""))),
        el("strong", {}, f.nome), el("span", { classe: "apoio" }, f.marca))),
    partes: () => window.GUIA.partes.map((i) => cartao(svg(DESENHOS[i.desenho], "desenho"), i)),
    desenhos: () => window.GUIA.desenhos.map((i) => cartao(svg(DESENHOS[i.desenho], "desenho"), i, tira(i.exemplos))),
    principios: () => window.GUIA.principios.map((i) => cartao(bandeira(i.exemplos[0], "exemplo"), i))
  };
  const NOTAS = {
    familias: "Bandeiras aparentadas contam a mesma história. Toque em uma família para ver a ligação.",
    partes: "Os nomes que os vexilólogos usam para descrever qualquer bandeira.",
    desenhos: "Reconhecer o desenho reduz as opções antes mesmo de olhar as cores.",
    principios: "Cinco perguntas para testar um desenho. São recomendações, não leis."
  };

  function abrir(nova = secao) {
    secao = nova;
    $("guia").replaceChildren(
      el("div", { classe: "cabeca" }, el("h1", {}, "Guia de vexilologia"), el("p", { classe: "apoio" }, NOTAS[secao])),
      el("div", { classe: "filtros" }, Object.entries(SECOES).map(([id, nome]) =>
        el("button", { classe: "filtro", "aria-pressed": String(id === secao), onclick: () => abrir(id) }, nome))),
      el("div", { classe: `grade ${secao}` }, conteudo[secao]()));
  }
  return { abrir };
})();

const Curiosidades = (() => {
  let continente = "Todos";
  function abrir() {
    const paises = window.PAISES.filter((p) => window.HISTORIAS[p.codigo]);
    const lista = el("div", { classe: "grade curiosidades", id: "lista-curiosidades" });
    const busca = el("input", { type: "search", placeholder: "Buscar país ou palavra", "aria-label": "Buscar país ou palavra" });
    const continentes = ["Todos", ...new Set(paises.map((p) => p.continente))];
    const filtros = el("div", { classe: "filtros" });
    function filtrar() {
      const termo = normalizar(busca.value);
      // Sem busca, uma por país. Com busca, todas as que falam do assunto.
      const achados = paises.filter((p) => continente === "Todos" || p.continente === continente).flatMap((p) => {
        const h = window.HISTORIAS[p.codigo], fatos = [["", h.curiosidade], ...h.detalhes];
        return (termo ? fatos.filter((f) => normalizar(`${p.pais} ${f.join(" ")}`).includes(termo)) : fatos.slice(0, 1)).map((f) => [p, f]);
      });
      lista.replaceChildren(...(achados.length ? achados.map(([p, [titulo, texto]]) =>
        el("button", { classe: "curiosidade", onclick: () => abrirPais(p.codigo) },
          bandeira(p.codigo, "", ""), el("strong", {}, titulo ? `${p.pais}: ${titulo}` : p.pais), el("span", {}, texto)))
        : [el("p", { classe: "apoio" }, "Nada encontrado. Tente outra palavra ou outro continente.")]));
      filtros.replaceChildren(...continentes.map((c) =>
        el("button", { classe: "filtro", "aria-pressed": String(c === continente), onclick: () => { continente = c; filtrar(); } }, c)));
    }
    busca.oninput = filtrar;
    $("curiosidades").replaceChildren(
      el("div", { classe: "cabeca" }, el("h1", {}, "Curiosidades"),
        el("p", { classe: "apoio" }, `${paises.reduce((n, p) => n + 1 + window.HISTORIAS[p.codigo].detalhes.length, 0)} curiosidades de ${paises.length} países. Busque um assunto, como leão, sol ou lenda.`)),
      busca, filtros, lista);
    filtrar();
  }
  return { abrir };
})();
