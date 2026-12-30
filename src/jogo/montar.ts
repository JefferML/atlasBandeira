// "Monte a bandeira": escolher uma peça e tocar na área onde ela vai.
import { pais, pegar, RECORTES, TEXTOS } from "../base/dados";
import { animar, el } from "../base/dom";
import { t } from "../base/idioma";
import { coberta, miniatura, vagasDe } from "../pecas/anatomia";
import { criarPecas, encaixa, type Peca } from "../regras/montagem";

const ERROS_PERMITIDOS = 2;

// O nome da cor, para quem não vê a tela ou não distingue os tons.
function nomeDaCor(hex: string): string {
  const [r = 0, g = 0, b = 0] = [1, 3, 5].map((i) => Number.parseInt(hex.slice(i, i + 2), 16) / 255);
  const [max, min] = [Math.max(r, g, b), Math.min(r, g, b)];
  const s = max ? (max - min) / max : 0;
  if (max < 0.22) return t.cores.preto;
  if (s < 0.13) return max > 0.75 ? t.cores.branco : t.cores.cinza;
  const h =
    (60 * (max === r ? (g - b) / (max - min) : max === g ? 2 + (b - r) / (max - min) : 4 + (r - g) / (max - min)) +
      360) %
    360;
  if (h < 15 || h >= 335) return max < 0.62 ? t.cores.vinho : t.cores.vermelho;
  if (h < 40) return t.cores.laranja;
  if (h < 68) return t.cores.amarelo;
  if (h < 172) return t.cores.verde;
  if (h < 265) return (max + min) / 2 > 0.42 ? t.cores.azulClaro : t.cores.azul;
  return t.cores.roxo;
}

export function montarBandeira(codigo: string, terminar: (acertou: boolean) => void): HTMLElement {
  const recortes = pegar(RECORTES, codigo);
  const partes = pegar(TEXTOS.partes, codigo);
  const pecas = criarPecas(recortes);
  const quadro = coberta(codigo, t.jogo.paraMontar(pais(codigo).nome), vagasDe(codigo));
  const vagas = [...quadro.camada.querySelectorAll<SVGPathElement>(".vaga-parte")];
  const cheias = new Set<number>();
  let naMao: number | null = null;
  let erros = 0;
  let fim = false;

  const placar = el("p", { classe: "montar-erros", "aria-live": "polite" });
  const botoes = pecas.map((peca, i) => {
    const nome = peca.cor ? nomeDaCor(peca.cor) : (partes[peca.parte]?.[0] ?? "");
    const visual = peca.cor
      ? el("i", { classe: "tinta", style: `background:${peca.cor}` })
      : miniatura(codigo, peca.parte);
    return el(
      "button",
      { classe: "peca", "aria-pressed": "false", onclick: () => pegarPeca(i) },
      visual,
      el("span", {}, nome),
    );
  });

  function pegarPeca(i: number | null) {
    if (fim) return;
    naMao = naMao === i ? null : i;
    botoes.forEach((b, j) => {
      b.setAttribute("aria-pressed", String(j === naMao));
    });
    quadro.camada.classList.toggle("com-peca", naMao !== null);
  }

  function dizerErros(texto = "") {
    placar.textContent = `${texto ? `${texto} ` : ""}${t.jogo.errosRestantes(ERROS_PERMITIDOS - erros)}`;
  }

  function encerrar(acertou: boolean) {
    fim = true;
    quadro.descobrir();
    quadro.camada.classList.add("pronta");
    for (const b of botoes) b.disabled = true;
    if (!acertou) placar.textContent = t.jogo.eraAssim;
    terminar(acertou);
  }

  function soltar(vaga: SVGPathElement) {
    if (fim) return;
    if (naMao === null) return dizerErros(t.jogo.escolhaPeca);
    const i = Number(vaga.dataset.i);
    const peca = pecas[naMao] as Peca;
    if (cheias.has(i)) return;
    if (!encaixa(peca, i, recortes)) {
      erros++;
      animar(botoes[naMao] as HTMLElement, "tremer");
      if (erros > ERROS_PERMITIDOS) return encerrar(false);
      return dizerErros(t.jogo.naoEncaixa);
    }
    cheias.add(i);
    vaga.classList.add("cheia");
    vaga.removeAttribute("tabindex");
    vaga.setAttribute("aria-label", partes[i]?.[0] ?? "");
    quadro.mostrar([...cheias]);
    const usado = botoes[naMao] as HTMLButtonElement;
    pegarPeca(naMao);
    usado.disabled = true;
    usado.classList.add("usada");
    dizerErros();
    if (cheias.size === recortes.length) encerrar(true);
  }

  vagas.forEach((vaga, ordem) => {
    vaga.setAttribute("aria-label", t.jogo.area(ordem + 1));
    vaga.addEventListener("click", () => soltar(vaga));
    vaga.addEventListener("keydown", (e) => {
      if (e.key !== "Enter" && e.key !== " ") return;
      e.preventDefault();
      soltar(vaga);
    });
  });
  dizerErros();
  return el(
    "div",
    { classe: "montar" },
    quadro.elemento,
    el(
      "div",
      { classe: "montar-mesa" },
      el("p", { classe: "apoio" }, t.jogo.comoMontar),
      el("div", { classe: "pecas" }, botoes),
      placar,
    ),
  );
}
