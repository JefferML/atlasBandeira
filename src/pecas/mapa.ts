// Mapa-múndi: arrastar, aproximar com a roda do mouse e clicar em qualquer país ou território.
// Pelo teclado: setas andam, + e - aproximam, Enter escolhe o que está na mira.
// Há dois: o da tela inicial (completo) e o dos modos de jogo, sem nomes nem busca.
import { ehTerritorio, MAPA, pais, pegar, TODOS } from "../base/dados";
import { el, noSvg } from "../base/dom";
import { t } from "../base/idioma";
import { sortear } from "../base/sorteio";
import type { Continente } from "../tipos";
import { criarRevoada } from "./andorinhas";
import { buscaDePais } from "./busca";
import { type Caixa, enquadrar } from "./contornos";
import { coordenada, criarMares, criarRegua } from "./graus";

interface Vista {
  x: number;
  y: number;
  l: number;
  a: number;
}
interface Forma {
  caixa: Caixa;
  /** Território ou nada: muda o ponto, que é menor e só aparece de perto no mapa da tela inicial */
  tipo: string;
  contorno?: SVGPathElement;
  ponto?: SVGCircleElement;
}
type Regiao = "mundo" | Continente;

const MUNDO: Vista = { x: 40, y: 22, l: 1390, a: 572 };
const REGIOES: Record<Regiao, Vista> = {
  mundo: MUNDO,
  americas: { x: 215, y: 60, l: 420, a: 530 },
  europa: { x: 655, y: 65, l: 215, a: 160 },
  africa: { x: 620, y: 195, l: 330, a: 310 },
  asia: { x: 810, y: 80, l: 520, a: 340 },
  oceania: { x: 1140, y: 290, l: 310, a: 270 },
};

interface Opcoes {
  completo: boolean;
  aoEscolher(codigo: string): void;
  /** Classe de cada país no mapa completo: "certo", "revisar" ou nada */
  situacao?(codigo: string): string;
}

