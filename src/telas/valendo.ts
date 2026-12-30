// Partida valendo ranking. O servidor escolhe as bandeiras, confere cada resposta e conta os pontos e o tempo.
// Esta tela só mostra e manda a escolha: mudar algo aqui não muda o placar de lá.
import { Api, FalhaDaApi, identidade } from "../base/api";
import { pais } from "../base/dados";
import { el, porId, svg } from "../base/dom";
import { t } from "../base/idioma";
import { irPara, naTela } from "../base/navegacao";
import { selo } from "../jogo/partida";
import { marcarOpcoes } from "../jogo/respostas";
import { naMoldura } from "../pecas/bandeira";
import { ICONES } from "../pecas/desenhos";
import { ficha as fichaDoPais } from "../pecas/ficha";
import {
  APELIDO_MAX,
  APELIDO_MIN,
  type Motivo,
  PAUSA_ENTRE,
  type PerguntaServida,
  PRIMEIRA_DISTORCIDA,
  TEMPO,
} from "../regras/ranking";
import { comLigacoes } from "./documentos";

let emJogo = false;
let relogio = 0;

const palco = () => porId("valendo");
const mensagem = (falha: unknown) => t.erros[falha instanceof FalhaDaApi ? falha.codigo : "indisponivel"];

export function desenharValendo() {
  if (emJogo) return; // voltou para a partida em andamento
  const botao = el("button", { classe: "botao", id: "valendo-comecar" }, t.valendo.comecar);
  const recado = el("p", { classe: "recado", role: "alert" });
  botao.onclick = async () => {
    botao.disabled = true;
    recado.textContent = "";
    try {
      const { ficha, pergunta } = await Api.comecar();
      emJogo = true;
      perguntar(ficha, pergunta, 0, 0);
    } catch (falha) {
      recado.textContent = mensagem(falha);
      botao.disabled = false;
    }
  };
  palco().replaceChildren(
    el(
      "div",
      { classe: "vazio" },
      el("h1", {}, t.modos.valendo[0]),
      el("p", {}, t.valendo.resumo),
      el(
        "ul",
        { classe: "regras" },
        t.valendo.regras(TEMPO, PRIMEIRA_DISTORCIDA).map((r) => el("li", {}, r)),
        el("li", { classe: "so-teclado" }, t.valendo.regraTeclado),
      ),
      el(
        "div",
        { classe: "dia-acoes" },
        botao,
        el("button", { classe: "botao claro", onclick: () => irPara("ranking") }, t.valendo.verRanking),
      ),
      recado,
    ),
  );
}

