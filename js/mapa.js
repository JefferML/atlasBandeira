// Mapa-múndi da tela inicial: arrastar, aproximar e clicar em qualquer país.
const Mapa = (() => {
  const MUNDO = { x: 40, y: 22, l: 1390, a: 572 };
  const REGIOES = {
    "Mundo": MUNDO,
    "Américas": { x: 215, y: 60, l: 420, a: 530 },
    "Europa": { x: 655, y: 65, l: 215, a: 160 },
    "África": { x: 620, y: 195, l: 330, a: 310 },
    "Ásia": { x: 810, y: 80, l: 520, a: 340 },
    "Oceania": { x: 1140, y: 290, l: 310, a: 270 }
  };
  let raiz, tela, camada, dica, painel, vista = { ...MUNDO }, escolhido = null, regiao = "Mundo", animacao = 0;
  const formas = new Map(); // código -> { contorno, ponto }

  const proporcao = () => (tela.clientWidth || 800) / (tela.clientHeight || 400);

  // Ajusta a janela para caber na tela sem distorcer nem sair do mundo.
  function encaixar({ x, y, l, a }) {
    const p = proporcao(), cx = x + l / 2, cy = y + a / 2;
    let largura = Math.max(l, a * p);
    largura = Math.min(Math.max(largura, 36), Math.max(MUNDO.l, MUNDO.a * p));
    const altura = largura / p;
    const preso = (centro, metade, inicio, tamanho) => metade * 2 >= tamanho
      ? inicio + tamanho / 2 : Math.min(Math.max(centro, inicio + metade), inicio + tamanho - metade);
    const nx = preso(cx, largura / 2, MUNDO.x - 30, MUNDO.l + 60), ny = preso(cy, altura / 2, MUNDO.y, MUNDO.a);
    return { x: nx - largura / 2, y: ny - altura / 2, l: largura, a: altura };
  }

  function aplicar(v) {
    vista = v;
    tela.setAttribute("viewBox", `${v.x} ${v.y} ${v.l} ${v.a}`);
    const raio = tela.clientWidth < 500 && v.l > 900 ? 2.6 : 4.5; // em pixels
    const unidade = v.l / (tela.clientWidth || 800); // quanto vale 1 pixel no mapa
    for (const { ponto } of formas.values()) if (ponto) ponto.setAttribute("r", unidade * raio);
    tela.classList.toggle("perto", v.l < MUNDO.l * 0.8);
  }

  function irPara(destino) {
    cancelAnimationFrame(animacao);
    const de = { ...vista }, ate = encaixar(destino), inicio = performance.now();
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return aplicar(ate);
    const passo = (agora) => {
      const t = Math.min((agora - inicio) / 380, 1), s = 1 - (1 - t) ** 3;
      aplicar(Object.fromEntries(Object.keys(ate).map((k) => [k, de[k] + (ate[k] - de[k]) * s])));
      if (t < 1) animacao = requestAnimationFrame(passo);
    };
    animacao = requestAnimationFrame(passo);
  }

  const aproximar = (fator, x = vista.x + vista.l / 2, y = vista.y + vista.a / 2) => irPara({
    x: x - (x - vista.x) * fator, y: y - (y - vista.y) * fator, l: vista.l * fator, a: vista.a * fator
  });

  function pintar() {
    const certos = new Set(Progresso.acertados()), revisar = new Set(Progresso.pendentes());
    for (const [codigo, { contorno, ponto }] of formas) {
      const estado = revisar.has(codigo) ? "revisar" : certos.has(codigo) ? "certo" : "";
      const classe = `terra-pais ${estado} ${codigo === escolhido ? "escolhido" : ""}`;
      contorno?.setAttribute("class", classe);
      ponto?.setAttribute("class", `${classe} ponto`);
    }
  }

  function escolher(codigo, mover) {
    escolhido = codigo;
    pintar();
    painel.hidden = !codigo;
    dica.hidden = true;
    if (!codigo) return painel.replaceChildren();
    painel.replaceChildren(resumo(codigo));
    painel.scrollTop = 0;
    // O contorno escolhido vai para o fim, para a borda não ficar coberta.
    const { contorno } = formas.get(codigo);
    if (contorno) camada.append(contorno);
    const porCima = getComputedStyle(painel).position === "absolute";
    if (mover) {
      const { x, y, l } = enquadrar(codigo), largura = Math.max(l * 3.4, 150), altura = largura / proporcao();
      // No computador o painel cobre a direita: o país fica no centro do que sobra.
      const coberto = porCima ? painel.offsetWidth / tela.clientWidth : 0;
      irPara({ x: x - (largura * (1 - coberto)) / 2, y: y - altura / 2, l: largura, a: altura });
    } else if (!porCima && !$("inicio").hidden) {
      painel.scrollIntoView({ block: "nearest", behavior: "smooth" });
    }
  }

  function resumo(codigo) {
    const pais = paisPor(codigo), h = window.HISTORIAS[codigo];
    return el("div", { classe: "resumo" },
      el("button", { classe: "fechar", "aria-label": "Fechar", onclick: () => escolher(null) }, svg(ICONES.errado)),
      el("div", { classe: "resumo-topo" }, bandeira(codigo), el("h2", {}, pais.pais)), dadosDoPais(codigo),
      h && el("p", { classe: "sabia" }, h.curiosidade),
      h && el("h3", {}, "Saiba mais"), h && gavetas(assuntos(codigo)),
      vizinhos(codigo, (c) => escolher(c, true)),
      el("button", { classe: "botao", onclick: () => abrirPais(codigo) }, "Ver ficha completa"));
  }

  function montar() {
    camada = document.createElementNS("http://www.w3.org/2000/svg", "g");
    const fundo = document.createElementNS("http://www.w3.org/2000/svg", "use");
    fundo.setAttribute("href", "#terra");
    fundo.setAttribute("class", "terra-fundo");
    const pontos = document.createElementNS("http://www.w3.org/2000/svg", "g");
    for (const { codigo } of window.PAISES) {
      const m = window.MAPA.paises[codigo], caixa = enquadrar(codigo), forma = {};
      if (m.d) {
        forma.contorno = document.createElementNS("http://www.w3.org/2000/svg", "path");
        forma.contorno.setAttribute("d", m.d);
        forma.contorno.dataset.codigo = codigo;
        camada.append(forma.contorno);
      }
      if (caixa.l < 7) { // país pequeno demais para acertar com o dedo: ganha um ponto
        forma.ponto = document.createElementNS("http://www.w3.org/2000/svg", "circle");
        forma.ponto.setAttribute("cx", caixa.x);
        forma.ponto.setAttribute("cy", caixa.y);
        forma.ponto.dataset.codigo = codigo;
        pontos.append(forma.ponto);
      }
      formas.set(codigo, forma);
    }
    tela = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    tela.setAttribute("class", "mundo");
    tela.setAttribute("role", "img");
    tela.setAttribute("aria-label", "Mapa-múndi. Use a busca para escolher um país pelo teclado.");
    tela.append(fundo, camada, pontos);
    dica = el("div", { classe: "dica", hidden: true });
    painel = el("div", { classe: "painel", "aria-live": "polite", hidden: true });
    raiz = el("div", { classe: "atlas" }, barra(),
      el("div", { classe: "atlas-meio" },
        el("div", { classe: "quadro" }, tela, dica,
          el("div", { classe: "zoom" },
            el("button", { "aria-label": "Aproximar", onclick: () => aproximar(0.55) }, "+"),
            el("button", { "aria-label": "Afastar", onclick: () => aproximar(1.8) }, "−")),
          el("p", { classe: "aviso" }, "Escolha um país"),
          el("ul", { classe: "legenda" }, el("li", { classe: "certo" }, "Acertou"), el("li", { classe: "revisar" }, "Para revisar"), el("li", {}, "Ainda não"))),
        painel));
    ouvir();
  }

  function barra() {
    const lista = el("datalist", { id: "lista-paises" }, window.PAISES.map((p) => el("option", { value: p.pais })));
    const busca = el("input", { type: "search", placeholder: "Buscar país", "aria-label": "Buscar país no mapa", list: "lista-paises", id: "busca-mapa" });
    const procurar = () => {
      const p = window.PAISES.find((q) => normalizar(q.pais) === normalizar(busca.value));
      if (p) { escolher(p.codigo, true); busca.value = ""; busca.blur(); }
    };
    busca.oninput = procurar;
    const filtros = el("div", { classe: "filtros", id: "regioes" }, Object.keys(REGIOES).map((nome) =>
      el("button", { classe: "filtro", "aria-pressed": String(nome === regiao), onclick: () => focar(nome) }, nome)));
    return el("div", { classe: "atlas-barra" }, filtros,
      el("div", { classe: "atlas-busca" }, busca,
        el("button", { classe: "filtro", id: "sortear", onclick: () => escolher(sortear(window.PAISES).codigo, true) }, "Sortear")), lista);
  }

  function focar(nome) {
    regiao = nome;
    escolher(null);
    raiz.querySelectorAll("#regioes button").forEach((b) => b.setAttribute("aria-pressed", String(b.textContent === nome)));
    irPara(REGIOES[nome]);
  }

  function ouvir() {
    const dedos = new Map();
    let andou = 0, distancia = 0;
    const noMapa = (e) => {
      const r = tela.getBoundingClientRect();
      return [vista.x + ((e.clientX - r.left) / r.width) * vista.l, vista.y + ((e.clientY - r.top) / r.height) * vista.a];
    };
    tela.addEventListener("pointerdown", (e) => { dedos.set(e.pointerId, e); if (dedos.size === 1) andou = 0; distancia = 0; });
    window.addEventListener("pointermove", (e) => {
      const antes = dedos.get(e.pointerId);
      if (antes) {
        const dx = e.clientX - antes.clientX, dy = e.clientY - antes.clientY;
        andou += Math.abs(dx) + Math.abs(dy);
        dedos.set(e.pointerId, e);
        if (andou < 5) return;
        cancelAnimationFrame(animacao);
        if (dedos.size === 2) { // pinça
          const [a, b] = [...dedos.values()], d = Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY);
          if (distancia) {
            const f = distancia / d, [x, y] = noMapa({ clientX: (a.clientX + b.clientX) / 2, clientY: (a.clientY + b.clientY) / 2 });
            aplicar(encaixar({ x: x - (x - vista.x) * f, y: y - (y - vista.y) * f, l: vista.l * f, a: vista.a * f }));
          }
          distancia = d;
        } else {
          const u = vista.l / tela.clientWidth;
          aplicar(encaixar({ ...vista, x: vista.x - dx * u, y: vista.y - dy * u }));
        }
      }
      const codigo = e.pointerType === "mouse" && !dedos.size && tela.contains(e.target) ? e.target.dataset?.codigo : null;
      dica.hidden = !codigo;
      if (codigo) {
        const r = tela.getBoundingClientRect();
        dica.textContent = paisPor(codigo).pais;
        dica.style.left = `${e.clientX - r.left}px`;
        dica.style.top = `${e.clientY - r.top}px`;
      }
    });
    for (const fim of ["pointerup", "pointercancel"]) window.addEventListener(fim, (e) => { dedos.delete(e.pointerId); distancia = 0; });
    tela.addEventListener("click", (e) => {
      if (andou > 6) return; // foi um arrasto, não um clique
      if (e.target.dataset.codigo) escolher(e.target.dataset.codigo);
    });
    // Com Ctrl, para a roda do mouse continuar rolando a página normalmente.
    tela.addEventListener("wheel", (e) => {
      if (!e.ctrlKey) return;
      e.preventDefault();
      const [x, y] = noMapa(e), f = e.deltaY > 0 ? 1.2 : 0.83;
      aplicar(encaixar({ x: x - (x - vista.x) * f, y: y - (y - vista.y) * f, l: vista.l * f, a: vista.a * f }));
    }, { passive: false });
    new ResizeObserver(() => { if (tela.clientWidth) aplicar(encaixar(regiao === "Mundo" && !tela.classList.contains("perto") ? MUNDO : vista)); }).observe(tela);
  }

  return {
    elemento() {
      if (!raiz) { montar(); escolher(null); }
      pintar();
      return raiz;
    },
    focar, escolher
  };
})();
