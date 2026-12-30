// Bandeira do dia: a mesma para todos, coberta. Cada palpite errado mostra mais uma parte e dá uma pista.
import { ler, salvar } from "../base/armazem";
import { PAISES, pais, pegar, TEXTOS } from "../base/dados";
import { el, noToque, porId } from "../base/dom";
import { numero, t } from "../base/idioma";
import { naTela } from "../base/navegacao";
import { paisDigitado } from "../jogo/respostas";
import { coberta, porTamanho } from "../pecas/anatomia";
import { buscaDePais } from "../pecas/busca";
import { enquadrar } from "../pecas/contornos";
import { abrirPais } from "../pecas/ficha";
import {
  codigoDoDia,
  diaDoDesafio,
  type Estatistica,
  numeroDoDesafio,
  PALPITES,
  partesVisiveis,
  proximoDesafio,
  SEM_JOGOS,
  sequenciaViva,
  somarResultado,
} from "../regras/diaria";
import { direcao, quilometros } from "../regras/distancia";

interface Estado {
  dia: number;
  palpites: string[];
}
const CODIGOS = PAISES.map((p) => p.codigo);
const SETAS = { n: "↑", ne: "↗", l: "→", se: "↘", s: "↓", so: "↙", o: "←", no: "↖" };

export const hojeNoDesafio = () => {
  const dia = diaDoDesafio(Date.now());
  const estado = ler<Estado>("atlas-dia", { dia, palpites: [] });
  const palpites = estado.dia === dia ? estado.palpites : [];
  const codigo = codigoDoDia(dia, CODIGOS);
  const acertou = palpites.includes(codigo);
  return { dia, codigo, palpites, acertou, acabou: acertou || palpites.length >= PALPITES };
};
const estatisticaDiaria = () => ler<Estatistica>("atlas-dia-total", SEM_JOGOS);

function linhaDoPalpite(palpite: string, certo: string) {
  const acertou = palpite === certo;
  const [de, para] = [enquadrar(palpite), enquadrar(certo)];
  const mesmo = pais(palpite).continente === pais(certo).continente;
  return el(
    "li",
    { classe: acertou ? "certo" : "" },
    el("strong", {}, pais(palpite).nome),
    acertou
      ? el("span", {}, t.diaria.eEsta)
      : [
          el("span", {}, `${numero(Math.round(quilometros(de, para) / 50) * 50)} km`),
          el("span", { role: "img", "aria-label": t.direcoes[direcao(de, para)] }, SETAS[direcao(de, para)]),
          el("span", { classe: mesmo ? "sim" : "nao" }, mesmo ? t.diaria.mesmoContinente : t.diaria.outroContinente),
        ],
  );
}

function textoParaCompartilhar(dia: number, palpites: string[], acertou: boolean, sequencia: number): string {
  const quadros = palpites.map((_, i) => (acertou && i === palpites.length - 1 ? "🟩" : "🟥")).join("");
  const placar = `${acertou ? palpites.length : "X"}/${PALPITES}`;
  return [
    `${t.titulo} #${numeroDoDesafio(dia)} ${placar}`,
    quadros + (sequencia > 1 ? ` 🔥${sequencia}` : ""),
    `${location.origin}/#/diaria`,
  ].join("\n");
}

async function compartilhar(texto: string, botao: HTMLElement) {
  try {
    if (navigator.share && matchMedia("(pointer: coarse)").matches) return await navigator.share({ text: texto });
    await navigator.clipboard.writeText(texto);
    botao.textContent = t.diaria.copiado;
  } catch (falha) {
    if ((falha as Error).name !== "AbortError") botao.textContent = t.diaria.naoCopiou;
  }
}

let relogio = 0;
function contagem(dia: number): HTMLElement {
  const caixa = el("strong", { classe: "relogio" });
  const mostrar = () => {
    const falta = Math.max(0, proximoDesafio(dia) - Date.now());
    const [h, m, s] = [falta / 36e5, (falta / 6e4) % 60, (falta / 1e3) % 60].map((n) =>
      String(Math.floor(n)).padStart(2, "0"),
    );
    caixa.textContent = `${h}:${m}:${s}`;
    if (!naTela("diaria")) clearInterval(relogio);
    else if (falta === 0) desenharDiaria();
  };
  clearInterval(relogio);
  relogio = window.setInterval(mostrar, 1000);
  requestAnimationFrame(mostrar);
  return el("p", { classe: "apoio" }, t.diaria.proximaEm, " ", caixa);
}

