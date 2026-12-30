// Regras do jogo local. Cada modo tem um multiplicador de pontos e um recorde próprio.

import { ler, salvar } from "../base/armazem";
import { ehTerritorio, FAMILIAS, familiasDe, GRUPOS, pais, RECORTES, TEXTOS } from "../base/dados";
import { el, porId, svg } from "../base/dom";
import { t } from "../base/idioma";
import { atualizarLateral, mostrarTela, naTela } from "../base/navegacao";
import { Progresso } from "../base/progresso";
import { embaralhar, sortear } from "../base/sorteio";
import { parteAcesa } from "../pecas/anatomia";
import { bandeira, urlBandeira } from "../pecas/bandeira";
import { choverBandeiras, ehMarco } from "../pecas/chuva";
import { ICONES } from "../pecas/desenhos";
import { ficha } from "../pecas/ficha";
import { perguntar } from "../pecas/janela";
import { criarMapa } from "../pecas/mapa";
import { alternativas } from "../regras/alternativas";
import { daParaMontar } from "../regras/montagem";
import { pontosDaBandeira } from "../regras/pontuacao";
import { type PerguntaDeParte, perguntaDeParte } from "../regras/significado";
import type { Grupo, Pais, Pergunta } from "../tipos";
import { chaveDoRecorde, contaNoMapa, type Modo, nomeDoModo, PESOS } from "./modos";
import { montarBandeira } from "./montar";
import { type AoResponder, botoesDeOpcao, campoDeTexto, lacunas } from "./respostas";

interface Rodada {
  dificuldade: number;
  pais?: Pais;
  teoria?: Pergunta;
  parte?: PerguntaDeParte;
}

const PAUSA = 850; // tempo para ver o verde ou o vermelho antes da ficha
const EFEITOS = [
  ["espelhada", "transform", "scaleX(-1)"],
  ["semCor", "filter", "grayscale(1)"],
  ["desfocada", "filter", "blur(9px)"],
  ["coresTrocadas", "filter", "hue-rotate(150deg)"],
] as const;

const NOMES_DOS_GRUPOS = Object.keys(GRUPOS) as Grupo[];
const salvo = ler<string>("atlas-grupo", "paises");

export const partida = {
  modo: "opcoes" as Modo,
  /** Com que bandeiras se joga. Cada grupo tem os próprios recordes. */
  grupo: NOMES_DOS_GRUPOS.find((g) => g === salvo) ?? "paises",
  fila: [] as Rodada[],
  atual: null as Rodada | null,
  acertos: 0,
  pontos: 0,
  travada: false,
  ativa: false,
};

const MapaDoJogo = criarMapa({ completo: false, aoEscolher: apontar });

function montarFila(modo: Modo): Rodada[] {
  const deUmPais = (p: Pais): Rodada => ({ pais: p, dificuldade: p.dificuldade });
  if (modo === "revisao") return embaralhar(Progresso.pendentes().map((c) => deUmPais(pais(c))));
  // Começa pelas mais fáceis e vai subindo.
  const paises = [1, 2, 3].flatMap((n) => embaralhar(GRUPOS[partida.grupo].filter((p) => p.dificuldade === n)));
  if (modo === "montar") return paises.filter((p) => daParaMontar(RECORTES[p.codigo] ?? [])).map(deUmPais);
  if (modo === "parte") {
    return paises.flatMap((p) => {
      const parte = perguntaDeParte(p.codigo, TEXTOS.partes);
      return parte ? [{ ...deUmPais(p), parte }] : [];
    });
  }
  if (modo === "vexilologia") {
    return embaralhar([
      ...paises.filter((p) => familiasDe(p.codigo).length).map(deUmPais),
      ...TEXTOS.perguntas.map((teoria): Rodada => ({ dificuldade: 2, teoria })),
    ]);
  }
  return paises.map(deUmPais);
}

function iniciar(modo: Modo) {
  Object.assign(partida, {
    modo,
    fila: montarFila(modo),
    atual: null,
    acertos: 0,
    pontos: 0,
    travada: false,
    ativa: true,
  });
  mostrarTela("jogo", partida.modo);
  proxima();
}

// Só vale perguntar quando há algo a perder.
const podeLargar = async (texto: string, sim: string): Promise<boolean> =>
  !partida.ativa ||
  partida.modo === "revisao" ||
  partida.acertos < 3 ||
  perguntar({ titulo: t.jogo.seguidasAgora(partida.acertos), texto, nao: t.jogo.continuarPartida, sim });

export async function jogar(modo: Modo) {
  if (partida.ativa && partida.modo === modo) return mostrarTela("jogo", partida.modo);
  const larga = await podeLargar(t.jogo.trocarModo(nomeDoModo(modo), nomeDoModo(partida.modo)), t.jogo.trocarDeModo);
  if (!larga) return mostrarTela("jogo", partida.modo);
  iniciar(modo);
}

