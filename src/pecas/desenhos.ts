// Ícones e ilustrações em SVG, todos feitos para este projeto.
export const traco = (d: string) => `<svg viewBox="0 0 24 24" aria-hidden="true" class="icone"><path d="${d}"/></svg>`;
export const ICONES: Record<string, string> = {
  opcoes: traco("M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z"),
  digitar: traco("M3 7h18v10H3zM7 11h.01M11 11h.01M15 11h.01M8 14h8"),
  completar: traco("M3 18h4M10 18h4M17 18h4M5 13l0-6M12 13V7h3"),
  distorcida: traco("M12 3v18M9 7L3 17h6zM15 7l6 10h-6z"),
  localizar: traco("M12 21s-7-6.2-7-11a7 7 0 0 1 14 0c0 4.8-7 11-7 11zM12 7.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5z"),
  apontado: traco("M9 4L3 6v14l6-2 6 2 6-2V4l-6 2zM10 9.5a2 2 0 1 1 2.5 2c-.4.2-.5.5-.5 1M12 15h.01"),
  vexilologia: traco("M5 21V4M5 5c5-3 8 3 14 0v9c-6 3-9-3-14 0"),
  diaria: traco("M4 6h16v14H4zM4 10h16M8 3v4M16 3v4M12 12.5l.9 1.9 2.1.2-1.6 1.4.5 2-1.9-1-1.9 1 .5-2-1.6-1.4 2.1-.2z"),
  valendo: traco("M8 4h8v6a4 4 0 0 1-8 0zM8 6H4c0 3 1.5 5 4 5M16 6h4c0 3-1.5 5-4 5M12 14v4M8 20h8"),
  parte: traco("M4 5h16v14H4zM4 12h16M12 5v7"),
  montar: traco("M3 4h8v7H3zM13 4h8v7h-8zM3 13h8v7H3zM17 13v7M13.5 16.5h7"),
  comparar: traco("M3 6h7v12H3zM14 6h7v12h-7zM12 3v18"),
  revisao: traco("M4 12a8 8 0 1 0 3-6.2M4 4v5h5"),
  certo: traco("M5 13l5 5L19 7"),
  errado: traco("M6 6l12 12M18 6L6 18"),
};

// Bandeiras de exemplo, 90 x 60. As classes de cor ficam no style.css.
const quadro = (miolo: string) => `<svg viewBox="0 0 90 60" class="ilustracao" aria-hidden="true">${miolo}</svg>`;
const fundo = '<rect class="c1" width="90" height="60"/>';
const base = '<rect class="neutro" width="90" height="60"/>';
const estrela = (x: number, y: number, r: number, classe: string) => {
  const p = Array.from({ length: 10 }, (_, i) => {
    const raio = i % 2 ? r * 0.4 : r,
      ang = (Math.PI / 5) * i - Math.PI / 2;
    return `${(x + raio * Math.cos(ang)).toFixed(1)},${(y + raio * Math.sin(ang)).toFixed(1)}`;
  });
  return `<polygon class="${classe}" points="${p.join(" ")}"/>`;
};
export const DESENHOS: Record<string, string> = {
  tralha: quadro(`${base}<rect class="c2" width="16" height="60"/>`),
  batente: quadro(`${base}<rect class="c2" x="74" width="16" height="60"/>`),
  campo: quadro(`<rect class="c2" width="90" height="60"/>${estrela(45, 30, 14, "branco")}`),
  cantao: quadro(`${base}<rect class="c2" width="45" height="30"/>`),
  carga: quadro(`${base}${estrela(45, 30, 18, "c2")}`),
  filete: quadro(`${base}<path class="c2" d="M0 22h90v4H0zM0 36h90v4H0z"/><path class="escuro" d="M0 26h90v10H0z"/>`),
  bicolor: quadro(`${fundo}<rect class="c2" y="30" width="90" height="30"/>`),
  tricolor: quadro(
    `${fundo}<rect class="branco" x="30" width="30" height="60"/><rect class="c2" x="60" width="30" height="60"/>`,
  ),
  nordica: quadro(`${fundo}<path class="branco" d="M26 0h12v60H26zM0 24h90v12H0z"/>`),
  aspa: quadro(`${fundo}<path d="M0 0L90 60M90 0L0 60" class="linha-c2"/>`),
  pala: quadro(`${fundo}<rect class="branco" x="22.5" width="45" height="60"/>`),
  triangulo: quadro(
    `${fundo}<rect class="branco" y="30" width="90" height="30"/><path class="c2" d="M0 0l42 30L0 60z"/>`,
  ),
  banda: quadro(`${fundo}<path class="c2" d="M0 0h20l70 46v14H70L0 14z"/>`),
  esquartelada: quadro(`${fundo}<path class="c2" d="M45 0h45v30H45zM0 30h45v30H0z"/>`),
  disco: quadro(`${base}<circle class="c2" cx="45" cy="30" r="17"/>`),
  serrilhada: quadro(`${fundo}<path class="branco" d="M0 0h28l10 6-10 6 10 6-10 6 10 6-10 6 10 6-10 6 10 6-10 6H0z"/>`),
};
