// Regras do jogo. Cada modo tem um multiplicador de pontos e um recorde próprio.
const MODOS = {
  opcoes: { nome: "Clássico", desc: "Quatro alternativas", peso: 1 },
  digitar: { nome: "Digitar", desc: "Escreva o nome", peso: 2 },
  completar: { nome: "Completar", desc: "Só as letras que faltam", peso: 1.5 },
  distorcida: { nome: "Distorcida", desc: "Bandeira alterada", peso: 2 },
  localizar: { nome: "Onde fica", desc: "Clique no país", peso: 2 },
  apontado: { nome: "Que país é", desc: "Nome e bandeira", peso: 3 },
  vexilologia: { nome: "Vexilologia", desc: "Famílias e termos", peso: 1.5 },
  revisao: { nome: "Revisão", desc: "O que você errou", peso: 0 }
};
// Bandeiras que costumam ser confundidas: viram as alternativas erradas primeiro.
const PARECIDAS = [
  ["ro", "td", "md", "ad"], ["id", "mc", "pl"], ["ie", "ci", "it", "mx"],
  ["nl", "lu", "ru", "fr"], ["co", "ec", "ve"], ["gh", "bo", "et", "gn", "cm"], ["sn", "ml", "gn", "cm"],
  ["ru", "sk", "si", "rs", "hr"], ["dk", "no", "se", "fi", "is"], ["au", "nz", "fj", "tv"],
  ["jp", "bd", "pw"], ["sv", "ni", "hn", "gt", "ar"], ["jo", "ps", "sd", "kw", "ae"],
  ["eg", "iq", "ye"], ["at", "lv", "pe", "lb"], ["hu", "bg", "ir", "tj"], ["qa", "bh"],
  ["cr", "th", "kp"], ["us", "lr", "my"], ["py", "nl", "hr"], ["cu", "cz", "bs"]
];
// Outros nomes aceitos na digitação.
const APELIDOS = {
  us: ["eua", "estados unidos da america"], gb: ["inglaterra", "gra bretanha"], nl: ["holanda"],
  cz: ["republica tcheca", "chequia"], sz: ["suazilandia"], mm: ["birmania"], by: ["bielorrussia"],
  cd: ["rd congo", "congo kinshasa"], cg: ["congo", "congo brazzaville"], cf: ["rca"],
  va: ["santa se"], mu: ["mauricia", "ilhas mauricio"], ae: ["emirados"], tt: ["trindade e tobago"],
  bw: ["botswana"], zw: ["zimbabwe"], dj: ["djibouti"], mw: ["malaui"], sg: ["cingapura"], ir: ["irao"]
};
const EFEITOS = [
  ["Espelhada", "transform", "scaleX(-1)"], ["Sem cor", "filter", "grayscale(1)"],
  ["Desfocada", "filter", "blur(9px)"], ["Cores trocadas", "filter", "hue-rotate(150deg)"]
];
const PAUSA = 850; // tempo para ver o verde ou o vermelho antes da ficha

const partida = { modo: "opcoes", fila: [], atual: null, acertos: 0, pontos: 0, travada: false, ativa: false };

function iniciar(modo) {
  const pendentes = Progresso.pendentes();
  let fila;
  if (modo === "revisao") {
    fila = embaralhar(pendentes.map(paisPor).filter(Boolean));
  } else {
    const paises = window.PAISES.filter((p) => modo !== "vexilologia" || familiasDe(p.codigo).length);
    // Começa pelas mais fáceis e vai subindo.
    fila = [1, 2, 3].flatMap((n) => embaralhar(paises.filter((p) => p.dificuldade === n)));
    if (modo === "vexilologia") {
      fila = embaralhar([...fila, ...window.PERGUNTAS.map((q) => ({ dificuldade: 2, teoria: q }))]);
    }
  }
  Object.assign(partida, { modo, fila, atual: null, acertos: 0, pontos: 0, travada: false, ativa: true });
  mostrarTela("jogo");
  proxima();
}

function placar() {
  const r = Progresso.recorde(partida.modo);
  const dado = (nome, valor) => el("div", {}, el("dt", {}, nome), el("dd", {}, String(valor)));
  return el("dl", { classe: "placar", id: "placar" }, partida.modo === "revisao"
    ? [dado("Acertos", partida.acertos), dado("Restam", partida.fila.length + (partida.travada ? 0 : 1))]
    : [dado("Seguidas", partida.acertos), dado("Pontos", partida.pontos), dado("Recorde", r.pontos)]);
}