export function criarMapa({ completo, aoEscolher, situacao }: Opcoes) {
  let raiz: HTMLElement | null = null;
  let vista: Vista = { ...MUNDO };
  let escolhido: string | null = null;
  let regiao: Regiao = "mundo";
  let animacao = 0;
  const formas = new Map<string, Forma>();
  let jogaveis: ReadonlySet<string> | null = null; // nulo: todos podem ser clicados
  const podeClicar = (codigo: string | undefined): codigo is string =>
    Boolean(codigo) && (!jogaveis || jogaveis.has(codigo ?? ""));
  const camada = noSvg("g");
  const tela = noSvg("svg", { class: "mundo", tabindex: 0, role: "application" });
  tela.setAttribute("aria-label", completo ? t.mapa.rotulo : t.mapa.rotuloDoJogo);
  const dica = el("div", { classe: "dica", hidden: true });
  const aviso = el("p", { classe: "aviso", "aria-live": "polite" });
  const posicao = el("p", { classe: "posicao", "aria-hidden": "true", hidden: true });
  const regua = criarRegua();
  const mares = criarMares();

  const proporcao = () => (tela.clientWidth || 800) / (tela.clientHeight || 400);

  // Ajusta a janela para caber na tela sem distorcer nem sair do mundo.
  function encaixar({ x, y, l, a }: Vista): Vista {
    const p = proporcao();
    const largura = Math.min(Math.max(l, a * p, 36), Math.max(MUNDO.l, MUNDO.a * p));
    const altura = largura / p;
    const preso = (centro: number, metade: number, inicio: number, tamanho: number) =>
      metade * 2 >= tamanho
        ? inicio + tamanho / 2
        : Math.min(Math.max(centro, inicio + metade), inicio + tamanho - metade);
    const nx = preso(x + l / 2, largura / 2, MUNDO.x - 30, MUNDO.l + 60);
    const ny = preso(y + a / 2, altura / 2, MUNDO.y, MUNDO.a);
    return { x: nx - largura / 2, y: ny - altura / 2, l: largura, a: altura };
  }

  function aplicar(v: Vista) {
    vista = v;
    tela.setAttribute("viewBox", `${v.x} ${v.y} ${v.l} ${v.a}`);
    const raio = tela.clientWidth < 500 && v.l > 900 ? 2.6 : 4.5; // em pixels
    const unidade = v.l / (tela.clientWidth || 800); // quanto vale 1 pixel no mapa
    for (const { ponto, tipo } of formas.values()) {
      ponto?.setAttribute("r", String(unidade * (tipo && completo ? raio * 0.8 : raio)));
    }
    tela.classList.toggle("perto", v.l < MUNDO.l * 0.8);
    if (!tela.clientWidth) return;
    mares.medir(unidade, tela.clientWidth);
    const [dentro, fora] = [tela.getBoundingClientRect(), regua.elemento.getBoundingClientRect()];
    regua.desenhar(v, tela.clientWidth, tela.clientHeight, { x: dentro.left - fora.left, y: dentro.top - fora.top });
  }

  function irPara(destino: Vista) {
    cancelAnimationFrame(animacao);
    const de = { ...vista };
    const ate = encaixar(destino);
    const inicio = performance.now();
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return aplicar(ate);
    const passo = (agora: number) => {
      const s = 1 - (1 - Math.min((agora - inicio) / 380, 1)) ** 3;
      const meio = (k: keyof Vista) => de[k] + (ate[k] - de[k]) * s;
      aplicar({ x: meio("x"), y: meio("y"), l: meio("l"), a: meio("a") });
      if (agora - inicio < 380) animacao = requestAnimationFrame(passo);
    };
    animacao = requestAnimationFrame(passo);
  }

  // Aproxima mantendo parado o ponto (x, y).
  const comZoom = (f: number, x = vista.x + vista.l / 2, y = vista.y + vista.a / 2): Vista => ({
    x: x - (x - vista.x) * f,
    y: y - (y - vista.y) * f,
    l: vista.l * f,
    a: vista.a * f,
  });

  function pintar() {
    if (!completo) return;
    for (const codigo of formas.keys()) {
      marcar(codigo, `${situacao?.(codigo) ?? ""} ${codigo === escolhido ? "escolhido" : ""}`);
    }
  }

  function marcar(codigo: string, classe: string) {
    const forma = formas.get(codigo);
    const fora = podeClicar(codigo) ? "" : "fora-do-jogo";
    forma?.contorno?.setAttribute("class", `terra-pais ${classe} ${forma.tipo} ${fora}`);
    forma?.ponto?.setAttribute("class", `terra-pais ${classe} ponto ${forma.tipo} ${fora}`);
    if (classe.trim() && forma?.contorno) camada.append(forma.contorno); // por cima, para a borda não ficar coberta
  }

  function escolher(codigo: string | null, mover = false) {
    escolhido = codigo;
    pintar();
    dica.hidden = true;
    aviso.textContent = codigo ? pais(codigo).nome : t.mapa.clique;
    if (!codigo) return;
    if (mover) mostrar(codigo);
    aoEscolher(codigo);
  }

  // Leva a vista até o país. Com folga maior, aparecem mais vizinhos.
  function mostrar(codigo: string, folga = 3.4, minimo = 150) {
    const { x, y, l } = enquadrar(codigo);
    const largura = Math.max(l * folga, minimo);
    const altura = largura / proporcao();
    irPara({ x: x - largura / 2, y: y - altura / 2, l: largura, a: altura });
  }

  function montar(): HTMLElement {
    const pontos = noSvg("g");
    for (const { codigo } of TODOS) {
      const { d } = pegar(MAPA.paises, codigo);
      const forma: Forma = { caixa: enquadrar(codigo), tipo: ehTerritorio(codigo) ? "territorio" : "" };
      if (d) {
        forma.contorno = noSvg("path", { d });
        forma.contorno.dataset.codigo = codigo;
        camada.append(forma.contorno);
      }
      if (forma.caixa.l < 7) {
        // pequeno demais para acertar com o dedo: ganha um ponto
        forma.ponto = noSvg("circle", { cx: forma.caixa.x, cy: forma.caixa.y });
        forma.ponto.dataset.codigo = codigo;
        pontos.append(forma.ponto);
      }
      formas.set(codigo, forma);
    }
    // De baixo para cima: água funda, duas faixas de água rasa em volta da costa, linhas e nomes, terra.
    const [fora, dentro] = MAPA.raso;
    tela.append(
      noSvg("path", { d: fora, class: "raso fora" }),
      noSvg("path", { d: dentro, class: "raso" }),
      mares.elemento,
      noSvg("use", { href: "#terra", class: "terra-fundo" }),
      camada,
      pontos,
    );
    const legenda = completo
      ? el(
          "ul",
          { classe: "legenda" },
          el("li", { classe: "certo" }, t.mapa.acertou),
          el("li", { classe: "revisar" }, t.mapa.paraRevisar),
          el("li", {}, t.mapa.aindaNao),
        )
      : el("p", { classe: "legenda" }, t.mapa.ajuda);
    const novo = el(
      "div",
      { classe: `atlas ${completo ? "" : "do-jogo"}` },
      completo && barra(),
      el(
        "div",
        { classe: "quadro" },
        el(
          "div",
          { classe: "agua" },
          tela,
          el("span", { classe: "mira", "aria-hidden": "true" }),
          dica,
          el(
            "div",
            { classe: "zoom" },
            el("button", { "aria-label": t.mapa.aproximar, onclick: () => irPara(comZoom(0.55)) }, "+"),
            el("button", { "aria-label": t.mapa.afastar, onclick: () => irPara(comZoom(1.8)) }, "−"),
          ),
          completo && aviso,
          completo && posicao,
        ),
        regua.elemento,
      ),
      legenda,
    );
    ouvir();
    const ceu = novo.querySelector<HTMLElement>(".agua");
    if (completo && ceu) criarRevoada(ceu);
    return novo;
  }

  function barra() {
    const { raiz: busca, campo } = buscaDePais({
      id: "busca-mapa",
      rotulo: t.mapa.buscarNoMapa,
      dica: t.mapa.buscar,
      comBandeira: true,
      comBule: true,
      aoEscolher: (codigo) => {
        campo.value = "";
        campo.blur();
        escolher(codigo, true);
      },
    });
    const nomes = Object.keys(REGIOES) as Regiao[];
    return el(
      "div",
      { classe: "atlas-barra" },
      el(
        "div",
        { classe: "filtros", id: "regioes" },
        nomes.map((nome) =>
          el(
            "button",
            {
              classe: "filtro",
              "data-regiao": nome,
              "aria-pressed": String(nome === regiao),
              onclick: () => focar(nome),
            },
            nome === "mundo" ? t.mapa.mundo : t.continentes[nome],
          ),
        ),
      ),
      el(
        "div",
        { classe: "atlas-busca" },
        busca,
        el(
          "button",
          { classe: "filtro", id: "sortear", onclick: () => escolher(sortear(TODOS).codigo, true) },
          t.mapa.sortear,
        ),
      ),
    );
  }

  function focar(nome: Regiao) {
    regiao = nome;
    escolher(null);
    raiz?.querySelectorAll<HTMLElement>("#regioes button").forEach((b) => {
      b.setAttribute("aria-pressed", String(b.dataset.regiao === nome));
    });
    irPara(REGIOES[nome]);
  }

  // Há outro país pequeno a poucos pixels do clique? No jogo, é melhor aproximar do que contar um erro injusto.
  function apertado(px: number, py: number, codigo: string) {
    const pixel = tela.getBoundingClientRect().width / vista.l;
    if (vista.l < 60) return false;
    return [...formas].some(
      ([outro, { caixa }]) =>
        outro !== codigo &&
        podeClicar(outro) &&
        caixa.l * pixel <= 16 &&
        Math.hypot((caixa.x - vista.x) * pixel - px, (caixa.y - vista.y) * pixel - py) < 16,
    );
  }

  // O país embaixo da mira, no meio do quadro. Um ponto por perto ganha, porque é difícil de centralizar.
  function naMira(): string | undefined {
    const r = tela.getBoundingClientRect();
    const [cx, cy] = [r.width / 2, r.height / 2];
    const pixel = r.width / vista.l;
    const perto = [...formas]
      .filter(([codigo, f]) => f.ponto && podeClicar(codigo))
      .map(([codigo, { caixa }]) => ({
        codigo,
        longe: Math.hypot((caixa.x - vista.x) * pixel - cx, (caixa.y - vista.y) * pixel - cy),
      }))
      .sort((a, b) => a.longe - b.longe)[0];
    if (perto && perto.longe < 14) return perto.codigo;
    const no = document
      .elementsFromPoint(r.left + cx, r.top + cy)
      .find((e) => e instanceof SVGElement && podeClicar(e.dataset.codigo));
    return (no as SVGElement | undefined)?.dataset.codigo;
  }

  function mostrarPosicao(x: number, y: number) {
    posicao.hidden = false;
    posicao.textContent = coordenada(x, y);
  }

  function teclado(e: KeyboardEvent) {
    const anda = vista.l * 0.06;
    const passos: Record<string, () => Vista> = {
      ArrowLeft: () => ({ ...vista, x: vista.x - anda }),
      ArrowRight: () => ({ ...vista, x: vista.x + anda }),
      ArrowUp: () => ({ ...vista, y: vista.y - anda }),
      ArrowDown: () => ({ ...vista, y: vista.y + anda }),
      "+": () => comZoom(0.7),
      "=": () => comZoom(0.7),
      "-": () => comZoom(1 / 0.7),
      Home: () => MUNDO,
    };
    const passo = passos[e.key];
    if (passo) {
      e.preventDefault();
      cancelAnimationFrame(animacao);
      aplicar(encaixar(passo()));
      if (completo) {
        const codigo = naMira();
        aviso.textContent = codigo ? pais(codigo).nome : t.mapa.mar;
        mostrarPosicao(vista.x + vista.l / 2, vista.y + vista.a / 2);
      }
    } else if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      const codigo = naMira();
      if (codigo) escolher(codigo);
    }
  }

  function ouvir() {
    const dedos = new Map<number, PointerEvent>();
    let andou = 0;
    let distancia = 0;
    const noMapa = (clientX: number, clientY: number): [number, number] => {
      const r = tela.getBoundingClientRect();
      return [vista.x + ((clientX - r.left) / r.width) * vista.l, vista.y + ((clientY - r.top) / r.height) * vista.a];
    };
    tela.addEventListener("keydown", teclado);
    tela.addEventListener("pointerdown", (e) => {
      dedos.set(e.pointerId, e);
      if (dedos.size === 1) andou = 0;
      distancia = 0;
    });
    window.addEventListener("pointermove", (e) => {
      const antes = dedos.get(e.pointerId);
      if (antes) {
        const [dx, dy] = [e.clientX - antes.clientX, e.clientY - antes.clientY];
        andou += Math.abs(dx) + Math.abs(dy);
        dedos.set(e.pointerId, e);
        if (andou < 5) return;
        cancelAnimationFrame(animacao);
        const [a, b] = [...dedos.values()];
        if (a && b) {
          // pinça
          const d = Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY);
          if (distancia)
            aplicar(
              encaixar(comZoom(distancia / d, ...noMapa((a.clientX + b.clientX) / 2, (a.clientY + b.clientY) / 2))),
            );
          distancia = d;
        } else {
          const u = vista.l / tela.clientWidth;
          aplicar(encaixar({ ...vista, x: vista.x - dx * u, y: vista.y - dy * u }));
        }
      }
      const alvo = e.target as SVGElement;
      const codigo =
        completo && e.pointerType === "mouse" && !dedos.size && tela.contains(alvo) ? alvo.dataset.codigo : undefined;
      dica.hidden = !codigo;
      if (completo && e.pointerType === "mouse") {
        if (tela.contains(alvo)) mostrarPosicao(...noMapa(e.clientX, e.clientY));
        else posicao.hidden = true;
      }
      if (codigo) {
        const r = tela.getBoundingClientRect();
        dica.textContent = pais(codigo).nome;
        dica.style.left = `${e.clientX - r.left}px`;
        dica.style.top = `${e.clientY - r.top}px`;
      }
    });
    for (const fim of ["pointerup", "pointercancel"] as const) {
      window.addEventListener(fim, (e) => {
        dedos.delete(e.pointerId);
        distancia = 0;
      });
    }
    tela.addEventListener("click", (e) => {
      if (andou > 6) return; // foi um arrasto, não um clique
      const { codigo } = (e.target as SVGElement).dataset;
      if (!podeClicar(codigo)) return;
      const r = tela.getBoundingClientRect();
      if (!completo && apertado(e.clientX - r.left, e.clientY - r.top, codigo)) {
        return irPara(comZoom(0.3, ...noMapa(e.clientX, e.clientY)));
      }
      escolher(codigo);
    });
    // A roda aproxima no ponto do cursor. Com o mundo inteiro à vista, rolar para trás move a página.
    tela.addEventListener(
      "wheel",
      (e) => {
        const afasta = e.deltaY > 0;
        if (afasta && vista.l >= encaixar(MUNDO).l - 1) return;
        e.preventDefault();
        cancelAnimationFrame(animacao);
        const passo = Math.min(Math.abs(e.deltaY) * (e.deltaMode ? 33 : 1), 120) / 120;
        const f = afasta ? 1 + 0.25 * passo : 1 / (1 + 0.25 * passo);
        aplicar(encaixar(comZoom(f, ...noMapa(e.clientX, e.clientY))));
      },
      { passive: false },
    );
    new ResizeObserver(() => {
      if (tela.clientWidth) aplicar(encaixar(regiao === "mundo" && !tela.classList.contains("perto") ? MUNDO : vista));
    }).observe(tela);
  }

  return {
    elemento(): HTMLElement {
      if (!raiz) {
        raiz = montar();
        if (completo) escolher(null);
      }
      pintar();
      return raiz;
    },
    /** Só estes respondem ao clique. Os outros continuam desenhados, como terra. */
    soEstes(codigos: Iterable<string>) {
      jogaveis = new Set(codigos);
    },
    // Usado entre uma pergunta e outra: tira as marcas e volta ao mundo inteiro.
    limpar() {
      for (const codigo of formas.keys()) marcar(codigo, "");
      cancelAnimationFrame(animacao);
      aplicar(encaixar(MUNDO));
    },
    focar,
    escolher,
    marcar,
    mostrar,
  };
}