function perguntar(ficha: string, pergunta: PerguntaServida, acertos: number, pontos: number) {
  let travado = false;
  const dado = (nome: string, valor: number) => el("div", {}, el("dt", {}, nome), el("dd", {}, valor));
  const barra = el("i");
  const segundos = el("span", { classe: "conta" });
  const botoes = pergunta.opcoes.map((codigo, i) =>
    el(
      "button",
      { classe: "opcao", onclick: () => responder(codigo) },
      el("kbd", { "aria-hidden": "true" }, i + 1),
      el("span", {}, pais(codigo).nome),
    ),
  );
  const enunciado = el("h2", { tabindex: -1 }, t.jogo.deOnde);
  palco().replaceChildren(
    el(
      "div",
      { classe: "jogo-topo" },
      el("h1", { classe: "titulo-modo" }, t.modos.valendo[0]),
      el("dl", { classe: "placar" }, dado(t.jogo.seguidas, acertos), dado(t.jogo.pontos, pontos)),
    ),
    el(
      "div",
      { classe: "tempo", role: "timer", "aria-label": t.valendo.tempo },
      el("span", { classe: "trilho" }, barra),
      segundos,
    ),
    el(
      "div",
      { classe: "rodada" },
      el(
        "div",
        { classe: "palco" },
        naMoldura(
          el("img", { src: pergunta.imagem, alt: t.jogo.identificar, classe: "bandeira grande" }),
          pergunta.efeito,
        ),
        pergunta.numero === PRIMEIRA_DISTORCIDA - 1 && el("p", { classe: "apoio" }, t.valendo.vaiDistorcer),
      ),
      el("div", { classe: "resposta" }, enunciado, el("div", { classe: "opcoes" }, botoes)),
    ),
  );
  if (naTela("valendo")) {
    enunciado.focus({ preventScroll: true });
    palco().scrollIntoView(); // no celular, a pessoa rolou as regras para achar o Começar
  }

  const total = pergunta.segundos * 1000;
  const fim = performance.now() + total;
  clearInterval(relogio);
  const contar = () => {
    const falta = Math.max(0, fim - performance.now());
    barra.style.width = `${((falta / total) * 100).toFixed(1)}%`;
    segundos.textContent = String(Math.ceil(falta / 1000));
    if (falta === 0) responder(null);
  };
  contar();
  relogio = window.setInterval(contar, 100);

  async function responder(escolha: string | null) {
    if (travado) return;
    travado = true;
    clearInterval(relogio);
    for (const b of botoes) b.disabled = true;
    try {
      const v = await Api.responder(ficha, pergunta.numero, escolha);
      marcarOpcoes(botoes, pergunta.opcoes.indexOf(v.correta), escolha ? pergunta.opcoes.indexOf(escolha) : -1);
      setTimeout(() => {
        if (v.proxima) perguntar(ficha, v.proxima, v.acertos, v.pontos);
        else encerrar(ficha, v.motivo ?? "errou", v.correta, v.acertos, v.pontos);
      }, PAUSA_ENTRE);
    } catch (falha) {
      emJogo = false;
      desenharValendo();
      palco().querySelector(".recado")?.append(mensagem(falha));
    }
  }
}

function encerrar(ficha: string, motivo: Motivo, correta: string, acertos: number, pontos: number) {
  emJogo = false;
  const completou = motivo === "completou";
  palco().replaceChildren(
    el(
      "div",
      { classe: `resultado ${completou ? "certo" : "errado"}`, role: "status" },
      selo(completou),
      el("div", {}, el("strong", {}, t.valendo.motivos[motivo]), el("p", {}, t.jogo.fimDaPartida(acertos, pontos))),
      el("button", { classe: "botao claro", id: "valendo-de-novo", onclick: desenharValendo }, t.jogo.jogarDeNovo),
    ),
    pontos > 0 ? formulario(ficha) : el("span"),
    completou ? el("span") : fichaDoPais(correta),
  );
}

function formulario(ficha: string): HTMLElement {
  const eu = identidade();
  const campo = el("input", {
    id: "apelido",
    autocomplete: "off",
    maxlength: APELIDO_MAX,
    minlength: APELIDO_MIN,
    required: true,
    value: eu?.apelido ?? "",
    "aria-label": t.valendo.apelido,
    placeholder: t.valendo.apelido,
    "aria-describedby": "aviso-apelido",
  });
  const botao = el("button", { classe: "botao" }, t.valendo.salvar);
  const recado = el("p", { classe: "recado", role: "alert" });
  const forma = el("form", { classe: "palpitar" }, campo, botao);
  forma.onsubmit = async (e) => {
    e.preventDefault();
    botao.disabled = true;
    try {
      const { posicao, recorde } = await Api.registrar(ficha, campo.value.trim());
      caixa.replaceChildren(
        el("h2", {}, svg(ICONES.valendo ?? "", "modo-icone"), t.valendo.posicao(posicao)),
        el("p", {}, recorde ? t.valendo.novoRecorde : t.valendo.semRecorde),
        el("button", { classe: "botao", id: "ver-ranking", onclick: () => irPara("ranking") }, t.valendo.verRanking),
      );
    } catch (falha) {
      recado.textContent = mensagem(falha);
      botao.disabled = false;
    }
  };
  const caixa = el(
    "section",
    { classe: "vazio registro" },
    el("h2", {}, t.valendo.entrar),
    forma,
    recado,
    el("p", { classe: "apoio", id: "aviso-apelido" }, t.valendo.aviso),
    el("p", { classe: "apoio" }, comLigacoes(t.valendo.concordo)),
  );
  return caixa;
}