// 3 alternativas erradas: parecidas primeiro, depois do mesmo continente.
function alternativas(certo, semParecidas) {
  const parecidas = new Set(semParecidas ? [] : PARECIDAS.filter((g) => g.includes(certo.codigo)).flat());
  const outros = embaralhar(window.PAISES.filter((p) => p !== certo));
  return embaralhar([certo, ...[
    ...outros.filter((p) => parecidas.has(p.codigo)),
    ...outros.filter((p) => !parecidas.has(p.codigo) && p.continente === certo.continente)
  ].slice(0, 3)]);
}

function proxima() {
  partida.travada = false;
  partida.atual = partida.fila.shift();
  if (!partida.atual) return fimDaFila();
  const { atual, modo } = partida;
  if (modo === "localizar" || modo === "apontado") return perguntaNoMapa();
  const nomeModo = el("h1", { classe: "titulo-modo" }, MODOS[modo].nome);
  const palco = el("div", { classe: "palco" });
  let pergunta = "De que país é esta bandeira?";
  let resposta;

  if (atual.teoria) {
    const [enunciado, certa, erradas] = atual.teoria;
    pergunta = enunciado;
    resposta = botoesDeOpcao(embaralhar([certa, ...erradas]).map((t) => ({ texto: t, certa: t === certa })));
  } else {
    const img = bandeira(atual.codigo, "grande", "Bandeira a identificar");
    palco.append(el("div", { classe: "moldura" }, img));
    if (modo === "distorcida") {
      const [nome, prop, valor] = sortear(EFEITOS);
      img.style[prop] = valor;
      palco.append(el("p", { classe: "apoio" }, nome));
    }
    if (modo === "vexilologia") {
      pergunta = "De que família é esta bandeira?";
      const certa = familiasDe(atual.codigo)[0];
      // Uma bandeira pode ter duas famílias: nenhuma delas entra como errada.
      const erradas = embaralhar(window.FAMILIAS.filter((f) => !f.paises.includes(atual.codigo))).slice(0, 3);
      resposta = botoesDeOpcao(embaralhar([certa, ...erradas]).map((f) => ({ texto: f.nome, certa: f === certa })));
    } else if (modo === "digitar") {
      resposta = campoDeTexto();
    } else if (modo === "completar") {
      pergunta = "Digite as letras que faltam";
      resposta = lacunas();
    } else {
      resposta = botoesDeOpcao(alternativas(atual, modo === "distorcida")
        .map((p) => ({ texto: p.pais, certa: p === atual, pais: p })));
    }
  }
  $("jogo").replaceChildren(
    el("div", { classe: "jogo-topo" }, nomeModo, placar()),
    el("div", { classe: `rodada${atual.teoria ? " so-pergunta" : ""}` }, palco,
      el("div", { classe: "resposta" }, el("h2", { id: "pergunta" }, pergunta), resposta)));
  $("texto")?.focus({ preventScroll: true });
  const seguinte = partida.fila[0];
  if (seguinte?.codigo) new Image().src = urlBandeira(seguinte.codigo); // adianta a próxima imagem
}

// Os dois modos de mapa: clicar no país pedido ou dizer qual é o que está em verde.
function perguntaNoMapa() {
  const { atual, modo } = partida;
  const pedido = modo === "localizar"
    ? el("div", { classe: "pedido" }, bandeira(atual.codigo), el("h2", { id: "pergunta" }, `Ache no mapa: ${atual.pais}`))
    : el("div", { classe: "pedido escrever" }, el("h2", { id: "pergunta" }, "Que país está em verde?"), nomeEBandeira());
  $("jogo").replaceChildren(
    el("div", { classe: "jogo-topo" }, el("h1", { classe: "titulo-modo" }, MODOS[modo].nome), placar()),
    el("div", { classe: "rodada-mapa" }, pedido, MapaDoJogo.elemento()));
  MapaDoJogo.limpar();
  if (modo === "apontado") {
    MapaDoJogo.marcar(atual.codigo, "certo");
    MapaDoJogo.mostrar(atual.codigo, 5, 140);
    $("texto").focus({ preventScroll: true });
  }
}

// Clique no mapa do modo Onde fica.
function apontar(codigo) {
  const { atual, modo } = partida;
  if (modo !== "localizar" || partida.travada || !atual) return;
  const acertou = codigo === atual.codigo;
  MapaDoJogo.marcar(atual.codigo, "certo");
  if (!acertou) {
    MapaDoJogo.marcar(codigo, "errado");
    MapaDoJogo.mostrar(atual.codigo, 5, 230);
  }
  responder(acertou, paisPor(codigo));
}

