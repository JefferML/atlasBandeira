// As duas janelas da página: a da ficha e a que pergunta antes de sair da partida.
import { el, porId, svg } from "../base/dom";
import { t } from "../base/idioma";
import { ICONES } from "./desenhos";

export const janelaAberta = () => porId<HTMLDialogElement>("janela").open;

export function abrirJanela(conteudo: HTMLElement) {
  const janela = porId<HTMLDialogElement>("janela");
  janela.replaceChildren(
    el("button", { classe: "fechar", "aria-label": t.fechar, onclick: () => janela.close() }, svg(ICONES.errado ?? "")),
    conteudo,
  );
  if (!janela.open) janela.showModal();
  janela.scrollTop = 0;
}

export function prepararJanela() {
  const janela = porId<HTMLDialogElement>("janela");
  // Clicar fora da janela fecha.
  janela.onclick = (e) => {
    if (e.target === janela) janela.close();
  };
}

// Pergunta com o visual do jogo, no lugar do aviso do navegador. Devolve true ou false.
export function perguntar({
  titulo,
  texto,
  sim,
  nao,
}: {
  titulo: string;
  texto: string;
  sim: string;
  nao: string;
}): Promise<boolean> {
  const caixa = porId<HTMLDialogElement>("pergunta-sair");
  return new Promise((resolver) => {
    const responder = (valor: boolean) => {
      caixa.onclose = null;
      caixa.close();
      resolver(valor);
    };
    caixa.replaceChildren(
      el("h2", { id: "sair-titulo" }, titulo),
      el("p", {}, texto),
      el(
        "div",
        { classe: "pergunta-botoes" },
        el("button", { classe: "botao", id: "ficar", onclick: () => responder(false) }, nao),
        el("button", { classe: "botao claro", id: "sair", onclick: () => responder(true) }, sim),
      ),
    );
    caixa.onclose = () => resolver(false); // Esc mantém a partida
    caixa.onclick = (e) => {
      if (e.target === caixa) responder(false);
    };
    caixa.showModal();
  });
}
