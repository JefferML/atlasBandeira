// Ponto de partida: monta o cabeçalho e a barra lateral e abre a primeira tela.
import "@fontsource/b612/400.css";
import "@fontsource/b612/700.css";
import "@fontsource-variable/source-serif-4/wght.css";
import "@fontsource-variable/source-serif-4/wght-italic.css";
import "./estilo.css";
import { carregarRecortes, PAISES, TODA_TERRA } from "./base/dados";
import { el, porId, svg } from "./base/dom";
import { idioma, t, trocarIdioma } from "./base/idioma";
import {
  aoAtualizarLateral,
  atualizarLateral,
  irPara,
  mostrarTela,
  naTela,
  registrarTela,
  TELAS,
  type Tela,
} from "./base/navegacao";
import { Progresso } from "./base/progresso";
import { SITE } from "./base/site";
import { aoMudarNoAparelho, temaAtual, trocarTema } from "./base/tema";
import { type Modo, PESOS } from "./jogo/modos";
import { jogar, partida } from "./jogo/partida";
import { ligarTeclas } from "./jogo/respostas";
import { ICONES, traco } from "./pecas/desenhos";
import { prepararJanela } from "./pecas/janela";
import { numeroDoDesafio } from "./regras/diaria";
import { desenharComparar } from "./telas/comparar";
import { abrirCuriosidades } from "./telas/curiosidades";
import { desenharDiaria, hojeNoDesafio } from "./telas/diaria";
import { desenharDocumento } from "./telas/documentos";
import { abrirExplorar, ligarSetas } from "./telas/explorar";
import { abrirGuia } from "./telas/guia";
import { desenharInicio, Mapa } from "./telas/inicio";
import { desenharRanking } from "./telas/ranking";
import { desenharValendo } from "./telas/valendo";
import type { Continente } from "./tipos";

const PAGINAS = {
  inicio: "M9 4L3 6v14l6-2 6 2 6-2V4l-6 2zM9 4v14M15 6v14",
  explorar: "M4 6h11v14H4zM8 3h12v14",
  comparar: "M3 6h7v12H3zM14 6h7v12h-7zM12 3v18",
  guia: "M5 21V4M5 5c5-3 8 3 14 0v9c-6 3-9-3-14 0",
  curiosidades: "M9 18h6M10 21h4M8 15a6 6 0 1 1 8 0z",
  ranking: "M5 20v-7h4v7M10 20V5h4v15M15 20v-10h4v10M3 20h18",
} as const;

const SOL = traco(
  "M12 8a4 4 0 1 1 0 8 4 4 0 0 1 0-8zM12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.4 1.4M17.6 17.6L19 19M5 19l1.4-1.4M17.6 6.4L19 5",
);
const LUA = traco("M20 14.5A8.5 8.5 0 0 1 9.5 4 8.5 8.5 0 1 0 20 14.5z");

registrarTela("inicio", desenharInicio);
registrarTela("explorar", () => abrirExplorar());
registrarTela("guia", () => abrirGuia());
registrarTela("curiosidades", abrirCuriosidades);
registrarTela("comparar", desenharComparar);
registrarTela("ranking", desenharRanking);
registrarTela("privacidade", () => desenharDocumento("privacidade"));
registrarTela("termos", () => desenharDocumento("termos"));
registrarTela("diaria", desenharDiaria);
registrarTela("valendo", desenharValendo);

// A barra lateral junta os dois modos com tela própria e os que rodam na partida local.
type Item = "diaria" | "valendo" | Modo;
const ITENS: Item[] = ["diaria", "valendo", ...(Object.keys(PESOS) as Modo[])];

function legendaDoModo(id: Item): string {
  if (id === "diaria") {
    const { dia, acabou } = hojeNoDesafio();
    return acabou ? t.lateral.diaFeito : `#${numeroDoDesafio(dia)}`;
  }
  if (id === "revisao") {
    const n = Progresso.pendentes().length;
    return n ? t.lateral.paraHoje(n) : t.lateral.nadaHoje;
  }
  const { pontos } = Progresso.recorde(id);
  return pontos ? t.lateral.recorde(pontos) : t.modos[id][1];
}

