// Duas bandeiras lado a lado ou uma por cima da outra, com o jeito de separar as que se confundem.
import { DUPLAS, familiasDe, GEOGRAFIA, PAISES, PROPORCOES, pais, pegar, TEXTOS } from "../base/dados";
import { animar, el, noToque, porId, svg } from "../base/dom";
import { numero, t } from "../base/idioma";
import { embaralhar, sortear } from "../base/sorteio";
import { bandeira } from "../pecas/bandeira";
import { buscaDePais } from "../pecas/busca";
import { ICONES } from "../pecas/desenhos";
import { abrirPais } from "../pecas/ficha";

let [a, b] = [DUPLAS[0]?.a ?? "td", DUPLAS[0]?.b ?? "ro"];

let todasAbertas = false; // mostrar as 24 duplas ou só as primeiras

const duplaDe = (x: string, y: string) => DUPLAS.find((d) => (d.a === x && d.b === y) || (d.a === y && d.b === x));

// A cortina: a segunda bandeira por cima da primeira, cortada onde o controle estiver.
function cortina(): HTMLElement {
  const deCima = bandeira(b, "de-cima", "");
  const quadro = el(
    "div",
    // O quadro tem a forma da bandeira mais comprida. A outra fica centralizada, sem esticar.
    { classe: "cortina-quadro", style: `aspect-ratio:${Math.max(pegar(PROPORCOES, a), pegar(PROPORCOES, b))}` },
    bandeira(a, "", ""),
    deCima,
    el("span", { classe: "cortina-linha" }),
  );
  const controle = el("input", {
    type: "range",
    min: 0,
    max: 100,
    value: 50,
    "aria-label": t.comparar.cortinaRotulo(pais(a).nome, pais(b).nome),
  });
  const mover = () => quadro.style.setProperty("--corte", `${controle.value}%`);
  controle.oninput = mover;
  mover();
  return el(
    "div",
    { classe: "cortina" },
    quadro,
    controle,
    el("div", { classe: "cortina-nomes" }, el("span", {}, pais(a).nome), el("span", {}, pais(b).nome)),
  );
}

// A proporção do desenho, como 2:3. As contas de fração cobrem todas as bandeiras do atlas.
function proporcao(codigo: string): string {
  const p = pegar(PROPORCOES, codigo);
  for (let altura = 1; altura <= 40; altura++) {
    const largura = Math.round(p * altura);
    if (Math.abs(largura / altura - p) < 0.004) return `${altura}:${largura}`;
  }
  return numero(p, 2);
}

function tabela(): HTMLElement {
  const linha = (nome: string, valor: (c: string) => string) =>
    el("tr", {}, el("th", { scope: "row" }, nome), el("td", {}, valor(a)), el("td", {}, valor(b)));
  return el(
    "table",
    { classe: "comparativo" },
    el(
      "thead",
      {},
      el(
        "tr",
        {},
        el("td"),
        [a, b].map((c) => el("th", { scope: "col" }, pais(c).nome)),
      ),
    ),
    el(
      "tbody",
      {},
      linha(t.ficha.continente, (c) => t.continentes[pais(c).continente]),
      linha(t.ficha.capital, (c) => pegar(TEXTOS.paises, c).capital),
      linha(t.comparar.proporcao, proporcao),
      linha(
        t.comparar.familias,
        (c) =>
          familiasDe(c)
            .map((f) => f.nome)
            .join(", ") || t.comparar.nenhuma,
      ),
      linha(t.ficha.area, (c) => `${numero(pegar(GEOGRAFIA, c).area)} km²`),
    ),
  );
}

