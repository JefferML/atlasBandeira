// Campo para achar um país, com lista própria. A lista pronta do navegador muda de cara em cada sistema,
// ocupa a tela inteira e não aceita estilo. Segue o padrão "combobox" da W3C, para teclado e leitor de tela.
import { EM_ORDEM, ehTerritorio, pais, TEXTOS } from "../base/dados";
import { el, noToque } from "../base/dom";
import { t } from "../base/idioma";
import { normalizar } from "../base/texto";
import { procurar, trecho } from "../regras/busca";
import { bandeira } from "./bandeira";

const TODOS_OS_ITENS = EM_ORDEM.map(({ codigo, nome }) => ({
  codigo,
  nome,
  apelidos: TEXTOS.paises[codigo]?.apelidos,
}));
const SO_PAISES = TODOS_OS_ITENS.filter(({ codigo }) => !ehTerritorio(codigo));

interface Opcoes {
  id: string;
  /** Nome do campo para o leitor de tela */
  rotulo: string;
  dica?: string;
  /** País já escolhido. Com ele, o campo vira uma lista de escolha: abre completa e nunca fica vazio. */
  valor?: string;
  /** Na bandeira do dia fica desligado: a bandeira ao lado do nome entregaria a resposta. */
  comBandeira?: boolean;
  /** A bandeira do dia sorteia só entre os países: território na lista seria palpite perdido. */
  soPaises?: boolean;
  /** Quem procura por café ou chá no mapa encontra o bule (servidor/bule.ts). */
  comBule?: boolean;
  /** Dentro de um formulário, o Enter sem item marcado envia o que está escrito. */
  noFormulario?: boolean;
  aoEscolher?: (codigo: string) => void;
}