async function trocarGrupo(grupo: Grupo) {
  if (grupo === partida.grupo) return;
  if (!(await podeLargar(t.jogo.trocarGrupo(t.jogo.grupos[grupo]), t.jogo.trocarBandeiras))) return;
  partida.grupo = grupo;
  salvar("atlas-grupo", grupo);
  iniciar(partida.modo);
}

function placar() {
  const dado = (nome: string, valor: number) => el("div", {}, el("dt", {}, nome), el("dd", {}, valor));
  return el(
    "dl",
    { classe: "placar", id: "placar" },
    partida.modo === "revisao"
      ? [dado(t.jogo.acertos, partida.acertos), dado(t.jogo.restam, partida.fila.length + (partida.travada ? 0 : 1))]
      : [
          dado(t.jogo.seguidas, partida.acertos),
          dado(t.jogo.pontos, partida.pontos),
          dado(t.jogo.recorde, Progresso.recorde(chaveDoRecorde(partida.modo, partida.grupo)).pontos),
        ],
  );
}

// Países, territórios ou tudo. A revisão não tem escolha: nela cai o que a pessoa errou.
const escolhaDoGrupo = () =>
  partida.modo !== "revisao" &&
  el(
    "div",
    { classe: "grupos", role: "group", "aria-label": t.jogo.quaisBandeiras },
    NOMES_DOS_GRUPOS.map((grupo) =>
      el(
        "button",
        { classe: "grupo", "aria-pressed": String(grupo === partida.grupo), onclick: () => trocarGrupo(grupo) },
        t.jogo.grupos[grupo],
      ),
    ),
  );

const topo = () =>
  el(
    "div",
    { classe: "jogo-topo" },
    el("h1", { classe: "titulo-modo" }, nomeDoModo(partida.modo)),
    escolhaDoGrupo(),
    placar(),
  );
const enunciado = (texto: string) => el("h2", { id: "pergunta" }, texto);
const rodada = (palco: Node[], pergunta: string, resposta: HTMLElement, classe = "") => {
  const caixa = el("div", { classe: "resposta" }, enunciado(pergunta), resposta);
  return el("div", { classe: `rodada ${classe}` }, el("div", { classe: "palco" }, palco), caixa);
};

function proxima() {
  partida.travada = false;
  const atual = partida.fila.shift() ?? null;
  partida.atual = atual;
  if (!atual) return fimDaFila();
  porId("jogo").replaceChildren(topo(), desenharPergunta(atual));
  if (partida.modo === "localizar" || partida.modo === "apontado") prepararMapa(atual.pais as Pais);
  if (naTela("jogo")) {
    const campo = document.getElementById("texto");
    const pergunta = porId("pergunta");
    pergunta.tabIndex = -1;
    (campo ?? pergunta).focus({ preventScroll: true });
  }
  const seguinte = partida.fila[0]?.pais;
  if (seguinte) new Image().src = urlBandeira(seguinte.codigo); // adianta a próxima imagem
}

// De onde saem as alternativas erradas. Na revisão, território concorre com território e país com país.
function concorrentes(p: Pais): Pais[] {
  if (partida.modo !== "revisao") return GRUPOS[partida.grupo];
  return ehTerritorio(p.codigo) ? GRUPOS.territorios : GRUPOS.paises;
}