// Primeiro o nome. Se acertar, vem a segunda etapa: achar a bandeira.
function nomeEBandeira() {
  const { atual } = partida, caixa = el("div", { classe: "etapas" });
  const forma = campoDeTexto((certo, escolhido) => {
    if (!certo) return responder(false, escolhido);
    $("pergunta").textContent = `${atual.pais}! E qual é a bandeira?`;
    caixa.replaceChildren(botoesDeOpcao(alternativas(atual).map((p) => ({ imagem: p.codigo, certa: p === atual, pais: p }))));
    caixa.firstChild.classList.add("so-bandeiras");
    caixa.querySelector("button").focus({ preventScroll: true });
  });
  caixa.append(forma);
  return caixa;
}

function botoesDeOpcao(opcoes) {
  const botoes = opcoes.map((op, i) =>
    el("button", { classe: "opcao", onclick: () => escolher(i) }, el("kbd", {}, String(i + 1)), op.imagem ? bandeira(op.imagem, "", `Bandeira ${i + 1}`) : el("span", {}, op.texto)));
  function escolher(i) {
    if (partida.travada) return;
    botoes.forEach((b, j) => {
      b.disabled = true;
      if (opcoes[j].certa) { b.classList.add("certa"); b.append(svg(ICONES.certo)); }
    });
    if (!opcoes[i].certa) { botoes[i].classList.add("errada"); botoes[i].append(svg(ICONES.errado)); }
    responder(opcoes[i].certa, opcoes[i].pais);
  }
  return el("div", { classe: "opcoes", id: "opcoes" }, botoes);
}

function conferirTexto(texto, caixa, aoConferir = responder) {
  if (partida.travada) return;
  const dado = normalizar(texto);
  const { atual } = partida;
  const certo = [atual.pais, ...(APELIDOS[atual.codigo] || [])].map(normalizar).includes(dado);
  caixa.classList.add(certo ? "certa" : "errada");
  aoConferir(certo, window.PAISES.find((p) => normalizar(p.pais) === dado));
}

function campoDeTexto(aoConferir) {
  const campo = el("input", { id: "texto", autocomplete: "off", placeholder: "Nome do país", maxLength: 60, "aria-label": "Nome do país" });
  const forma = el("form", { classe: "escrita", id: "resposta" }, campo, el("button", { classe: "botao" }, "Responder"));
  forma.onsubmit = (e) => {
    e.preventDefault();
    if (campo.value.trim()) conferirTexto(campo.value, forma, aoConferir);
  };
  return forma;
}

// Caixas que se enchem conforme a pessoa digita só o que falta.
function lacunas() {
  const letras = [...partida.atual.pais];
  const escondidas = [];
  let posicao = 0;
  letras.forEach((c, i) => {
    if (c === " " || c === "-") { posicao = 0; return; }
    if (posicao++ % 3 !== 0) escondidas.push(i); // mostra a 1ª letra e depois uma a cada três
  });
  const campo = el("input", { id: "texto", classe: "invisivel", autocomplete: "off", maxLength: escondidas.length, "aria-label": "Letras que faltam" });
  const caixas = el("div", { classe: "lacunas", id: "lacunas" });
  const forma = el("form", { classe: "escrita", id: "resposta" }, caixas, campo, el("button", { classe: "botao" }, "Responder"));
  const digitado = () => [...campo.value.replace(/[^\p{L}]/gu, "")];
  const cursorNoFim = () => campo.setSelectionRange(campo.value.length, campo.value.length);
  function desenhar() {
    const d = digitado();
    campo.value = d.join("");
    cursorNoFim();
    const palavras = [el("span")];
    letras.forEach((c, i) => {
      if (c === " ") return palavras.push(el("span"));
      const vaga = escondidas.indexOf(i);
      const classe = vaga < 0 ? "" : vaga === d.length ? "vaga ativa" : d[vaga] ? "vaga cheia" : "vaga";
      palavras.at(-1).append(el("b", { classe }, vaga < 0 ? c : d[vaga] || ""));
    });
    caixas.replaceChildren(...palavras);
  }
  campo.oninput = desenhar;
  campo.onfocus = campo.onkeyup = cursorNoFim;
  caixas.onclick = () => campo.focus();
  forma.onsubmit = (e) => {
    e.preventDefault();
    const d = digitado();
    if (d.length || !escondidas.length) {
      conferirTexto(letras.map((c, i) => (escondidas.includes(i) ? d[escondidas.indexOf(i)] || "_" : c)).join(""), forma);
    }
  };
  desenhar();
  return forma;
}

