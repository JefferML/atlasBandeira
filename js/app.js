// Navegação, cabeçalho e tela inicial.
const PAGINAS = { inicio: "Início", explorar: "Explorar", guia: "Guia", curiosidades: "Curiosidades" };
const AO_ABRIR = { inicio: desenharInicio, explorar: Explorar.abrir, guia: () => Guia.abrir(), curiosidades: Curiosidades.abrir };

function mostrarTela(nome) {
  document.querySelectorAll(".tela").forEach((t) => { t.hidden = t.id !== nome; });
  document.querySelectorAll("#nav-paginas button").forEach((b) => b.setAttribute("aria-current", b.dataset.tela === nome ? "page" : "false"));
  document.querySelectorAll("#nav-modos button").forEach((b) =>
    b.setAttribute("aria-current", nome === "jogo" && b.dataset.modo === partida.modo ? "page" : "false"));
  window.scrollTo(0, 0);
}

// Pergunta antes de largar uma sequência em andamento.
const podeSair = () => !(partida.ativa && partida.acertos > 0 && !$("jogo").hidden) ||
  confirm(`Sair agora encerra a sua sequência de ${partida.acertos}. O recorde já está salvo.`);

function irPara(nome) {
  if (!podeSair()) return;
  partida.ativa = false;
  AO_ABRIR[nome]();
  mostrarTela(nome);
}
const jogar = (modo) => { if (podeSair()) iniciar(modo); };

function desenharInicio() {
  const acertados = Progresso.acertados();
  const pendentes = Progresso.pendentes().length;
  const contornos = acertados.map((c) => window.MAPA.paises[c]?.d || "").join("");
  const mapa = svg(`<svg viewBox="40 25 1390 565" role="img" class="mapa" preserveAspectRatio="xMidYMid slice"
    aria-label="Mapa-múndi com os países que você já acertou"><use href="#terra" class="terra"/><path class="conquistado" d="${contornos}"/></svg>`, "mapa-mundi");
  const texto = acertados.length
    ? `Você já acertou ${acertados.length} de ${window.PAISES.length}. Cada país que você acerta ganha cor no mapa.`
    : "O mapa começa em branco. Cada bandeira que você acerta pinta um país.";
  $("inicio").replaceChildren(
    el("div", { classe: "capa" }, mapa,
      el("div", { classe: "capa-texto" }, el("h1", {}, "Pinte o mundo, bandeira por bandeira"), el("p", {}, texto),
        el("div", { classe: "capa-botoes" },
          el("button", { classe: "botao", id: "comecar", onclick: () => jogar("opcoes") }, "Jogar o Clássico"),
          el("button", { classe: "botao claro", onclick: () => irPara("explorar") }, "Explorar em cards")))),
    el("h2", { classe: "divisa" }, "Modos de jogo"),
    el("div", { classe: "modos", id: "modos" }, Object.entries(MODOS).map(([id, m]) => {
      const r = Progresso.recorde(id);
      const estado = id === "revisao"
        ? (pendentes ? `${pendentes} ${pendentes === 1 ? "bandeira" : "bandeiras"} para revisar` : "Nada para revisar")
        : r.pontos ? `Recorde: ${r.pontos} pontos, ${r.acertos} ${r.acertos === 1 ? "seguida" : "seguidas"}` : "Sem recorde ainda";
      return el("button", { classe: `modo modo-${id}`, onclick: () => jogar(id) }, svg(ICONES[id], "modo-icone"),
        el("span", { classe: "modo-texto" }, el("strong", {}, m.nome), el("span", {}, m.desc), el("em", {}, estado)));
    })));
}

$("nav-paginas").append(...Object.entries(PAGINAS).map(([id, nome]) =>
  el("button", { onclick: () => irPara(id) }, nome)));
[...$("nav-paginas").children].forEach((b, i) => { b.dataset.tela = Object.keys(PAGINAS)[i]; });
$("nav-modos").append(...Object.entries(MODOS).map(([id, m]) => {
  const b = el("button", { onclick: () => jogar(id) }, svg(ICONES[id]), m.nome);
  b.dataset.modo = id;
  return b;
}));
document.querySelector(".marca").onclick = () => irPara("inicio");
irPara("inicio");