function desenharPergunta(atual: Rodada): HTMLElement {
  const { modo } = partida;
  if (atual.teoria) {
    const { pergunta, certa, erradas } = atual.teoria;
    const opcoes = embaralhar([certa, ...erradas]).map((texto) => ({ texto, certa: texto === certa }));
    return rodada([], pergunta, botoesDeOpcao(opcoes, responder), "so-pergunta");
  }
  const p = atual.pais as Pais;
  const daBandeira = () => el("div", { classe: "moldura" }, bandeira(p.codigo, "grande", t.jogo.identificar));

  if (atual.parte) {
    return rodada(
      [parteAcesa(p.codigo, atual.parte.parte), el("p", { classe: "apoio" }, p.nome)],
      t.jogo.qualSentido,
      botoesDeOpcao(atual.parte.opcoes, responder),
    );
  }
  if (modo === "montar") {
    return el("div", { classe: "rodada unica" }, enunciado(t.jogo.monte(p.nome)), montarBandeira(p.codigo, responder));
  }
  if (modo === "localizar") {
    return el(
      "div",
      { classe: "rodada-mapa" },
      el("div", { classe: "pedido" }, bandeira(p.codigo), enunciado(t.jogo.ache(p.nome))),
      MapaDoJogo.elemento(),
    );
  }
  if (modo === "apontado") {
    return el(
      "div",
      { classe: "rodada-mapa" },
      el("div", { classe: "pedido escrever" }, enunciado(t.jogo.emVerde), nomeEBandeira(p)),
      MapaDoJogo.elemento(),
    );
  }
  if (modo === "vexilologia") {
    const certa = familiasDe(p.codigo)[0];
    // Uma bandeira pode ter duas famílias: nenhuma delas entra como errada.
    const erradas = embaralhar(FAMILIAS.filter((f) => !f.paises.includes(p.codigo))).slice(0, 3);
    const opcoes = embaralhar([certa, ...erradas]).map((f) => ({ texto: f?.nome, certa: f === certa }));
    return rodada([daBandeira()], t.jogo.qualFamilia, botoesDeOpcao(opcoes, responder));
  }
  if (modo === "digitar") return rodada([daBandeira()], t.jogo.deOnde, campoDeTexto(p, responder));
  if (modo === "completar") return rodada([daBandeira()], t.jogo.digiteLetras, lacunas(p, responder));

  const opcoes = alternativas(p, concorrentes(p), Math.random, modo !== "distorcida").map((q) => ({
    texto: q.nome,
    certa: q === p,
    pais: q,
  }));
  const palco: Node[] = [daBandeira()];
  if (modo === "distorcida") {
    const [nome, prop, valor] = sortear(EFEITOS);
    const img = (palco[0] as HTMLElement).firstElementChild as HTMLElement;
    img.style[prop] = valor;
    palco.push(el("p", { classe: "apoio" }, t.efeitos[nome]));
  }
  return rodada(palco, t.jogo.deOnde, botoesDeOpcao(opcoes, responder));
}

function prepararMapa(p: Pais) {
  MapaDoJogo.soEstes(GRUPOS[partida.grupo].map((q) => q.codigo));
  MapaDoJogo.limpar();
  if (partida.modo !== "apontado") return;
  MapaDoJogo.marcar(p.codigo, "certo");
  MapaDoJogo.mostrar(p.codigo, 5, 140);
}

// Clique no mapa do modo Onde fica.
function apontar(codigo: string) {
  const certo = partida.atual?.pais;
  if (partida.modo !== "localizar" || partida.travada || !certo) return;
  const acertou = codigo === certo.codigo;
  MapaDoJogo.marcar(certo.codigo, "certo");
  if (!acertou) {
    MapaDoJogo.marcar(codigo, "errado");
    MapaDoJogo.mostrar(certo.codigo, 5, 230);
  }
  responder(acertou, pais(codigo));
}

// Primeiro o nome. Se acertar, vem a segunda etapa: achar a bandeira.
function nomeEBandeira(p: Pais): HTMLElement {
  const caixa = el("div", { classe: "etapas" });
  const depoisDoNome: AoResponder = (certo, escolhido) => {
    if (!certo) return responder(false, escolhido);
    porId("pergunta").textContent = t.jogo.eABandeira(p.nome);
    const opcoes = botoesDeOpcao(
      alternativas(p, concorrentes(p)).map((q) => ({ imagem: q.codigo, certa: q === p, pais: q })),
      responder,
    );
    opcoes.classList.add("so-bandeiras");
    caixa.replaceChildren(opcoes);
    opcoes.querySelector("button")?.focus({ preventScroll: true });
  };
  caixa.append(campoDeTexto(p, depoisDoNome));
  return caixa;
}

function responder(acertou: boolean, escolhido?: Pais) {
  const { modo, atual } = partida;
  if (partida.travada || !atual) return;
  partida.travada = true;
  if (acertou) {
    partida.acertos++;
    if (modo !== "revisao" && ehMarco(partida.acertos)) choverBandeiras(GRUPOS[partida.grupo].map((p) => p.codigo));
    partida.pontos += pontosDaBandeira(atual.dificuldade, PESOS[modo]);
    if (modo !== "revisao")
      Progresso.salvarRecorde(chaveDoRecorde(modo, partida.grupo), partida.pontos, partida.acertos);
  } else if (modo === "revisao") {
    partida.fila.push(atual); // na revisão a bandeira errada volta no fim
  }
  if (atual.pais && contaNoMapa(modo)) Progresso.registrar(atual.pais.codigo, acertou);
  porId("placar").replaceWith(placar());
  // No mapa, sobra tempo de ver onde era. Na montagem, de ver a bandeira pronta.
  const espera = modo === "montar" || (modo === "localizar" && !acertou) ? 1700 : PAUSA;
  setTimeout(() => {
    if (partida.atual === atual && partida.travada) mostrarResultado(acertou, escolhido);
  }, espera);
}