export function buscaDePais({
  id,
  rotulo,
  dica,
  valor,
  comBandeira,
  soPaises,
  comBule,
  noFormulario,
  aoEscolher,
}: Opcoes) {
  const itensDaBusca = soPaises ? SO_PAISES : TODOS_OS_ITENS;
  const lista = el("ul", { classe: "busca-lista", id: `${id}-lista`, role: "listbox", "aria-label": rotulo });
  const vazia = el("p", { classe: "busca-vazia" }, t.busca.nenhum);
  const caixa = el("div", { classe: "busca-caixa", hidden: true }, lista, vazia);
  const aviso = el("span", { classe: "so-leitor", role: "status" });
  const campo = el("input", {
    id,
    type: "text",
    role: "combobox",
    "aria-label": rotulo,
    "aria-expanded": "false",
    "aria-controls": `${id}-lista`,
    "aria-autocomplete": "list",
    autocomplete: "off",
    autocapitalize: "off",
    spellcheck: "false",
    maxlength: 60,
    placeholder: dica,
  });
  const nomeAtual = () => (valor ? pais(valor).nome : "");
  campo.value = nomeAtual();
  const raiz = el("div", { classe: valor ? "busca escolha" : "busca" }, campo, caixa, aviso);

  let marcado = -1;
  const itens = () => [...lista.children] as HTMLElement[];
  const aberta = () => !caixa.hidden;

  function marcar(i: number) {
    const todos = itens();
    marcado = todos.length ? (i + todos.length) % todos.length : -1;
    todos.forEach((item, j) => {
      item.setAttribute("aria-selected", String(j === marcado));
    });
    const item = todos[marcado];
    if (item) campo.setAttribute("aria-activedescendant", item.id);
    else campo.removeAttribute("aria-activedescendant");
    if (item) lista.scrollTop = Math.max(0, item.offsetTop - (lista.clientHeight - item.offsetHeight) / 2);
  }

  function fechar() {
    caixa.hidden = true;
    marcado = -1;
    aviso.textContent = "";
    campo.setAttribute("aria-expanded", "false");
    campo.removeAttribute("aria-activedescendant");
  }

  function abrir(texto: string) {
    const achados = procurar(texto, itensDaBusca);
    lista.replaceChildren(
      ...achados.map(({ codigo, nome }) => {
        const [antes, meio, depois] = trecho(nome, texto);
        return el(
          "li",
          { id: `${id}-${codigo}`, role: "option", "aria-selected": "false", "data-codigo": codigo },
          comBandeira && bandeira(codigo, "", ""),
          el("span", {}, antes, meio && el("b", {}, meio), depois),
        );
      }),
    );
    lista.hidden = !achados.length;
    const bebida = achados.length ? undefined : pedidoAoBule(texto);
    vazia.replaceChildren(
      bebida ? el("a", { href: `/${bebida}` }, bebida === "cha" ? t.busca.cha : t.busca.cafe) : t.busca.nenhum,
    );
    vazia.hidden = Boolean(achados.length);
    caixa.hidden = false;
    lista.scrollTop = 0;
    marcado = -1;
    // No celular, o teclado cobre metade da tela: o campo sobe até o topo para a lista caber.
    if (noToque()) raiz.scrollIntoView({ block: "start" });
    aviso.textContent = achados.length ? t.busca.total(achados.length) : t.busca.nenhum;
    campo.setAttribute("aria-expanded", "true");
    campo.removeAttribute("aria-activedescendant");
  }

  // Um segredo para quem procura bebida no lugar de país. Responde com o endereço do bule, ou nada.
  const pedidoAoBule = (texto: string) =>
    comBule
      ? { cafe: "cafe", coffee: "cafe", 418: "cafe", bule: "cafe", teapot: "cafe", cha: "cha", tea: "cha" }[
          normalizar(texto)
        ]
      : undefined;

  function escolher(codigo: string) {
    if (valor) valor = codigo;
    campo.value = pais(codigo).nome;
    fechar();
    if (noToque()) campo.blur();
    aoEscolher?.(codigo);
  }

  const abrirCompleta = () => {
    if (!valor || aberta()) return;
    campo.select();
    abrir("");
    marcar(itensDaBusca.findIndex(({ codigo }) => codigo === valor));
  };

  campo.onclick = abrirCompleta;
  // Nome comprido aparece desde o começo, e não pelo fim.
  campo.onfocus = () =>
    valor &&
    requestAnimationFrame(() => {
      if (!aberta()) campo.scrollLeft = 0;
    });
  campo.oninput = () => (campo.value.trim() || valor ? abrir(campo.value) : fechar());
  campo.onblur = () => {
    fechar();
    if (valor) campo.value = nomeAtual();
  };
  campo.onkeydown = (e) => {
    const passo = { ArrowDown: 1, ArrowUp: -1 }[e.key];
    if (passo) {
      e.preventDefault();
      if (!aberta()) valor ? abrirCompleta() : abrir(campo.value);
      else marcar(marcado < 0 && passo < 0 ? -1 : marcado + passo);
    } else if (e.key === "Escape" && aberta()) {
      e.preventDefault(); // fecha só a lista, e não a janela em volta
      e.stopPropagation();
      fechar();
      if (valor) campo.value = nomeAtual();
    } else if (e.key === "Enter") {
      const item = itens()[marcado];
      if (aberta() && item) {
        e.preventDefault();
        escolher(item.dataset.codigo ?? "");
      } else if (!noFormulario && campo.value.trim()) {
        e.preventDefault();
        const achados = procurar(campo.value, itensDaBusca);
        const exato = achados.find(({ nome }) => normalizar(nome) === normalizar(campo.value));
        const [primeiro] = exato ? [exato] : achados;
        const bebida = pedidoAoBule(campo.value);
        if (primeiro) escolher(primeiro.codigo);
        else if (bebida) location.assign(`/${bebida}`);
      }
    }
  };
  // Apertar um item tiraria o foco do campo e fecharia a lista antes do clique.
  caixa.onpointerdown = (e) => e.preventDefault();
  lista.onclick = (e) => {
    const item = (e.target as HTMLElement).closest<HTMLElement>("[data-codigo]");
    if (item) escolher(item.dataset.codigo ?? "");
  };
  return { raiz, campo };
}