function painelFinal(hoje: ReturnType<typeof hojeNoDesafio>): HTMLElement {
  const total = estatisticaDiaria();
  const sequencia = sequenciaViva(total, hoje.dia);
  const maior = Math.max(1, ...total.distribuicao);
  const dado = (nome: string, valor: string | number) => el("div", {}, el("dt", {}, nome), el("dd", {}, valor));
  const botao = el("button", { classe: "botao", id: "compartilhar" }, t.diaria.compartilhar);
  botao.onclick = () => compartilhar(textoParaCompartilhar(hoje.dia, hoje.palpites, hoje.acertou, sequencia), botao);
  return el(
    "section",
    { classe: "dia-final", "aria-live": "polite" },
    el(
      "h2",
      { id: "dia-resultado" },
      hoje.acertou ? t.diaria.acertou(hoje.palpites.length) : t.diaria.era(pais(hoje.codigo).nome),
    ),
    el("p", {}, pegar(TEXTOS.historias, hoje.codigo).curiosidade),
    el(
      "div",
      { classe: "dia-acoes" },
      botao,
      el(
        "button",
        { classe: "botao claro", id: "ficha-do-dia", onclick: () => abrirPais(hoje.codigo) },
        t.comparar.verFicha,
      ),
      contagem(hoje.dia),
    ),
    el(
      "dl",
      { classe: "placar" },
      dado(t.diaria.jogos, total.jogos),
      dado(t.diaria.vitorias, `${total.jogos ? Math.round((total.vitorias / total.jogos) * 100) : 0}%`),
      dado(t.diaria.sequencia, sequencia),
      dado(t.diaria.melhor, total.melhor),
    ),
    el(
      "ol",
      { classe: "distribuicao", "aria-label": t.diaria.distribuicao },
      total.distribuicao.map((n, i) =>
        el(
          "li",
          { classe: hoje.acertou && i === hoje.palpites.length - 1 ? "hoje" : "" },
          el("span", {}, i + 1),
          el("i", { style: `--parte:${n / maior}` }),
          el("strong", {}, n),
        ),
      ),
    ),
  );
}

export function desenharDiaria() {
  const hoje = hojeNoDesafio();
  const ordem = porTamanho(hoje.codigo);
  const quadro = coberta(hoje.codigo, hoje.acabou ? t.bandeiraDe(pais(hoje.codigo).nome) : t.diaria.escondida);
  quadro.mostrar(ordem.slice(0, partesVisiveis(ordem.length, Math.min(hoje.palpites.length + 1, PALPITES))));
  if (hoje.acabou) quadro.descobrir();

  const recado = el("p", { classe: "recado", role: "alert" });
  const { raiz: busca, campo } = buscaDePais({
    soPaises: true,
    id: "palpite",
    rotulo: t.jogo.nomeDoLugar,
    dica: t.jogo.nomeDoLugar,
    noFormulario: true,
  });
  const forma = el("form", { classe: "palpitar" }, busca, el("button", { classe: "botao" }, t.diaria.palpitar));
  forma.onsubmit = (e) => {
    e.preventDefault();
    const escolhido = paisDigitado(campo.value);
    if (!campo.value.trim()) return;
    if (!escolhido) recado.textContent = t.diaria.naoAchei;
    else if (hoje.palpites.includes(escolhido.codigo)) recado.textContent = t.diaria.repetido;
    else palpitar(hoje.dia, [...hoje.palpites, escolhido.codigo]);
  };

  porId("diaria").replaceChildren(
    el(
      "div",
      { classe: "cabeca" },
      el("h1", {}, t.diaria.titulo(numeroDoDesafio(hoje.dia))),
      el("p", { classe: "apoio" }, t.diaria.regra(PALPITES)),
    ),
    el(
      "div",
      { classe: "dia" },
      quadro.elemento,
      el(
        "div",
        { classe: "dia-lado" },
        !hoje.acabou && el("p", { classe: "dia-conta" }, t.diaria.palpite(hoje.palpites.length + 1, PALPITES)),
        !hoje.acabou && forma,
        recado,
        el(
          "ol",
          { classe: "palpites", "aria-label": t.diaria.seusPalpites },
          hoje.palpites.map((c) => linhaDoPalpite(c, hoje.codigo)),
        ),
        hoje.acabou && painelFinal(hoje),
      ),
    ),
  );
  if (!hoje.acabou && hoje.palpites.length && !noToque()) campo.focus({ preventScroll: true });
}

function palpitar(dia: number, palpites: string[]) {
  // Se virou o dia com a página aberta, o palpite não vale para a bandeira nova.
  if (diaDoDesafio(Date.now()) !== dia) return desenharDiaria();
  salvar("atlas-dia", { dia, palpites } satisfies Estado);
  const acertou = palpites.at(-1) === codigoDoDia(dia, CODIGOS);
  if (acertou || palpites.length >= PALPITES) {
    salvar("atlas-dia-total", somarResultado(estatisticaDiaria(), dia, palpites.length, acertou));
  }
  desenharDiaria();
}
