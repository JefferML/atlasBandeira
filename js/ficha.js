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

// A bandeira aparece limpa. Cada faixa, estrela ou brasão é uma área de toque:
// a escolhida fica acesa e o resto clareia. A lista embaixo faz o mesmo.
function anatomia(codigo) {
  const partes = window.PARTES[codigo], recortes = window.RECORTES[codigo];
  let atual = -1;
  const area = (d) => { // as menores ficam por cima, para dar para tocar nelas
    const n = d.match(/\d+/g).map(Number), xs = n.filter((_, i) => i % 2 === 0), ys = n.filter((_, i) => i % 2);
    return (Math.max(...xs) - Math.min(...xs)) * (Math.max(...ys) - Math.min(...ys));
  };
  const zonas = recortes.map(([, d], i) => [i, area(d)]).sort((a, b) => b[1] - a[1])
    .map(([i]) => `<path class="zona" data-i="${i}" fill-rule="evenodd" d="${recortes[i][1]}"/>`).join("");
  const camada = svg(`<svg viewBox="0 0 1000 1000" preserveAspectRatio="none" aria-hidden="true">
    <path class="veu" fill-rule="evenodd"/><path class="contorno"/>${zonas}</svg>`, "anatomia-camada");
  const [veu, contorno] = camada.querySelectorAll(".veu, .contorno");

  const texto = el("div", { classe: "parte-texto", "aria-live": "polite" });
  const botao = (i, cor, nome) => el("button", { classe: "nome-parte", onclick: () => escolher(i), onpointerenter: (e) => e.pointerType === "mouse" && acender(i), onpointerleave: () => acender(atual) },
    cor !== null && el("i", { classe: cor ? "" : "figura", style: cor ? `background:${cor}` : "" }), nome);
  const nomes = [botao(-1, null, "Bandeira inteira"), ...partes.map(([nome], i) => botao(i, recortes[i][0], nome))];

  function acender(i) {
    camada.classList.toggle("acesa", i >= 0);
    if (i < 0) return;
    veu.setAttribute("d", `M-6 -6H1006V1006H-6Z${recortes[i][1]}`);
    contorno.setAttribute("d", recortes[i][1]);
  }
  function escolher(i) {
    atual = i;
    acender(i);
    nomes.forEach((b, j) => b.setAttribute("aria-pressed", String(j === i + 1)));
    texto.replaceChildren(...(i < 0
      ? [el("p", {}, window.HISTORIAS[codigo].simbolos), el("p", { classe: "apoio" }, "Toque em uma parte da bandeira para saber mais.")]
      : [el("h3", {}, partes[i][0]), el("p", {}, partes[i][1])]));
  }
  camada.onclick = (e) => {
    const i = Number(e.target.dataset?.i ?? -1);
    escolher(i === atual ? -1 : i);
  };
  escolher(-1);
  const pano = el("div", { classe: "anatomia-pano", style: `--proporcao:${window.PROPORCAO[codigo]}` }, bandeira(codigo, "grande"), camada);
  return el("div", { classe: "anatomia" }, el("div", { classe: "anatomia-palco" }, pano), el("div", { classe: "nomes-partes" }, nomes), texto);
}

// Títulos à vista e um texto por vez, com botão para seguir ao próximo.
function leitor(itens) {
  let atual = 0;
  const texto = el("div", { classe: "leitor-texto", "aria-live": "polite" });
  const conta = el("span", { classe: "apoio" });
  const botoes = itens.map(([titulo], i) => el("button", { classe: "assunto", onclick: () => abrir(i) }, titulo));
  function abrir(i) {
    atual = (i + itens.length) % itens.length;
    botoes.forEach((b, j) => b.setAttribute("aria-pressed", String(j === atual)));
    texto.replaceChildren(el("h3", {}, itens[atual][0]), el("p", {}, itens[atual][1]));
    conta.textContent = `${atual + 1} de ${itens.length}`;
  }
  abrir(0);
  return el("div", { classe: "leitor" }, texto,
    el("div", { classe: "leitor-passos" }, conta, el("button", { classe: "botao claro pequeno", onclick: () => abrir(atual + 1) }, "Próxima curiosidade")),
    el("div", { classe: "assuntos" }, botoes));
}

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
  return el("div", {}, el("p", {}, "Páginas usadas para conferir os textos deste país:"),
    el("ul", { classe: "fontes" }, window.FONTES[codigo].map(([nome, url]) =>
      el("li", {}, el("a", { href: url, target: "_blank", rel: "noopener" }, nome)))),
    el("p", { classe: "apoio" }, `A população é uma estimativa de ${window.GEO[codigo].ano}.`));
}

// A ficha cabe na tela: bandeira por partes de um lado e um assunto por vez do outro.
function ficha(codigo, abaInicial = 0) {
  const h = window.HISTORIAS[codigo], familias = familiasDe(codigo);
  const itens = [
    ["História", [el("h3", {}, "O país"), el("p", {}, h.contexto), el("h3", {}, "A bandeira"), el("p", {}, h.origem)]],
    ["Curiosidades", leitor([["Você sabia?", h.curiosidade], ...h.detalhes])],
    codigo === "br" && ["O céu", ceuDoBrasil()],
    ["No mapa", [mapaDoPais(codigo), vizinhos(codigo)]],
    familias.length && ["Família", familias.flatMap((f) =>
      [el("h3", {}, `${f.nome}: ${f.marca[0].toLowerCase()}${f.marca.slice(1)}`), el("p", {}, f.licao), tira(f.paises)])],
    ["Fontes", fontes(codigo)]
  ].filter(Boolean);
  const inicial = abaInicial === "familia" ? itens.findIndex(([nome]) => nome === "Família") : abaInicial;
  return el("article", { classe: "ficha" },
    el("header", { classe: "ficha-topo" }, el("h2", {}, paisPor(codigo).pais), dadosDoPais(codigo)),
    anatomia(codigo), abas(itens, Math.max(inicial, 0)));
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
