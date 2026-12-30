// Funções pequenas usadas por todas as telas.
const $ = (id) => document.getElementById(id);
// A da Síria mudou em 2025 e é desenhada aqui, para nunca aparecer a antiga.
const PROPRIAS = { sy: "imagens/sy.svg" };
const urlBandeira = (codigo) => PROPRIAS[codigo] || `https://flagcdn.com/w640/${codigo}.png`;
const paisPor = (codigo) => window.PAISES.find((p) => p.codigo === codigo);
const familiasDe = (codigo) => window.FAMILIAS.filter((f) => f.paises.includes(codigo));
const sortear = (lista) => lista[Math.floor(Math.random() * lista.length)];

// Compara textos sem acento, maiúscula ou pontuação.
const normalizar = (t) =>
  t.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z]+/g, " ").trim();

function embaralhar(lista) {
  const copia = [...lista];
  for (let i = copia.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copia[i], copia[j]] = [copia[j], copia[i]];
  }
  return copia;
}

// Cria um elemento: el("p", { classe: "nota", onclick: f }, "texto", outroElemento)
function el(tag, props = {}, ...filhos) {
  const no = document.createElement(tag);
  for (const [chave, valor] of Object.entries(props)) {
    if (chave === "classe") no.className = valor;
    else if (chave in no) no[chave] = valor;
    else no.setAttribute(chave, valor);
  }
  no.append(...filhos.flat().filter((f) => f !== null && f !== undefined && f !== false));
  return no;
}

// Só recebe SVG escrito neste projeto, nunca texto digitado por alguém.
function svg(marcacao, classe = "") {
  const caixa = document.createElement("span");
  caixa.className = classe;
  caixa.innerHTML = marcacao;
  return caixa;
}

function bandeira(codigo, classe = "", alt = null) {
  return el("img", { src: urlBandeira(codigo), alt: alt ?? `Bandeira: ${paisPor(codigo).pais}`, classe: `bandeira ${classe}` });
}

// Reinicia uma animação CSS.
function animar(no, classe) {
  no.classList.remove(classe);
  void no.offsetWidth;
  no.classList.add(classe);
}

function numeroCurto(n) {
  const f = (v, casas) => v.toLocaleString("pt-BR", { maximumFractionDigits: casas });
  if (n >= 1e9) return `${f(n / 1e9, 2)} bilhão`.replace(/^([2-9].*)bilhão/, "$1bilhões");
  if (n >= 1e6) return `${f(n / 1e6, n < 1e7 ? 1 : 0)} ${n < 2e6 ? "milhão" : "milhões"}`;
  if (n >= 1e4) return `${f(n / 1e3, 0)} mil`;
  return f(n, 0);
}
