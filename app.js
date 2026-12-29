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
  completar: { nome: "Completar", desc: "Digite só as letras que faltam", peso: 1.5 },
  distorcida: { nome: "Distorcida", desc: "Espelhada, sem cor ou desfocada", peso: 2 },
  vexilologia: { nome: "Vexilologia", desc: "Famílias, termos e história", peso: 1.5 }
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
  for (const tela of ["inicio", "jogo", "fim", "leitura"]) $(tela).hidden = tela !== nome;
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
  if (modo === "vexilologia") {
    const teoria = window.PERGUNTAS.map((q) => ({ dificuldade: 2, teoria: q }));
    fila = embaralhar([...fila, ...teoria]);
  }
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
  $("lacunas").replaceChildren();
  $("texto").className = "";
  $("bandeira").hidden = Boolean(atual.teoria);
  if (atual.teoria) return perguntaTeorica();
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
  $("texto").oninput = $("texto").onfocus = $("texto").onclick = $("texto").onkeyup = null;
  $("pergunta").textContent = modo === "vexilologia" ? "De que família é esta bandeira?" : "";
  $("texto").placeholder = "Nome do país";
  $("texto").maxLength = 60;
  if (modo === "completar") montarLacunas();

  let botoes = [];
  if (modo === "opcoes" || modo === "distorcida") {
    botoes = alternativas(atual, modo === "distorcida").map((pais) =>
      botao(pais.pais, () => responder(pais.codigo === atual.codigo, pais)));
  } else if (modo === "vexilologia") {
    const certa = familiaDe(atual.codigo);
    // Uma bandeira pode ter duas famílias: nenhuma delas entra como alternativa errada.
    const erradas = embaralhar(window.FAMILIAS.filter((f) => !f.paises.includes(atual.codigo))).slice(0, 3);
    botoes = embaralhar([certa, ...erradas]).map((f) =>
      botao(f.nome, () => responder(f === certa, null)));
  }
  $("opcoes").replaceChildren(...botoes);
  if (digita) $("texto").focus();
}

function perguntaTeorica() {
  const [pergunta, certa, erradas, explicacao] = atual.teoria;
  $("pergunta").textContent = pergunta;
  $("resposta").hidden = true;
  $("opcoes").replaceChildren(
    ...embaralhar([certa, ...erradas]).map((op) =>
      botao(op, () => {
        const acertou = op === certa;
        pontuar(acertou);
        mostrarResultado(acertou, acertou ? certa : `A resposta era: ${certa}`);
        $("comparacao").replaceChildren();
        $("mapa").style.display = "none";
        $("licao").replaceChildren(...bloco("Explicação", explicacao));
      }))
  );
}

// Completar: caixas que se enchem enquanto a pessoa digita só o que falta.
function montarLacunas() {
  const letras = [...atual.pais];
  let posicao = 0;
  const escondidas = [];
  letras.forEach((c, i) => {
    if (c === " " || c === "-") { posicao = 0; return; }
    if (posicao % 3 !== 0) escondidas.push(i);
    posicao++;
  });
  const campo = $("texto");
  campo.className = "invisivel";
  campo.maxLength = escondidas.length;
  campo.placeholder = "";
  const desenhar = () => {
    const digitado = [...campo.value.replace(/[^\p{L}]/gu, "")];
    campo.value = digitado.join("");
    // O campo é invisível: o cursor fica sempre no fim.
    campo.setSelectionRange(campo.value.length, campo.value.length);
    const palavras = [document.createElement("span")];
    letras.forEach((c, i) => {
      if (c === " ") return palavras.push(document.createElement("span"));
      const caixa = document.createElement("b");
      const vaga = escondidas.indexOf(i);
      caixa.textContent = vaga < 0 ? c : digitado[vaga] || "";
      if (vaga >= 0) caixa.className = vaga === digitado.length ? "vaga ativa" : "vaga";
      palavras.at(-1).append(caixa);
    });
    $("lacunas").replaceChildren(...palavras);
  };
  campo.oninput = desenhar;
  campo.onfocus = campo.onclick = campo.onkeyup = () => campo.setSelectionRange(campo.value.length, campo.value.length);
  $("lacunas").onclick = () => campo.focus();
  desenhar();
}

function textoCompletado() {
  const digitado = [...$("texto").value];
  return [...$("lacunas").children]
    .map((palavra) => [...palavra.children]
      .map((c) => (c.classList.contains("vaga") ? digitado.shift() || "_" : c.textContent)).join(""))
    .join(" ");
}