aoAtualizarLateral(() => {
  for (const b of document.querySelectorAll<HTMLElement>("#nav-modos button")) {
    const id = b.dataset.modo as Item;
    const atual = id === "diaria" || id === "valendo" ? naTela(id) : naTela("jogo") && id === partida.modo;
    b.setAttribute("aria-current", atual ? "page" : "false");
    const legenda = b.querySelector("small");
    if (legenda) legenda.textContent = legendaDoModo(id);
  }
  const voltar = porId("voltar-partida");
  voltar.hidden = naTela("jogo") || !partida.ativa || !partida.acertos;
  voltar.textContent = t.lateral.voltar(partida.acertos);

  const certos = new Set(Progresso.acertados());
  porId("continentes").replaceChildren(
    el("h2", {}, t.lateral.progresso),
    ...(Object.keys(t.continentes) as Continente[]).map((id) => {
      const daqui = PAISES.filter((p) => p.continente === id);
      const feitos = daqui.filter((p) => certos.has(p.codigo)).length;
      return el(
        "button",
        {
          classe: "continente",
          onclick: () => {
            irPara("inicio");
            Mapa.focar(id);
          },
        },
        el("span", {}, t.continentes[id]),
        el("span", { classe: "conta" }, t.ficha.contagem(feitos, daqui.length)),
        el("span", { classe: "trilho" }, el("i", { style: `width:${(feitos / daqui.length) * 100}%` })),
      );
    }),
  );
});

function montarPagina() {
  document.documentElement.lang = idioma === "pt" ? "pt-BR" : "en";
  document.title = t.titulo;
  porId("marca-nome").textContent = t.titulo;
  porId("pular").textContent = t.pular;
  porId("titulo-modos").textContent = t.lateral.jogar;
  porId("nav-paginas").setAttribute("aria-label", t.lateral.paginas);
  porId("nav-modos").setAttribute("aria-label", t.lateral.modos);
  document.getElementById("terra")?.setAttribute("d", TODA_TERRA);

  porId("nav-paginas").append(
    ...Object.entries(PAGINAS).map(([id, forma]) =>
      el(
        "button",
        { "data-tela": id, onclick: () => irPara(id as Tela) },
        svg(traco(forma)),
        t.paginas[id as keyof typeof PAGINAS],
      ),
    ),
  );
  porId("nav-modos").append(
    ...ITENS.map((id) =>
      el(
        "button",
        { "data-modo": id, onclick: () => (id === "diaria" || id === "valendo" ? irPara(id) : jogar(id)) },
        svg(ICONES[id] ?? "", "modo-icone"),
        el("span", {}, t.modos[id][0], el("small", {})),
      ),
    ),
  );
  const outro = idioma === "pt" ? "en" : "pt";
  const trocar = porId("idioma");
  trocar.textContent = outro.toUpperCase();
  // O nome lido em voz alta começa pelo que está escrito no botão.
  trocar.setAttribute("aria-label", `${outro.toUpperCase()}: ${t.trocarIdioma}`);
  trocar.onclick = () => trocarIdioma(outro);

  const tema = porId("tema");
  const mostrarTema = () => {
    const outroTema = temaAtual() === "claro" ? "escuro" : "claro";
    tema.replaceChildren(svg(outroTema === "escuro" ? LUA : SOL));
    tema.setAttribute("aria-label", t.tema[outroTema]);
    tema.title = t.tema[outroTema];
  };
  tema.onclick = () => {
    trocarTema();
    mostrarTema();
  };
  aoMudarNoAparelho(mostrarTema);
  mostrarTema();

  porId("rodape").append(
    el("p", {}, t.rodape.feitoPor),
    el(
      "nav",
      { "aria-label": t.rodape.rotulo },
      el("a", { href: "#/privacidade" }, t.paginas.privacidade),
      el("a", { href: "#/termos" }, t.paginas.termos),
      el("a", { href: SITE.repositorio, rel: "noopener" }, t.rodape.codigo),
    ),
  );
  porId("voltar-partida").onclick = () => mostrarTela("jogo");
  porId("marca").onclick = () => irPara("inicio");
}

montarPagina();
prepararJanela();
ligarSetas();
ligarTeclas(() => (naTela("jogo") ? porId("jogo") : naTela("valendo") ? porId("valendo") : null));

// O endereço pode abrir direto em uma tela, como /#/diaria: é o link que vai junto ao compartilhar.
const telaDoEndereco = () => TELAS.find((tela) => tela !== "jogo" && `#/${tela}` === location.hash);
window.addEventListener("hashchange", () => {
  const tela = telaDoEndereco();
  if (tela) irPara(tela);
});

// O mapa aparece assim que pode. A página só aceita clique quando os contornos chegam, logo em seguida:
// uma ficha aberta antes disso viria sem as partes. Quem abre um link direto espera os dois.
const pedida = telaDoEndereco();
const abrir = (tela: Tela) => {
  irPara(tela);
  atualizarLateral();
  document.body.classList.remove("carregando");
};
document.body.inert = true;
if (!pedida) abrir("inicio");
try {
  await carregarRecortes();
  document.body.inert = false;
  if (pedida) abrir(pedida);
  porId("abertura").remove();
} catch {
  document.body.classList.add("carregando", "falhou");
  document.body.inert = false;
  porId("abertura-aviso").textContent = t.naoAbriu;
}
