// Funções pequenas para montar a tela.

export function porId<T extends HTMLElement = HTMLElement>(id: string): T {
  const no = document.getElementById(id);
  if (!no) throw new Error(`Falta #${id} na página`);
  return no as T;
}

type Filho = Node | string | number | null | undefined | false | Filho[];
type Props = Record<string, unknown>;

// Cria um elemento: el("p", { classe: "nota", onclick: f }, "texto", outroElemento)
// Texto entra sempre como texto, nunca como HTML: é o que impede alguém de injetar código por um apelido.
export function el<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  props: Props = {},
  ...filhos: Filho[]
): HTMLElementTagNameMap[K] {
  const no = document.createElement(tag);
  for (const [chave, valor] of Object.entries(props)) {
    if (valor === undefined || valor === null) continue;
    if (chave === "classe") no.className = String(valor);
    else if (chave === "style") no.style.cssText = String(valor);
    else if (chave.startsWith("on")) (no as unknown as Props)[chave] = valor;
    else if (typeof valor === "boolean" && !chave.startsWith("aria-")) no.toggleAttribute(chave, valor);
    else no.setAttribute(chave, String(valor));
  }
  no.append(...achatar(filhos));
  return no;
}

function achatar(filhos: Filho[]): (Node | string)[] {
  return filhos
    .flat(9)
    .flatMap((f) => (f === null || f === undefined || f === false ? [] : [f instanceof Node ? f : String(f)]));
}

// O navegador só aceita HTML vindo desta política (Trusted Types, ligado na CSP).
// Ela existe em um lugar só e recebe apenas SVG escrito neste projeto.
interface Politica {
  createHTML(texto: string): string;
}
const politica: Politica | undefined = (
  globalThis as { trustedTypes?: { createPolicy(nome: string, regras: Politica): Politica } }
).trustedTypes?.createPolicy("atlas-svg", { createHTML: (texto) => texto });

export function svg(marcacao: string, classe = ""): HTMLSpanElement {
  const caixa = document.createElement("span");
  caixa.className = classe;
  caixa.innerHTML = politica ? politica.createHTML(marcacao) : marcacao;
  return caixa;
}

export function noSvg<K extends keyof SVGElementTagNameMap>(tag: K, atributos: Record<string, string | number> = {}) {
  const no = document.createElementNS("http://www.w3.org/2000/svg", tag);
  for (const [nome, valor] of Object.entries(atributos)) no.setAttribute(nome, String(valor));
  return no;
}

// Reinicia uma animação CSS.
export function animar(no: HTMLElement, classe: string) {
  no.classList.remove(classe);
  void no.offsetWidth;
  no.classList.add(classe);
}

/** Celular ou tablet: focar um campo abriria o teclado por cima da tela. */
export const noToque = (): boolean => matchMedia("(pointer: coarse)").matches;
