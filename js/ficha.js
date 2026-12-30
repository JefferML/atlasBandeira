// Ficha de um país (bandeira, mapa, história) e de uma família.
$("terra").setAttribute("d", window.MAPA.fundo);

// Centro e largura do maior pedaço de terra do país, para enquadrar o mapa.
function enquadrar(codigo) {
  const pais = window.MAPA.paises[codigo];
  let maior = null;
  for (const pedaco of pais.d.split("M").slice(1)) {
    const n = pedaco.match(/-?[\d.]+/g).map(Number);
    const xs = n.filter((_, i) => i % 2 === 0), ys = n.filter((_, i) => i % 2 === 1);
    const [x1, x2, y1, y2] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
    const area = (x2 - x1) * (y2 - y1);
    if (!maior || area > maior.area) maior = { area, x: (x1 + x2) / 2, y: (y1 + y2) / 2, l: Math.max(x2 - x1, (y2 - y1) * 1.6) };
  }
  return maior || { x: pais.x, y: pais.y, l: 0 };
}

function mapaDoPais(codigo) {
  const { x, y, l } = enquadrar(codigo);
  const largura = Math.min(Math.max(l * 2.2, 120), 900), altura = largura / 1.6;
  const alvo = l < largura / 12 ? `<circle class="alvo" cx="${x}" cy="${y}" r="${largura / 18}"/>` : "";
  // O mundo se repete dos lados para não cortar quem fica perto da borda.
  const terras = [-1440, 0, 1440].map((dx) => `<use href="#terra" x="${dx}"/>`).join("");
  return svg(`<svg viewBox="${x - largura / 2} ${y - altura / 2} ${largura} ${altura}" role="img"
    aria-label="Mapa: ${paisPor(codigo).pais}" class="mapa"><g class="terra">${terras}</g>
    <path class="pais" d="${window.MAPA.paises[codigo].d}"/>${alvo}</svg>`, "mapa-caixa");
}

// Abas: mostra um texto por vez em vez de uma página comprida.
function abas(itens, inicial = 0) {
  const painel = el("div", { classe: "aba-painel", role: "tabpanel" });
  const botoes = itens.map(([nome], i) =>
    el("button", { classe: "aba", role: "tab", onclick: () => abrir(i) }, nome));
  function abrir(i) {
    botoes.forEach((b, j) => b.setAttribute("aria-selected", i === j));
    painel.replaceChildren(...[itens[i][1]].flat());
  }
  abrir(Math.min(inicial, itens.length - 1));
  return el("div", { classe: "abas" }, el("div", { classe: "aba-lista", role: "tablist" }, botoes), painel);
}

// Lista de assuntos que abrem um por vez.
function gavetas(itens) {
  const lista = itens.map(([titulo, conteudo]) => el("details", {}, el("summary", {}, titulo), conteudo));
  lista.forEach((d) => { d.ontoggle = () => { if (d.open) lista.forEach((o) => { if (o !== d) o.open = false; }); }; });
  return el("div", { classe: "gavetas" }, lista);
}

// Tudo o que o jogo sabe sobre o país, para o painel do mapa.
function assuntos(codigo) {
  const h = window.HISTORIAS[codigo], texto = (t) => el("p", {}, t);
  return [
    codigo === "br" && ["O céu, estrela por estrela", ceuDoBrasil()],
    ["A história do país", texto(h.contexto)], ["Como a bandeira nasceu", texto(h.origem)], ["O que cada parte significa", texto(h.simbolos)],
    ...h.detalhes.map(([titulo, t]) => [titulo, texto(t)])
  ].filter(Boolean);
}

const detalhes = (codigo) => el("div", { classe: "detalhes" },
  window.HISTORIAS[codigo].detalhes.map(([titulo, texto]) => el("section", {}, el("h3", {}, titulo), el("p", {}, texto))));

function tira(codigos) {
  return el("div", { classe: "tira" }, codigos.map((c) =>
    el("button", { classe: "tira-item", onclick: () => abrirPais(c) }, bandeira(c, "", ""), paisPor(c).pais)));
}