// Um teste rápido, sem pontos: aparece uma das duas e a pessoa diz qual é.
function teste(): HTMLElement {
  let seguidas = 0;
  const caixa = el("section", { classe: "teste-dupla" });
  const nova = () => {
    const certa = sortear([a, b]);
    const recado = el("p", { role: "status" }, seguidas ? t.jogo.seguidasAgora(seguidas) : t.comparar.testeRegra);
    const botoes = embaralhar([a, b]).map((codigo) =>
      el(
        "button",
        {
          classe: "botao claro",
          onclick: () => {
            const acertou = codigo === certa;
            seguidas = acertou ? seguidas + 1 : 0;
            for (const x of botoes) x.disabled = true;
            recado.replaceChildren(
              svg((acertou ? ICONES.certo : ICONES.errado) ?? ""),
              acertou ? t.jogo.acertou : t.jogo.era(pais(certa).nome),
            );
            animar(caixa, acertou ? "pulo" : "tremer");
            const seguir = el("button", { classe: "botao", onclick: nova }, t.jogo.proxima);
            lado.append(seguir);
            seguir.focus({ preventScroll: true });
          },
        },
        pais(codigo).nome,
      ),
    );
    const lado = el(
      "div",
      { classe: "teste-lado" },
      el("h2", {}, t.comparar.teste),
      el("div", { classe: "dia-acoes" }, botoes),
      recado,
    );
    caixa.replaceChildren(bandeira(certa, "", t.jogo.identificar), lado);
  };
  nova();
  return caixa;
}

export function compararPaises(x: string, y: string) {
  [a, b] = [x, y];
  desenharComparar();
}

export function desenharComparar() {
  const lado = (id: string, codigo: string, trocar: (c: string) => void) =>
    el(
      "div",
      { classe: "lado" },
      buscaDePais({
        id,
        rotulo: t.comparar.escolha,
        valor: codigo,
        comBandeira: true,
        aoEscolher: (c) => {
          trocar(c);
          desenharComparar();
          if (!noToque()) porId(id).focus();
        },
      }).raiz,
      el("div", { classe: "moldura" }, bandeira(codigo, "grande")),
      el("button", { classe: "botao claro pequeno", onclick: () => abrirPais(codigo) }, t.comparar.verFicha),
    );
  const dupla = duplaDe(a, b);
  porId("comparar").replaceChildren(
    el(
      "div",
      { classe: "abertura" },
      el("div", {}, el("h1", {}, t.paginas.comparar), el("p", { classe: "apoio" }, t.comparar.explica)),
      el(
        "button",
        {
          classe: "botao claro",
          id: "sortear-dupla",
          onclick: () => {
            const [x, y] = embaralhar(PAISES);
            if (x && y) compararPaises(x.codigo, y.codigo);
          },
        },
        t.comparar.sortear,
      ),
    ),
    el(
      "div",
      { classe: `duplas ${todasAbertas ? "abertas" : ""}` },
      DUPLAS.map((d) =>
        el(
          "button",
          { classe: "filtro dupla", "aria-pressed": String(d === dupla), onclick: () => compararPaises(d.a, d.b) },
          bandeira(d.a, "", ""),
          bandeira(d.b, "", ""),
          `${pais(d.a).nome} ${t.comparar.e} ${pais(d.b).nome}`,
        ),
      ),
      el(
        "button",
        {
          classe: "filtro",
          id: "todas-duplas",
          "aria-expanded": String(todasAbertas),
          onclick: () => {
            todasAbertas = !todasAbertas;
            desenharComparar();
            porId("todas-duplas").focus({ preventScroll: true });
          },
        },
        todasAbertas ? t.comparar.verMenos : t.comparar.verTodas(DUPLAS.length),
      ),
    ),
    // Escolher de um lado o país que já está no outro troca os dois de lugar.
    el(
      "div",
      { classe: "lados" },
      lado("lado-a", a, (c) => {
        if (c === b) b = a;
        a = c;
      }),
      lado("lado-b", b, (c) => {
        if (c === a) a = b;
        b = c;
      }),
    ),
    ...(dupla ? [el("p", { classe: "sabia" }, el("strong", {}, t.comparar.comoSeparar), ` ${dupla.texto}`)] : []),
    el("div", { classe: "comparar-baixo" }, cortina(), el("div", { classe: "comparar-tabela" }, tabela())),
    teste(),
  );
}
