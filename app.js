// Bandeiras que costumam ser confundidas: viram as alternativas erradas primeiro.
const PARECIDAS = [
  ["ro", "td", "md", "ad"], ["id", "mc", "pl"], ["ie", "ci", "it", "mx"],
  ["nl", "lu", "ru", "fr"], ["co", "ec", "ve"], ["gh", "et", "sn", "ml", "gn", "cm"],
  ["ru", "sk", "si", "rs"], ["dk", "no", "se", "fi", "is"], ["au", "nz", "fj", "tv"],
  ["jp", "bd", "pw"], ["sv", "ni", "hn", "gt", "ar"], ["jo", "ps", "sd", "kw", "ae"],
  ["eg", "iq", "sy", "ye"], ["at", "lv", "pe", "lb"], ["hu", "bg", "ir", "tj"]
];
const CHAVE_RECORDE = "atlas-recorde";
const $ = (id) => document.getElementById(id);
const urlBandeira = (codigo) => `https://flagcdn.com/w640/${codigo}.png`;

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
    return JSON.parse(localStorage.getItem(CHAVE_RECORDE)) || { pontos: 0, acertos: 0 };
  } catch {
    return { pontos: 0, acertos: 0 };
  }
}

function salvarRecorde() {
  if (pontos <= lerRecorde().pontos) return;
  try {
    localStorage.setItem(CHAVE_RECORDE, JSON.stringify({ pontos, acertos }));
  } catch {
    // sem armazenamento: o jogo segue sem guardar o recorde
  }
}

function mostrarPlacar() {
  const r = lerRecorde();
  $("placar").textContent =
    `Acertos: ${acertos} | Pontos: ${pontos} | Recorde: ${r.pontos} pts (${r.acertos} seguidas)`;
}

function mostrarTela(nome) {
  for (const tela of ["inicio", "jogo", "fim"]) $(tela).hidden = tela !== nome;
}

// 3 alternativas erradas: parecidas, depois mesmo continente.
function alternativas(certo) {
  const parecidos = new Set(PARECIDAS.filter((g) => g.includes(certo.codigo)).flat());
  parecidos.delete(certo.codigo);
  const outros = window.PAISES.filter((p) => p.codigo !== certo.codigo);
  const primeiro = embaralhar(outros.filter((p) => parecidos.has(p.codigo)));
  const depois = embaralhar(
    outros.filter((p) => !parecidos.has(p.codigo) && p.continente === certo.continente)
  );
  return embaralhar([certo, ...primeiro.concat(depois).slice(0, 3)]);
}

function iniciar() {
  // Começa pelas mais fáceis e vai subindo.
  fila = [1, 2, 3].flatMap((n) => embaralhar(window.PAISES.filter((p) => p.dificuldade === n)));
  acertos = 0;
  pontos = 0;
  mostrarTela("jogo");
  proxima();
}

function proxima() {
  mostrarPlacar();
  atual = fila.shift();
  if (!atual) return encerrar(null);
  $("bandeira").src = urlBandeira(atual.codigo);
  $("opcoes").replaceChildren(
    ...alternativas(atual).map((pais) => {
      const botao = document.createElement("button");
      botao.textContent = pais.pais;
      botao.onclick = () => responder(pais);
      return botao;
    })
  );
}

function responder(escolhido) {
  if (escolhido.codigo !== atual.codigo) return encerrar(escolhido);
  acertos++;
  pontos += atual.dificuldade * 10;
  salvarRecorde();
  proxima();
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

function licao(pais) {
  const h = window.HISTORIAS[pais.codigo];
  const blocos = h
    ? [["Família", h.familia], ["Origem", h.origem], ["Símbolos", h.simbolos], ["Curiosidade", h.curiosidade]]
    : [["Em breve", `A história da bandeira de ${pais.pais} ainda não foi escrita.`]];
  return blocos.flatMap(([titulo, corpo]) => {
    const h3 = document.createElement("h3");
    h3.textContent = titulo;
    const p = document.createElement("p");
    p.textContent = corpo;
    return [h3, p];
  });
}

function encerrar(escolhido) {
  mostrarPlacar();
  mostrarTela("fim");
  if (!escolhido) {
    $("titulo-fim").textContent = "Você percorreu as 196 bandeiras.";
    $("comparacao").replaceChildren();
    $("licao").replaceChildren();
    return;
  }
  $("titulo-fim").textContent = `Fim da partida: ${acertos} seguidas, ${pontos} pontos`;
  $("comparacao").replaceChildren(figura(atual, "Era"), figura(escolhido, "Você marcou"));
  $("licao").replaceChildren(...licao(atual));
}

$("comecar").onclick = iniciar;
$("denovo").onclick = iniciar;
mostrarPlacar();
