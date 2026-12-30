// Navegação, barra lateral e tela inicial.
const PAGINAS = {
  inicio: ["Mapa", "M9 4L3 6v14l6-2 6 2 6-2V4l-6 2zM9 4v14M15 6v14"],
  explorar: ["Explorar", "M4 6h11v14H4zM8 3h12v14"],
  guia: ["Guia", "M5 21V4M5 5c5-3 8 3 14 0v9c-6 3-9-3-14 0"],
  curiosidades: ["Curiosidades", "M9 18h6M10 21h4M8 15a6 6 0 1 1 8 0z"]
};
const AO_ABRIR = { inicio: desenharInicio, explorar: Explorar.abrir, guia: () => Guia.abrir(), curiosidades: Curiosidades.abrir };
const CONTINENTES = ["Américas", "Europa", "África", "Ásia", "Oceania"];

function mostrarTela(nome) {
  document.querySelectorAll(".tela").forEach((t) => { t.hidden = t.id !== nome; });
  document.querySelectorAll("#nav-paginas button").forEach((b) => b.setAttribute("aria-current", b.dataset.tela === nome ? "page" : "false"));
  atualizarLateral();
  window.scrollTo(0, 0);
}

// Trocar de página não encerra a partida: dá para consultar algo e voltar.
function irPara(nome) {
  AO_ABRIR[nome]();
  mostrarTela(nome);
}

async function jogar(modo) {
  if (partida.ativa && partida.modo === modo) return mostrarTela("jogo");
  // Só vale perguntar quando há algo a perder.
  if (partida.ativa && partida.modo !== "revisao" && partida.acertos >= 3) {
    const sair = await perguntar({
      titulo: `Você está com ${partida.acertos} seguidas`,
      texto: `Começar o modo ${MODOS[modo].nome} encerra a partida no ${MODOS[partida.modo].nome}. O recorde já está salvo.`,
      nao: "Continuar partida", sim: "Trocar de modo"
    });
    if (!sair) return mostrarTela("jogo");
  }
  iniciar(modo);
}

function atualizarLateral() {
  const noJogo = !$("jogo").hidden;
  const pendentes = Progresso.pendentes().length;
  document.querySelectorAll("#nav-modos button").forEach((b) => {
    const id = b.dataset.modo, r = Progresso.recorde(id);
    b.setAttribute("aria-current", noJogo && id === partida.modo ? "page" : "false");
    b.querySelector("small").textContent = id === "revisao"
      ? (pendentes ? `${pendentes} para revisar` : "Nada para revisar")
      : r.pontos ? `Recorde: ${r.pontos}` : MODOS[id].desc;
  });
  const voltar = $("voltar-partida");
  voltar.hidden = noJogo || !partida.ativa || !partida.acertos;
  voltar.textContent = `Voltar à partida (${partida.acertos} ${partida.acertos === 1 ? "seguida" : "seguidas"})`;

  const certos = new Set(Progresso.acertados());
  $("continentes").replaceChildren(el("h2", {}, "Seu progresso"), ...CONTINENTES.map((nome) => {
    const paises = window.PAISES.filter((p) => p.continente === nome);
    const feitos = paises.filter((p) => certos.has(p.codigo)).length;
    return el("button", { classe: "continente", onclick: () => { irPara("inicio"); Mapa.focar(nome); } },
      el("span", {}, nome), el("span", { classe: "conta" }, `${feitos} de ${paises.length}`),
      el("span", { classe: "trilho" }, el("i", { style: `width:${(feitos / paises.length) * 100}%` })));
  }));
}

// A mesma bandeira o dia inteiro, sorteada entre as que têm história.
function bandeiraDoDia() {
  const hoje = new Date(), codigos = Object.keys(window.HISTORIAS).sort();
  const dia = Math.floor(Date.UTC(hoje.getFullYear(), hoje.getMonth(), hoje.getDate()) / 864e5);
  return codigos[(dia * 37) % codigos.length];
}

function desenharInicio() {
  const total = window.PAISES.length, feitos = Progresso.acertados().length, codigo = bandeiraDoDia();
  $("inicio").replaceChildren(
    el("div", { classe: "abertura" },
      el("div", {}, el("h1", {}, "Pinte o mundo, bandeira por bandeira"),
        el("p", { classe: "apoio" }, feitos ? `Você já acertou ${feitos} de ${total}. Cada acerto pinta um país.` : "Cada bandeira que você acerta pinta um país no mapa.")),
      el("button", { classe: "botao", id: "comecar", onclick: () => jogar("opcoes") }, "Jogar o Clássico")),
    Mapa.elemento(),
    el("article", { classe: "do-dia" }, bandeira(codigo),
      el("div", {}, el("p", { classe: "apoio" }, "Bandeira do dia"), el("h2", {}, paisPor(codigo).pais),
        el("p", {}, window.HISTORIAS[codigo].curiosidade)),
      el("button", { classe: "botao claro", onclick: () => abrirPais(codigo) }, "Ler a história")));
}

$("nav-paginas").append(...Object.entries(PAGINAS).map(([id, [nome, desenho]]) => {
  const b = el("button", { onclick: () => irPara(id) }, svg(traco(desenho)), nome);
  b.dataset.tela = id;
  return b;
}));
$("nav-modos").append(...Object.entries(MODOS).map(([id, m]) => {
  const b = el("button", { onclick: () => jogar(id) }, svg(ICONES[id], "modo-icone"), el("span", {}, m.nome, el("small", {})));
  b.dataset.modo = id;
  return b;
}));
$("voltar-partida").onclick = () => mostrarTela("jogo");
document.querySelector(".marca").onclick = () => irPara("inicio");
irPara("inicio");
