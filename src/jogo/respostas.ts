// As formas de responder: botões, campo de texto e letras que faltam.
import { TEXTOS, TODOS } from "../base/dados";
import { el, porId, svg } from "../base/dom";
import { t } from "../base/idioma";
import { normalizar } from "../base/texto";
import { bandeira } from "../pecas/bandeira";
import { ICONES } from "../pecas/desenhos";
import type { Pais } from "../tipos";

export type AoResponder = (acertou: boolean, escolhido?: Pais) => void;

export interface Opcao {
  certa: boolean;
  texto?: string;
  imagem?: string;
  pais?: Pais;
}

/** Pinta de verde a certa e de vermelho a escolhida, se errou. */
export function marcarOpcoes(botoes: HTMLButtonElement[], certa: number, escolhida: number) {
  botoes.forEach((b, j) => {
    b.disabled = true;
    if (j === certa) b.append(svg(ICONES.certo ?? ""));
    else if (j === escolhida) b.append(svg(ICONES.errado ?? ""));
    b.classList.toggle("certa", j === certa);
    b.classList.toggle("errada", j === escolhida && j !== certa);
  });
}

export function botoesDeOpcao(opcoes: Opcao[], responder: AoResponder): HTMLElement {
  let travado = false;
  const botoes = opcoes.map((op, i) =>
    el(
      "button",
      { classe: "opcao", onclick: () => escolher(i) },
      el("kbd", { "aria-hidden": "true" }, String(i + 1)),
      op.imagem ? bandeira(op.imagem, "", t.jogo.bandeiraNumero(i + 1)) : el("span", {}, op.texto),
    ),
  );
  function escolher(i: number) {
    if (travado) return;
    travado = true;
    marcarOpcoes(
      botoes,
      opcoes.findIndex((op) => op.certa),
      i,
    );
    responder(opcoes[i]?.certa ?? false, opcoes[i]?.pais);
  }
  return el("div", { classe: "opcoes", id: "opcoes" }, botoes);
}

/** Acha o país ou território pelo nome ou por outro nome conhecido (EUA, Holanda...). */
export function paisDigitado(texto: string): Pais | undefined {
  const dado = normalizar(texto);
  if (!dado) return undefined;
  return (
    TODOS.find((p) => normalizar(p.nome) === dado) ??
    TODOS.find((p) => (TEXTOS.paises[p.codigo]?.apelidos ?? []).some((a) => normalizar(a) === dado))
  );
}

function conferir(texto: string, atual: Pais, caixa: HTMLElement, responder: AoResponder) {
  const escolhido = paisDigitado(texto);
  const certo = escolhido === atual;
  caixa.classList.add(certo ? "certa" : "errada");
  for (const campo of caixa.querySelectorAll<HTMLInputElement | HTMLButtonElement>("input, button"))
    campo.disabled = true;
  responder(certo, escolhido);
}

export function campoDeTexto(atual: Pais, responder: AoResponder): HTMLElement {
  const campo = el("input", {
    id: "texto",
    autocomplete: "off",
    placeholder: t.jogo.nomeDoLugar,
    maxlength: 60,
    "aria-label": t.jogo.nomeDoLugar,
  });
  const forma = el(
    "form",
    { classe: "escrita", id: "resposta" },
    campo,
    el("button", { classe: "botao" }, t.jogo.responder),
  );
  forma.onsubmit = (e) => {
    e.preventDefault();
    if (campo.value.trim()) conferir(campo.value, atual, forma, responder);
  };
  return forma;
}

// Caixas que se enchem conforme a pessoa digita só o que falta.
export function lacunas(atual: Pais, responder: AoResponder): HTMLElement {
  const letras = [...atual.nome];
  const escondidas: number[] = [];
  let posicao = 0;
  letras.forEach((c, i) => {
    if (!/\p{L}/u.test(c)) posicao = 0;
    else if (posicao++ % 3 !== 0) escondidas.push(i); // mostra a 1ª letra e depois uma a cada três
  });
  const campo = el("input", {
    id: "texto",
    classe: "invisivel",
    autocomplete: "off",
    maxlength: escondidas.length,
    "aria-label": t.jogo.letrasQueFaltam,
  });
  const caixas = el("div", { classe: "lacunas", id: "lacunas" });
  const forma = el(
    "form",
    { classe: "escrita", id: "resposta" },
    caixas,
    campo,
    el("button", { classe: "botao" }, t.jogo.responder),
  );
  const digitado = () => [...campo.value.replace(/[^\p{L}]/gu, "")];
  const cursorNoFim = () => campo.setSelectionRange(campo.value.length, campo.value.length);
  function desenhar() {
    const d = digitado();
    campo.value = d.join("");
    cursorNoFim();
    const palavras = [el("span")];
    letras.forEach((c, i) => {
      if (c === " ") {
        palavras.push(el("span"));
        return;
      }
      const vaga = escondidas.indexOf(i);
      const classe = vaga < 0 ? "" : vaga === d.length ? "vaga ativa" : d[vaga] ? "vaga cheia" : "vaga";
      palavras.at(-1)?.append(el("b", { classe }, vaga < 0 ? c : (d[vaga] ?? "")));
    });
    caixas.replaceChildren(...palavras);
  }
  campo.oninput = desenhar;
  campo.onfocus = cursorNoFim;
  campo.onkeyup = cursorNoFim;
  caixas.onclick = () => campo.focus();
  forma.onsubmit = (e) => {
    e.preventDefault();
    const d = digitado();
    if (!d.length && escondidas.length) return;
    conferir(
      letras.map((c, i) => (escondidas.includes(i) ? (d[escondidas.indexOf(i)] ?? "_") : c)).join(""),
      atual,
      forma,
      responder,
    );
  };
  desenhar();
  return forma;
}

/** Teclas 1 a 4 escolhem a alternativa que estiver na tela. */
export function ligarTeclas(telaAtiva: () => HTMLElement | null) {
  document.addEventListener("keydown", (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey || !/^[1-4]$/.test(e.key)) return;
    if ((e.target as HTMLElement).matches("input, select, textarea") || porId<HTMLDialogElement>("janela").open) return;
    telaAtiva()?.querySelectorAll<HTMLButtonElement>(".opcoes .opcao")[Number(e.key) - 1]?.click();
  });
}
