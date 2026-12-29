// Bandeiras que costumam ser confundidas: viram as alternativas erradas primeiro.
const PARECIDAS = [
  ["ro", "td", "md", "ad"], ["id", "mc", "pl"], ["ie", "ci", "it", "mx"],
  ["nl", "lu", "ru", "fr"], ["co", "ec", "ve"], ["gh", "et", "sn", "ml", "gn", "cm"],
  ["ru", "sk", "si", "rs"], ["dk", "no", "se", "fi", "is"], ["au", "nz", "fj", "tv"],
  ["jp", "bd", "pw"], ["sv", "ni", "hn", "gt", "ar"], ["jo", "ps", "sd", "kw", "ae"],
  ["eg", "iq", "sy", "ye"], ["at", "lv", "pe", "lb"], ["hu", "bg", "ir", "tj"]
];
// Cada modo tem multiplicador de pontos e recorde próprio.
const MODOS = {
  opcoes: { nome: "Clássico", desc: "4 alternativas", peso: 1 },
  digitar: { nome: "Digitar", desc: "Escreva o nome do país", peso: 2 },
  completar: { nome: "Completar", desc: "Preencha o nome com letras escondidas", peso: 1.5 },
  distorcida: { nome: "Distorcida", desc: "Espelhada, sem cor ou desfocada", peso: 2 },
  vexilologia: { nome: "Vexilologia", desc: "De que família é a bandeira?", peso: 1.5 }
};
// Outros nomes aceitos na digitação.
const APELIDOS = {
  us: ["eua", "estados unidos da america"], gb: ["inglaterra", "gra bretanha"], nl: ["holanda"],
  cz: ["republica tcheca", "chequia"], sz: ["suazilandia"], mm: ["birmania"], by: ["bielorrussia"],
  cd: ["rd congo", "congo kinshasa"], cg: ["congo", "congo brazzaville"], cf: ["rca"],
  va: ["santa se"], mu: ["mauricia", "ilhas mauricio"], ae: ["emirados"], tl: ["timor leste"]
};
const $ = (id) => document.getElementById(id);
const urlBandeira = (codigo) => `https://flagcdn.com/w640/${codigo}.png`;
const chaveRecorde = () => (modo === "opcoes" ? "atlas-recorde" : `atlas-recorde-${modo}`);

let modo = "opcoes";
let fila = [];
let atual = null;
let acertos = 0;
let pontos = 0;

function embaralhar(lista) {
  const copia = [...lista];
  for (let i = copia.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copia[i], copia[j]] = [copia[j], copia[i]];
  }
  return copia;
}

// O navegador pode bloquear o localStorage, por isso o try/catch.
function lerRecorde() {
  try {
    return JSON.parse(localStorage.getItem(chaveRecorde())) || { pontos: 0, acertos: 0 };
  } catch {
    return { pontos: 0, acertos: 0 };
  }
}

function salvarRecorde() {
  if (pontos <= lerRecorde().pontos) return;
  try {
    localStorage.setItem(chaveRecorde(), JSON.stringify({ pontos, acertos }));
  } catch {
    // sem armazenamento: o jogo segue sem guardar o recorde
  }
}

function mostrarPlacar() {
  const r = lerRecorde();
  $("placar").textContent =
    `${MODOS[modo].nome} | Acertos: ${acertos} | Pontos: ${pontos} | Recorde: ${r.pontos} pts (${r.acertos} seguidas)`;
}

function mostrarTela(nome) {
  for (const tela of ["inicio", "jogo", "fim"]) $(tela).hidden = tela !== nome;
}

// 3 alternativas erradas: parecidas, depois mesmo continente.
function alternativas(certo, semParecidas = false) {
  const parecidos = new Set(PARECIDAS.filter((g) => g.includes(certo.codigo)).flat());
  parecidos.delete(certo.codigo);
  const outros = window.PAISES.filter((p) => p.codigo !== certo.codigo);
  const primeiro = semParecidas ? [] : embaralhar(outros.filter((p) => parecidos.has(p.codigo)));
  const depois = embaralhar(
    outros.filter((p) => !parecidos.has(p.codigo) && p.continente === certo.continente)
  );
  return embaralhar([certo, ...primeiro.concat(depois).slice(0, 3)]);
}

const familiaDe = (codigo) => window.FAMILIAS.find((f) => f.paises.includes(codigo));
const normalizar = (t) =>
  t.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z]+/g, " ").trim();

function iniciar() {
  const base = window.PAISES.filter((p) => modo !== "vexilologia" || familiaDe(p.codigo));
  // Começa pelas mais fáceis e vai subindo.
  fila = [1, 2, 3].flatMap((n) => embaralhar(base.filter((p) => p.dificuldade === n)));
  acertos = 0;
  pontos = 0;
  proxima();
}

function botao(texto, aoClicar) {
  const b = document.createElement("button");
  b.textContent = texto;
  b.onclick = aoClicar;
  return b;
}