function detalheDoResultado(acertou: boolean): string {
  const { modo, atual, acertos, pontos } = partida;
  if (modo === "revisao") {
    if (!acertou) return t.jogo.voltaNoFim;
    const dias = Progresso.diasAte(atual?.pais?.codigo ?? "");
    return dias === null ? t.jogo.aprendida : t.jogo.voltaEm(dias);
  }
  if (acertou) return t.jogo.placarParcial(acertos, pontos);
  return `${t.jogo.fimDaPartida(acertos, pontos)}${contaNoMapa(modo) ? ` ${t.jogo.entrouNaRevisao}` : ""}`;
}

export function selo(acertou: boolean): HTMLElement {
  const confete = el(
    "div",
    { classe: "confete", "aria-hidden": "true" },
    Array.from({ length: 12 }, (_, i) => el("i", { style: `--n:${i}` })),
  );
  return el("div", { classe: "selo" }, svg((acertou ? ICONES.certo : ICONES.errado) ?? ""), acertou && confete);
}

function mostrarResultado(acertou: boolean, escolhido?: Pais) {
  const { modo, atual } = partida;
  if (!atual) return;
  const continua = acertou || modo === "revisao";
  if (!continua) partida.ativa = false;
  const botao = el(
    "button",
    { classe: "botao", id: "continuar", onclick: () => (continua ? proxima() : iniciar(modo)) },
    continua ? t.jogo.proxima : t.jogo.jogarDeNovo,
  );
  const faixa = el(
    "div",
    { classe: `resultado ${acertou ? "certo" : "errado"}`, id: "resultado", role: "status" },
    selo(acertou),
    el("div", {}, el("strong", {}, acertou ? t.jogo.acertou : t.jogo.errou), el("p", {}, detalheDoResultado(acertou))),
    botao,
  );
  porId("jogo").replaceChildren(faixa, corpoDoResultado(atual, acertou, escolhido));
  if (naTela("jogo")) {
    botao.focus({ preventScroll: true });
    window.scrollTo(0, 0);
  }
  atualizarLateral();
}

function corpoDoResultado(atual: Rodada, acertou: boolean, escolhido?: Pais): HTMLElement {
  if (atual.teoria) {
    const { pergunta, certa, explicacao } = atual.teoria;
    return el(
      "article",
      { classe: "ficha-familia" },
      el("p", { classe: "apoio" }, pergunta),
      el("h2", {}, certa),
      el("p", {}, explicacao),
    );
  }
  const p = atual.pais as Pais;
  const figura = (codigo: string, legenda: string) => el("figure", {}, bandeira(codigo), el("figcaption", {}, legenda));
  const comparar = !acertou && escolhido && escolhido !== p;
  return el(
    "div",
    {},
    comparar &&
      el(
        "div",
        { classe: "comparacao" },
        figura(p.codigo, t.jogo.era(p.nome)),
        figura(
          escolhido.codigo,
          partida.modo === "localizar" ? t.jogo.voceClicou(escolhido.nome) : t.jogo.voceRespondeu(escolhido.nome),
        ),
      ),
    ficha(p.codigo, { aba: partida.modo === "vexilologia" ? "familia" : undefined, parte: atual.parte?.parte }),
  );
}

function fimDaFila() {
  partida.ativa = false;
  atualizarLateral();
  if (partida.modo === "revisao") return porId("jogo").replaceChildren(agendaVazia());
  choverBandeiras(GRUPOS[partida.grupo].map((p) => p.codigo));
  porId("jogo").replaceChildren(
    el(
      "div",
      { classe: "vazio" },
      el("h1", {}, t.jogo.completou(nomeDoModo(partida.modo))),
      el("p", {}, t.jogo.placarParcial(partida.acertos, partida.pontos)),
      el("button", { classe: "botao", id: "continuar", onclick: () => iniciar(partida.modo) }, t.jogo.jogarDeNovo),
    ),
  );
}

// Nada para hoje: mostra quando cada grupo de bandeiras volta.
function agendaVazia(): HTMLElement {
  const porDia = Map.groupBy(Progresso.proximas(), ({ dias }) => dias);
  return el(
    "div",
    { classe: "vazio" },
    el("h1", {}, porDia.size ? t.revisao.emDia : t.revisao.nada),
    el("p", {}, t.revisao.comoFunciona),
    porDia.size > 0 &&
      el(
        "ul",
        { classe: "agenda" },
        [...porDia].slice(0, 6).map(([dias, itens]) =>
          el(
            "li",
            {},
            el("strong", {}, t.revisao.quando(dias)),
            el(
              "span",
              { classe: "agenda-bandeiras" },
              itens.slice(0, 8).map(({ codigo }) => bandeira(codigo, "", pais(codigo).nome)),
            ),
            itens.length > 8 && el("span", { classe: "apoio" }, t.revisao.mais(itens.length - 8)),
          ),
        ),
      ),
    el("button", { classe: "botao", id: "continuar", onclick: () => iniciar("opcoes") }, t.inicio.jogarClassico),
  );
}