function dadosDoPais(codigo) {
  const g = window.GEO[codigo];
  const dado = (nome, valor) => el("div", {}, el("dt", {}, nome), el("dd", {}, valor));
  return el("dl", { classe: "dados" }, dado("Continente", paisPor(codigo).continente), dado("Capital", g.capital),
    dado("População", numeroCurto(g.populacao)), dado("Área", `${g.area.toLocaleString("pt-BR")} km²`));
}

function vizinhos(codigo, aoClicar = abrirPais) {
  const g = window.GEO[codigo];
  if (!g.vizinhos.length && !g.outros) return el("p", { classe: "apoio" }, "Não tem fronteira terrestre com outro país.");
  return el("div", { classe: "vizinhos" }, el("span", {}, "Vizinhos"),
    g.vizinhos.map((c) => el("button", { onclick: () => aoClicar(c) }, paisPor(c).pais)),
    (g.outros || []).map((nome) => el("em", {}, nome)));
}

function fontes(codigo) {
  const lista = window.FONTES[codigo] || [];
  return el("p", { classe: "fontes" }, "Fontes: ", lista.flatMap(([nome, url], i) =>
    [i ? ", " : "", el("a", { href: url, target: "_blank", rel: "noopener" }, nome)]),
    `. População: estimativa de ${window.GEO[codigo].ano}.`);
}

function ficha(codigo, abaInicial = 0) {
  const pais = paisPor(codigo);
  const h = window.HISTORIAS[codigo];
  const familias = familiasDe(codigo);
  const itens = h
    ? [["História", el("p", {}, h.contexto)], ["A bandeira", [el("p", {}, h.origem), el("p", { classe: "apoio" }, `Tradição: ${h.familia}`)]], ["Símbolos", el("p", {}, h.simbolos)], ["Mais a fundo", detalhes(codigo)]]
    : [];
  if (codigo === "br") itens.push(["O céu", ceuDoBrasil()]);
  if (familias.length) {
    itens.push(["Família", familias.flatMap((f) =>
      [el("h3", {}, `${f.nome}: ${f.marca.toLowerCase()}`), el("p", {}, f.licao), tira(f.paises)])]);
  }
  return el("article", { classe: "ficha" },
    el("div", { classe: "ficha-visual" }, bandeira(codigo, "grande"), mapaDoPais(codigo)),
    el("div", { classe: "ficha-texto" },
      el("h2", {}, pais.pais),
      dadosDoPais(codigo),
      h && el("p", { classe: "sabia" }, el("strong", {}, "Você sabia? "), h.curiosidade),
      !h && el("p", { classe: "sabia" }, "A história desta bandeira ainda não foi escrita. Só entram textos conferidos em fontes."),
      itens.length ? abas(itens, abaInicial === "familia" ? itens.length - 1 : abaInicial) : null,
      vizinhos(codigo), h && fontes(codigo)));
}

function fichaFamilia(f) {
  return el("article", { classe: "ficha-familia" },
    el("h2", {}, f.nome), el("p", { classe: "apoio" }, f.marca), tira(f.paises), el("p", {}, f.licao));
}

function abrirJanela(conteudo) {
  const janela = $("janela");
  janela.replaceChildren(
    el("button", { classe: "fechar", "aria-label": "Fechar", onclick: () => janela.close() }, svg(ICONES.errado)), conteudo);
  if (!janela.open) janela.showModal();
  janela.scrollTop = 0;
}
const abrirPais = (codigo) => abrirJanela(ficha(codigo));

// Pergunta com o visual do jogo, no lugar do aviso do navegador. Devolve true ou false.
function perguntar({ titulo, texto, sim, nao }) {
  const caixa = $("pergunta-sair");
  return new Promise((resolver) => {
    const responder = (valor) => { caixa.onclose = null; caixa.close(); resolver(valor); };
    caixa.replaceChildren(
      el("h2", { id: "sair-titulo" }, titulo), el("p", {}, texto),
      el("div", { classe: "pergunta-botoes" },
        el("button", { classe: "botao", id: "ficar", onclick: () => responder(false) }, nao),
        el("button", { classe: "botao claro", id: "sair", onclick: () => responder(true) }, sim)));
    caixa.onclose = () => resolver(false); // Esc mantém a partida
    caixa.onclick = (e) => { if (e.target === caixa) responder(false); };
    caixa.showModal();
  });
}
// Clicar fora da janela fecha.
$("janela").onclick = (e) => { if (e.target === $("janela")) $("janela").close(); };
