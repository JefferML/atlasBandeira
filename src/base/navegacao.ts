// Troca de tela. As telas se registram em principal.ts; aqui fica só o que todas podem chamar.
import { porId } from "./dom";
import { t } from "./idioma";

export const TELAS = [
  "inicio",
  "explorar",
  "guia",
  "curiosidades",
  "comparar",
  "ranking",
  "privacidade",
  "termos",
  "diaria",
  "valendo",
  "jogo",
] as const;
export type Tela = (typeof TELAS)[number];

const aoAbrir = new Map<Tela, () => void>();
let atualizar = () => {};

export function registrarTela(nome: Tela, desenhar: () => void) {
  aoAbrir.set(nome, desenhar);
}
export function aoAtualizarLateral(f: () => void) {
  atualizar = f;
}
export const atualizarLateral = () => atualizar();
export const naTela = (nome: Tela) => !porId(nome).hidden;

// Cada tela e cada modo têm o próprio endereço: /#/guia, /#/localizar. O mapa fica no endereço limpo.
// É o que faz o botão voltar funcionar e o link copiado abrir no lugar certo.
function enderecar(lugar: string) {
  const novo = lugar === "inicio" ? "" : `#/${lugar}`;
  if (location.hash.replace(/^#\/?$/, "") !== novo) history.pushState(null, "", novo || location.pathname);
  const nome = { ...t.modos, ...t.paginas }[lugar as keyof typeof t.paginas];
  document.title = lugar === "inicio" || !nome ? t.titulo : `${Array.isArray(nome) ? nome[0] : nome} | ${t.titulo}`;
}

const recuo = (aba: HTMLElement) => Number.parseFloat(getComputedStyle(aba).paddingLeft);

/** A linha embaixo da página aberta desliza até a nova. Em uma partida, nenhuma página está aberta e ela some. */
export function moverRota() {
  const barra = porId("nav-paginas");
  const aberta = barra.querySelector<HTMLElement>('[aria-current="page"]');
  const rota = barra.querySelector<HTMLElement>(".rota");
  if (!rota) return;
  rota.classList.toggle("sumida", !aberta);
  if (!aberta) return;
  // Do tamanho do nome, e não do botão. No celular o botão é estreito, e a linha ocupa dois terços dele.
  const margem = aberta.offsetWidth * (matchMedia("(max-width: 960px)").matches ? 0.18 : 0) || recuo(aberta);
  const esquerda = aberta.offsetLeft + margem;
  const direita = barra.clientWidth - aberta.offsetLeft - aberta.offsetWidth + margem;
  // A ponta que vai na frente anda mais rápido: é o que faz a linha esticar.
  rota.classList.toggle("volta", esquerda < Number.parseFloat(rota.style.getPropertyValue("--x") || "0"));
  rota.style.setProperty("--x", `${esquerda}px`);
  rota.style.setProperty("--r", `${direita}px`);
}

/** "lugar" muda só na partida local, em que uma tela serve a vários modos. */
export function mostrarTela(nome: Tela, lugar: string = nome) {
  enderecar(lugar);
  for (const tela of TELAS) porId(tela).hidden = tela !== nome;
  for (const b of document.querySelectorAll<HTMLElement>("#nav-paginas button")) {
    b.setAttribute("aria-current", b.dataset.tela === nome ? "page" : "false");
  }
  moverRota();
  atualizarLateral();
  window.scrollTo(0, 0);
}

// Trocar de página não encerra a partida: dá para consultar algo e voltar.
export function irPara(nome: Tela) {
  aoAbrir.get(nome)?.();
  mostrarTela(nome);
  // Quem usa teclado ou leitor de tela continua a partir do começo da página nova.
  const titulo = porId(nome).querySelector<HTMLElement>("h1");
  if (titulo) {
    titulo.tabIndex = -1;
    titulo.focus({ preventScroll: true });
  }
}
