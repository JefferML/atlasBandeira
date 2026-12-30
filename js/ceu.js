// Mapa das estrelas da bandeira do Brasil: tocar em uma mostra o estado e a constelação.
function ceuDoBrasil() {
  const { constelacoes, estrelas } = window.CEU;
  const RAIO = [0, 27, 23, 19, 16, 13]; // tamanho 1 é a maior
  const estrela = ({ x, y, tamanho }) => Array.from({ length: 10 }, (_, i) => {
    const a = (i * Math.PI) / 5 - Math.PI / 2, r = RAIO[tamanho] * (i % 2 ? 0.45 : 1.25);
    return `${(x + r * Math.cos(a)).toFixed(1)},${(y + r * Math.sin(a)).toFixed(1)}`;
  }).join(" ");
  const globo = svg(`<svg viewBox="-745 -745 1490 1490" role="group" aria-label="Globo da bandeira do Brasil">
    <defs><clipPath id="ceu-corte"><circle r="735"/></clipPath></defs><circle r="735" class="ceu-fundo"/>
    <path class="ceu-faixa" clip-path="url(#ceu-corte)" d="m-2205 1470a1785 1785 0 0 1 3570 0h-105a1680 1680 0 1 0 -3360 0z"/>
    ${estrelas.map((e, i) => `<g class="estrela" data-i="${i}" tabindex="0" role="button" aria-label="${e.estado}: ${e.estrela}">
      <circle cx="${e.x}" cy="${e.y}" r="44"/><polygon points="${estrela(e)}"/></g>`).join("")}</svg>`, "ceu-globo");
  const legenda = el("div", { classe: "ceu-legenda", "aria-live": "polite" });
  const botoes = el("div", { classe: "ceu-constelacoes" });
  const pontos = [...globo.querySelectorAll(".estrela")];

  function mostrar(sigla, indice = -1) {
    pontos.forEach((p, i) => {
      p.classList.toggle("acesa", estrelas[i].constelacao === sigla);
      p.classList.toggle("escolhida", i === indice);
    });
    [...botoes.children].forEach((b) => b.setAttribute("aria-pressed", b.dataset.sigla === sigla));
    const [nome, texto] = constelacoes[sigla], daqui = estrelas.filter((e) => e.constelacao === sigla);
    legenda.replaceChildren(indice >= 0
      ? el("p", {}, el("strong", {}, estrelas[indice].estado), `: ${estrelas[indice].estrela}.`)
      : el("p", {}, el("strong", {}, nome), `: ${daqui.map((e) => e.estado).join(", ")}.`), el("p", {}, texto));
  }
  botoes.append(...Object.entries(constelacoes).map(([sigla, [nome]]) => {
    const b = el("button", { classe: "filtro", onclick: () => mostrar(sigla) }, nome);
    b.dataset.sigla = sigla;
    return b;
  }));
  pontos.forEach((p, i) => {
    p.onclick = () => mostrar(estrelas[i].constelacao, i);
    p.onkeydown = (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); p.onclick(); } };
  });
  mostrar("Cru");
  return el("div", { classe: "ceu" }, globo,
    el("div", {}, el("p", { classe: "apoio" }, "Toque em uma estrela ou escolha uma constelação."), legenda, botoes));
}