function responder(acertou, escolhido) {
  const { modo, atual } = partida;
  partida.travada = true;
  if (acertou) {
    partida.acertos++;
    partida.pontos += Math.round(atual.dificuldade * 10 * MODOS[modo].peso);
    if (modo !== "revisao") Progresso.salvarRecorde(modo, partida.pontos, partida.acertos);
  } else if (modo === "revisao") {
    partida.fila.push(atual); // na revisão a bandeira errada volta no fim
  }
  // Saber a família não é o mesmo que saber o país: só os outros modos contam no mapa.
  if (modo !== "vexilologia") Progresso.registrar(atual.codigo, acertou);
  $("placar").replaceWith(placar());
  const daVez = atual;
  setTimeout(() => {
    if (partida.atual === daVez && partida.travada) mostrarResultado(acertou, escolhido);
  }, modo === "localizar" && !acertou ? 1700 : PAUSA); // no mapa, sobra tempo de ver onde era
}

function mostrarResultado(acertou, escolhido) {
  const { modo, atual, acertos, pontos } = partida;
  const continua = acertou || modo === "revisao";
  if (!continua) partida.ativa = false;
  const detalhe = acertou
    ? (modo === "revisao" ? "Mais um acerto e ela sai da revisão, se ainda estiver lá." : `${acertos} ${acertos === 1 ? "seguida" : "seguidas"}, ${pontos} pontos`)
    : modo === "revisao" ? "Ela volta no fim da fila."
      : `Fim da partida: ${acertos} ${acertos === 1 ? "seguida" : "seguidas"} e ${pontos} pontos.${modo === "vexilologia" ? "" : " Ela entrou na sua revisão."}`;
  const botao = el("button", { classe: "botao", id: "continuar", onclick: () => (continua ? proxima() : iniciar(modo)) },
    continua ? "Próxima" : "Jogar de novo");
  const selo = el("div", { classe: `resultado ${acertou ? "certo" : "errado"}`, id: "resultado", role: "status" },
    el("div", { classe: "selo" }, svg(acertou ? ICONES.certo : ICONES.errado),
      acertou && el("div", { classe: "confete", "aria-hidden": "true" }, Array.from({ length: 12 }, (_, i) => el("i", { style: `--n:${i}` })))),
    el("div", {}, el("strong", {}, acertou ? "Acertou" : "Errou"), el("p", {}, detalhe)), botao);

  let corpo;
  if (atual.teoria) {
    const [pergunta, certa, , explicacao] = atual.teoria;
    corpo = el("article", { classe: "ficha-familia" }, el("p", { classe: "apoio" }, pergunta), el("h2", {}, certa), el("p", {}, explicacao));
  } else {
    const comparar = !acertou && escolhido && escolhido !== atual;
    corpo = el("div", {},
      comparar && el("div", { classe: "comparacao" },
        el("figure", {}, bandeira(atual.codigo), el("figcaption", {}, `Era ${atual.pais}`)),
        el("figure", {}, bandeira(escolhido.codigo), el("figcaption", {}, `${modo === "localizar" ? "Você clicou em" : "Você respondeu"} ${escolhido.pais}`))),
      ficha(atual.codigo, modo === "vexilologia" ? "familia" : 0));
  }
  $("jogo").replaceChildren(selo, corpo);
  if (!$("jogo").hidden) {
    botao.focus({ preventScroll: true });
    window.scrollTo(0, 0);
  }
  atualizarLateral();
}

function fimDaFila() {
  partida.ativa = false;
  atualizarLateral();
  const revisao = partida.modo === "revisao";
  $("jogo").replaceChildren(el("div", { classe: "vazio" },
    el("h1", {}, revisao ? "Nada para revisar" : `Você completou o modo ${MODOS[partida.modo].nome}`),
    el("p", {}, revisao
      ? "Quando você erra uma bandeira, ela aparece aqui até você acertar duas vezes."
      : `${partida.acertos} seguidas e ${partida.pontos} pontos.`),
    el("button", { classe: "botao", id: "continuar", onclick: () => iniciar(revisao ? "opcoes" : partida.modo) },
      revisao ? "Jogar o Clássico" : "Jogar de novo")));
}

// Teclas 1 a 4 escolhem a alternativa.
document.addEventListener("keydown", (e) => {
  if ($("jogo").hidden || $("janela").open || e.target.matches("input") || e.ctrlKey || e.metaKey) return;
  if (/^[1-4]$/.test(e.key)) $("opcoes")?.children[e.key - 1]?.click();
});