function responderTexto(evento) {
  evento.preventDefault();
  if (!$("texto").value.trim()) return;
  const dado = normalizar(modo === "completar" ? textoCompletado() : $("texto").value);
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
  const blocos = h
    ? [["Contexto histórico", h.contexto], ["Origem da bandeira", h.origem], ["Símbolos", h.simbolos],
       ["Tradição", h.familia]]
    : [["Em breve", `A história de ${pais.pais} ainda não foi escrita.`]];
  for (const f of window.FAMILIAS.filter((f) => f.paises.includes(pais.codigo))) {
    blocos.push([`Vexilologia: ${f.nome}`, `${f.marca}. ${f.licao}`]);
  }
  const partes = blocos.filter(([, corpo]) => corpo).flatMap(([t, c]) => bloco(t, c));
  return h ? [caixaCuriosidade(h.curiosidade), ...partes] : partes;
}

function caixaCuriosidade(texto) {
  const caixa = document.createElement("aside");
  caixa.append(...bloco("Você sabia?", texto));
  return caixa;
}

function pontuar(acertou) {
  if (!acertou) return;
  acertos++;
  pontos += Math.round(atual.dificuldade * 10 * MODOS[modo].peso);
  salvarRecorde();
}

// Faixa verde ou vermelha, título e botões do cartão.
function mostrarResultado(acertou, titulo) {
  mostrarPlacar();
  mostrarTela("fim");
  $("resultado").className = acertou ? "certo" : "errado";
  $("resultado").textContent = acertou
    ? "✓ ACERTOU"
    : `✗ ERROU: fim da partida com ${acertos} seguidas e ${pontos} pontos`;
  $("titulo-fim").textContent = titulo;
  $("continuar").textContent = acertou ? "Próxima" : "Nova partida";
  $("continuar").onclick = acertou ? proxima : iniciar;
  window.scrollTo(0, 0);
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
  pontuar(acertou);
  mostrarResultado(acertou, atual.pais);
  const figuras = [figura(atual, "Bandeira")];
  if (!acertou && escolhido && escolhido.codigo !== atual.codigo) {
    figuras.push(figura(escolhido, "Você marcou"));
  }
  $("comparacao").replaceChildren(...figuras);
  $("mapa").style.display = "block";
  mostrarMapa(atual.codigo);
  $("licao").replaceChildren(...licao(atual));
}

function titulo(nivel, texto) {
  const h = document.createElement(nivel);
  h.textContent = texto;
  return h;
}

function miniatura(codigo) {
  const pais = window.PAISES.find((p) => p.codigo === codigo);
  const img = document.createElement("img");
  img.src = urlBandeira(codigo);
  img.alt = img.title = pais.pais;
  img.className = "mini";
  return img;
}

function abrirAulas() {
  const partes = window.AULAS.flatMap((aula) => {
    const corpo = aula.itens
      ? aula.itens.flatMap(([t, c]) => bloco(t, c))
      : window.FAMILIAS.flatMap((f) => {
          const fila = document.createElement("div");
          fila.append(...f.paises.map(miniatura));
          return [...bloco(`${f.nome}: ${f.marca}`, f.licao), fila];
        });
    return [titulo("h2", aula.titulo), ...corpo];
  });
  $("conteudo").replaceChildren(...partes);
  mostrarTela("leitura");
}

function abrirCuriosidades() {
  const cartoes = window.PAISES.filter((p) => window.HISTORIAS[p.codigo]).map((p) => {
    const caixa = document.createElement("aside");
    caixa.append(miniatura(p.codigo), ...bloco(p.pais, window.HISTORIAS[p.codigo].curiosidade));
    return caixa;
  });
  $("conteudo").replaceChildren(titulo("h2", `Curiosidades (${cartoes.length})`), ...cartoes);
  mostrarTela("leitura");
}

function fimDasBandeiras() {
  mostrarTela("fim");
  $("resultado").className = "";
  $("resultado").textContent = "";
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
$("abrir-aulas").onclick = abrirAulas;
$("abrir-curiosidades").onclick = abrirCuriosidades;
$("voltar").onclick = () => mostrarTela("inicio");
$("menu").onclick = () => { acertos = 0; pontos = 0; mostrarPlacar(); mostrarTela("inicio"); };
mostrarPlacar();
