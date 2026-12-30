// Cards aleatórios: a frente faz uma pergunta e o verso explica.
const Explorar = (() => {
  const FILTROS = { tudo: "Tudo misturado", bandeira: "Bandeiras", fato: "Curiosidades", familia: "Famílias", conceito: "Conceitos" };
  let filtro = "tudo", cartas = [], posicao = 0, virada = false;

  const todas = () => [
    ...Object.keys(window.HISTORIAS).map((codigo) => ({ tipo: "bandeira", codigo })),
    // Uma curiosidade sorteada por país, para o baralho não ficar só com elas.
    ...Object.keys(window.HISTORIAS).map((codigo) => ({ tipo: "fato", codigo, fato: sortear(window.HISTORIAS[codigo].detalhes) })),
    ...window.FAMILIAS.map((f) => ({ tipo: "familia", f })),
    ...window.GUIA.partes.map((c) => ({ tipo: "conceito", c, pergunta: "Como se chama a parte em laranja?" })),
    ...window.GUIA.desenhos.map((c) => ({ tipo: "conceito", c, pergunta: "Como se chama este tipo de desenho?" }))
  ];

  function embaralharCartas(novo = filtro) {
    filtro = novo;
    cartas = embaralhar(todas().filter((c) => filtro === "tudo" || c.tipo === filtro));
    posicao = 0;
    virada = false;
    desenhar();
  }

  const frentes = {
    bandeira: ({ codigo }) => [bandeira(codigo, "grande", "Bandeira a identificar"), el("h2", {}, "De que país é esta bandeira?")],
    fato: ({ codigo, fato }) => [bandeira(codigo, "grande"), el("h2", {}, `${paisPor(codigo).pais}: ${fato[0]}`), el("p", { classe: "apoio" }, "Você sabe essa?")],
    familia: ({ f }) => [el("div", { classe: "leque" }, f.paises.slice(0, 6).map((c) => bandeira(c, "", ""))), el("h2", {}, "O que estas bandeiras têm em comum?")],
    conceito: ({ c, pergunta }) => [svg(DESENHOS[c.desenho], "desenho-grande"), el("h2", {}, pergunta)]
  };
  const versos = {
    bandeira: ({ codigo }) => [ficha(codigo)],
    fato: ({ codigo, fato }) => [el("article", { classe: "ficha-familia" }, bandeira(codigo, "desenho-medio"),
      el("h2", {}, `${paisPor(codigo).pais}: ${fato[0]}`), el("p", {}, fato[1]),
      el("button", { classe: "botao claro", onclick: () => abrirPais(codigo) }, "Ver ficha completa"))],
    familia: ({ f }) => [fichaFamilia(f)],
    conceito: ({ c }) => [el("article", { classe: "ficha-familia" }, svg(DESENHOS[c.desenho], "desenho-medio"),
      el("h2", {}, c.nome), el("p", {}, c.texto), c.exemplos && tira(c.exemplos))]
  };

  function andar(passo) {
    posicao = (posicao + passo + cartas.length) % cartas.length;
    virada = false;
    desenhar(passo > 0 ? "entra-direita" : "entra-esquerda");
  }
  function virar() {
    virada = !virada;
    desenhar("vira");
  }

  function desenhar(animacao = "") {
    const carta = cartas[posicao];
    const card = el("div", { classe: `carta ${virada ? "verso" : "frente"}`, id: "carta" }, (virada ? versos : frentes)[carta.tipo](carta));
    if (!virada) card.onclick = virar;
    $("explorar").replaceChildren(
      el("div", { classe: "cabeca" }, el("h1", {}, "Explorar"),
        el("p", { classe: "apoio" }, "Tente responder antes de virar o card.")),
      el("div", { classe: "filtros" }, Object.entries(FILTROS).map(([id, nome]) =>
        el("button", { classe: "filtro", "aria-pressed": String(id === filtro), onclick: () => embaralharCartas(id) }, nome))),
      card,
      el("div", { classe: "controles" },
        el("button", { classe: "botao claro", onclick: () => andar(-1) }, "Anterior"),
        el("button", { classe: "botao", id: "virar", onclick: virar }, virada ? "Ver a frente" : "Virar"),
        el("button", { classe: "botao claro", id: "proximo", onclick: () => andar(1) }, "Próximo")));
    if (animacao) animar(card, animacao);
  }

  document.addEventListener("keydown", (e) => {
    if ($("explorar").hidden || $("janela").open) return;
    if (e.key === "ArrowRight") andar(1);
    if (e.key === "ArrowLeft") andar(-1);
  });
  return { abrir: () => embaralharCartas() };
})();