function proxima() {
  mostrarPlacar();
  atual = fila.shift();
  if (!atual) return fimDasBandeiras();
  mostrarTela("jogo");
  const img = $("bandeira");
  img.src = urlBandeira(atual.codigo);
  const efeitos = [["transform", "scaleX(-1)"], ["filter", "grayscale(1)"], ["filter", "blur(5px)"]];
  img.style.transform = img.style.filter = "";
  if (modo === "distorcida") {
    const [prop, valor] = efeitos[Math.floor(Math.random() * efeitos.length)];
    img.style[prop] = valor;
  }
  const digita = modo === "digitar" || modo === "completar";
  $("resposta").hidden = !digita;
  $("texto").value = "";
  // Completar: mostra a 1ª letra de cada palavra e uma a cada três.
  $("pergunta").textContent =
    modo === "completar"
      ? atual.pais.split(" ").map((p) => [...p].map((c, i) => (i % 3 === 0 || c === "-" ? c : "_")).join("")).join("   ")
      : modo === "vexilologia" ? "De que família é esta bandeira?" : "";

  let botoes = [];
  if (modo === "opcoes" || modo === "distorcida") {
    botoes = alternativas(atual, modo === "distorcida").map((pais) =>
      botao(pais.pais, () => responder(pais.codigo === atual.codigo, pais)));
  } else if (modo === "vexilologia") {
    const certa = familiaDe(atual.codigo);
    const erradas = embaralhar(window.FAMILIAS.filter((f) => f !== certa)).slice(0, 3);
    botoes = embaralhar([certa, ...erradas]).map((f) =>
      botao(f.nome, () => responder(f === certa, null)));
  }
  $("opcoes").replaceChildren(...botoes);
  if (digita) $("texto").focus();
}

function responderTexto(evento) {
  evento.preventDefault();
  const dado = normalizar($("texto").value);
  if (!dado) return;
  const nomes = [atual.pais, ...(APELIDOS[atual.codigo] || [])].map(normalizar);
  const marcado = window.PAISES.find((p) => normalizar(p.pais) === dado);
  responder(nomes.includes(dado), marcado || null);
}

function figura(pais, legenda) {
  const fig = document.createElement("figure");
  const img = document.createElement("img");
  img.src = urlBandeira(pais.codigo);
  img.alt = `Bandeira: ${pais.pais}`;
  const texto = document.createElement("figcaption");
  texto.textContent = `${legenda}: ${pais.pais}`;
  fig.append(img, texto);
  return fig;
}

function bloco(titulo, corpo) {
  const h3 = document.createElement("h3");
  h3.textContent = titulo;
  const p = document.createElement("p");
  p.textContent = corpo;
  return [h3, p];
}

function licao(pais) {
  const h = window.HISTORIAS[pais.codigo];
  const familia = familiaDe(pais.codigo);
  const blocos = h
    ? [["Contexto histórico", h.contexto], ["Origem da bandeira", h.origem], ["Símbolos", h.simbolos],
       ["Curiosidade", h.curiosidade], ["Família", h.familia]]
    : [["Em breve", `A história de ${pais.pais} ainda não foi escrita.`]];
  if (familia) blocos.push([`Vexilologia: ${familia.nome}`, familia.licao]);
  return blocos.filter(([, corpo]) => corpo).flatMap(([t, c]) => bloco(t, c));
}

// Aproxima o mapa na região do país e marca com um círculo.
function mostrarMapa(codigo) {
  const m = window.MAPA.paises[codigo];
  $("mapa").setAttribute("viewBox", `${m.x - 120} ${m.y - 75} 240 150`);
  $("mapa-fundo").setAttribute("d", window.MAPA.fundo);
  $("mapa-pais").setAttribute("d", m.d);
  $("mapa-ponto").setAttribute("cx", m.x);
  $("mapa-ponto").setAttribute("cy", m.y);
  $("mapa-ponto").setAttribute("r", 8);
}

function responder(acertou, escolhido) {
  if (acertou) {
    acertos++;
    pontos += Math.round(atual.dificuldade * 10 * MODOS[modo].peso);
    salvarRecorde();
  }
  mostrarPlacar();
  mostrarTela("fim");
  $("titulo-fim").textContent = acertou
    ? atual.pais
    : `Fim da partida: ${acertos} seguidas, ${pontos} pontos. Era ${atual.pais}.`;
  const figuras = [figura(atual, "Bandeira")];
  if (!acertou && escolhido && escolhido.codigo !== atual.codigo) {
    figuras.push(figura(escolhido, "Você marcou"));
  }
  $("comparacao").replaceChildren(...figuras);
  $("mapa").style.display = "block";
  mostrarMapa(atual.codigo);
  $("licao").replaceChildren(...licao(atual));
  $("continuar").textContent = acertou ? "Próxima" : "Nova partida";
  $("continuar").onclick = acertou ? proxima : iniciar;
  window.scrollTo(0, 0);
}

function fimDasBandeiras() {
  mostrarTela("fim");
  $("titulo-fim").textContent = `Você completou o modo ${MODOS[modo].nome}.`;
  $("comparacao").replaceChildren();
  $("licao").replaceChildren();
  $("mapa").style.display = "none";
  $("continuar").textContent = "Nova partida";
  $("continuar").onclick = iniciar;
}

$("modos").replaceChildren(
  ...Object.entries(MODOS).map(([id, m]) => {
    const b = botao(m.nome, () => { modo = id; iniciar(); });
    const desc = document.createElement("small");
    desc.textContent = m.desc;
    b.append(desc);
    return b;
  })
);
$("resposta").onsubmit = responderTexto;
$("menu").onclick = () => { acertos = 0; pontos = 0; mostrarPlacar(); mostrarTela("inicio"); };
mostrarPlacar();
