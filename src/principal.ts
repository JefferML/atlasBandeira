// Ponto de partida: monta o cabeçalho e a barra lateral e abre a primeira tela.
import { carregarOResto, PAISES, TERRITORIOS, TODA_TERRA } from "./base/dados";
import { el, porId, svg } from "./base/dom";
import { idioma, t, trocarIdioma } from "./base/idioma";
import {
  aoAtualizarLateral,
  irPara,
  mostrarTela,
  moverRota,
  naTela,
  registrarTela,
  TELAS,
  type Tela,
} from "./base/navegacao";
import { Progresso } from "./base/progresso";
import { SITE } from "./base/site";
import { aoMudarNoAparelho, temaAtual, trocarTema } from "./base/tema";
import { chaveDoRecorde, type Modo, PESOS } from "./jogo/modos";
import { jogar, partida } from "./jogo/partida";
import { ligarTeclas } from "./jogo/respostas";
import { soltarMarca } from "./pecas/andorinhas";
import { ICONES, traco } from "./pecas/desenhos";
import { prepararJanela } from "./pecas/janela";
import { ITENS, type Item, PAGINAS } from "./pecas/menu";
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
import type { Continente, Pais } from "./tipos";

const SOL = traco(
  "M12 8a4 4 0 1 1 0 8 4 4 0 0 1 0-8zM12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.4 1.4M17.6 17.6L19 19M5 19l1.4-1.4M17.6 6.4L19 5",
);
const LUA = traco("M20 14.5A8.5 8.5 0 0 1 9.5 4 8.5 8.5 0 1 0 20 14.5z");

registrarTela("inicio", desenharInicio);
registrarTela("explorar", () => abrirExplorar());
registrarTela("guia", () => abrirGuia());
registrarTela("curiosidades", () => abrirCuriosidades());
registrarTela("comparar", desenharComparar);
registrarTela("ranking", desenharRanking);
registrarTela("privacidade", () => desenharDocumento("privacidade"));
registrarTela("termos", () => desenharDocumento("termos"));
registrarTela("diaria", desenharDiaria);
registrarTela("valendo", desenharValendo);

function legendaDoModo(id: Item): string {
  if (id === "diaria") {
    const { dia, acabou } = hojeNoDesafio();
    return acabou ? t.lateral.diaFeito : `#${numeroDoDesafio(dia)}`;
  }
  if (id === "revisao") {
    const n = Progresso.pendentes().length;
    return n ? t.lateral.paraHoje(n) : t.lateral.nadaHoje;
  }
  const { pontos } = Progresso.recorde(id === "valendo" ? id : chaveDoRecorde(id, partida.grupo));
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
  const linhaDeProgresso = (nome: string, daqui: Pais[], aoClicar: () => void) => {
    const feitos = daqui.filter((p) => certos.has(p.codigo)).length;
    return el(
      "button",
      { classe: "continente", onclick: aoClicar },
      el("span", {}, nome),
      el("span", { classe: "conta" }, t.ficha.contagem(feitos, daqui.length)),
      el("span", { classe: "trilho" }, el("i", { style: `width:${(feitos / daqui.length) * 100}%` })),
    );
  };
  porId("continentes").replaceChildren(
    el("h2", { classe: "titulo-lateral" }, t.lateral.progresso),
    ...(Object.keys(t.continentes) as Continente[]).map((id) =>
      linhaDeProgresso(
        t.continentes[id],
        PAISES.filter((p) => p.continente === id),
        () => {
          irPara("inicio");
          Mapa.focar(id);
        },
      ),
    ),
    linhaDeProgresso(t.territorios, TERRITORIOS, () => {
      abrirCuriosidades("territorios");
      mostrarTela("curiosidades");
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
        { classe: "aba-pagina", "data-tela": id, onclick: () => irPara(id as Tela) },
        svg(traco(forma)),
        t.paginas[id as keyof typeof PAGINAS],
      ),
    ),
    el("i", { classe: "rota sumida", "aria-hidden": "true" }),
  );
  porId("nav-modos").append(
    ...ITENS.map((id) =>
      el(
        "button",
        {
          classe: "item-modo",
          "data-modo": id,
          onclick: () => (id === "diaria" || id === "valendo" ? irPara(id) : jogar(id)),
        },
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
  porId("voltar-partida").onclick = () => mostrarTela("jogo", partida.modo);
  new ResizeObserver(moverRota).observe(porId("nav-paginas"));
  const aoRolar = () => document.documentElement.classList.toggle("rolou", scrollY > 8);
  addEventListener("scroll", aoRolar, { passive: true });
  porId("marca").onclick = () => {
    irPara("inicio");
    soltarMarca();
  };
}

montarPagina();
prepararJanela();
ligarSetas();
ligarTeclas(() => (naTela("jogo") ? porId("jogo") : naTela("valendo") ? porId("valendo") : null));

// O endereço manda: vale para o link colado, para o botão voltar e para os links do rodapé.
function seguirEndereco() {
  const lugar = location.hash.replace(/^#\/?/, "");
  if (lugar in PESOS) return jogar(lugar as Modo);
  const tela = TELAS.find((nome) => nome === lugar && nome !== "jogo" && nome !== "inicio");
  if (!tela && lugar) history.replaceState(null, "", location.pathname); // endereço que não existe vira o do mapa
  irPara(tela ?? "inicio");
}
window.addEventListener("hashchange", seguirEndereco);

// A página pré-desenhada sai quando a de verdade está pronta por baixo. O mapa não espera os contornos nem
// os textos longos, que pesam e chegam logo em seguida; até lá, a página não aceita clique. As outras telas esperam,
// e também o mapa de quem já fez a bandeira do dia: embaixo dele aparece a curiosidade dela.
const abertura = porId("abertura");
let saida = 0;
function revelar() {
  seguirEndereco();
  document.body.classList.remove("carregando");
  abertura.classList.add("saindo");
  saida = window.setTimeout(() => abertura.remove(), 260);
}
const resto = carregarOResto();
document.body.inert = true;
const noMapa = (!location.hash || location.hash === "#/inicio") && !hojeNoDesafio().acabou;
try {
  if (noMapa) revelar();
  await resto;
  document.body.inert = false;
  if (!noMapa) revelar();
} catch {
  // A queda pode vir antes de a pré-desenhada terminar de sair: sem isto, o aviso sumiria junto com ela.
  clearTimeout(saida);
  document.body.inert = false;
  document.body.classList.add("carregando");
  abertura.classList.remove("saindo");
  document.body.prepend(abertura);
  porId("abertura-aviso").textContent = t.naoAbriu;
}
