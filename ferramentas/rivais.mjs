// Descobre quais bandeiras podem concorrer em cada distorção e grava src/dados/rivais.json: npm run rivais
// Rode depois de trocar ou acrescentar uma imagem. Usa o Chromium dos testes, com os mesmos filtros que o site aplica.
//
// A ideia: sem cor, Chade e Romênia são a mesma imagem, e a pergunta não teria resposta. Então, para cada distorção,
// cada par de bandeiras recebe uma nota de clareza. Abaixo de 1, não dá para separar as duas, e elas nunca aparecem
// juntas. Entre as que passam, ficam as mais próximas de 1: difíceis, mas com resposta.
import { readFileSync, writeFileSync } from "node:fs";
import { chromium } from "@playwright/test";
import { PARECIDAS } from "../src/regras/parecidas.ts";
import { assinatura } from "./assinatura.ts";

const ler = (arquivo) => JSON.parse(readFileSync(`src/dados/${arquivo}.json`, "utf8")).map((p) => p.codigo);
const PAISES = ler("paises");
// São Martinho usa a bandeira da França e fica fora dos jogos.
const TERRITORIOS = ler("territorios").filter((c) => c !== "mf");
const QUANTOS = { paises: 10, territorios: 6 };

export async function compararBandeiras(pagina, imagens) {
  return pagina.evaluate(async (lista) => {
    const [L, A] = [60, 40]; // toda bandeira vira uma grade deste tamanho
    const LAB = (r, g, b) => {
      const f = (v) => (v > 0.04045 ? ((v + 0.055) / 1.055) ** 2.4 : v / 12.92);
      const [x, y, z] = [f(r / 255), f(g / 255), f(b / 255)];
      const h = (v) => (v > 0.008856 ? Math.cbrt(v) : 7.787 * v + 16 / 116);
      const [X, Y, Z] = [
        h((0.4124 * x + 0.3576 * y + 0.1805 * z) / 0.95047),
        h(0.2126 * x + 0.7152 * y + 0.0722 * z),
        h((0.0193 * x + 0.1192 * y + 0.9505 * z) / 1.08883),
      ];
      return [116 * Y - 16, 500 * (X - Y), 200 * (Y - Z)];
    };
    const longe = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]);
    const tela = Object.assign(document.createElement("canvas"), { width: L, height: A });
    const c = tela.getContext("2d", { willReadFrequently: true });
    c.imageSmoothingQuality = "high";

    function grade(imagem, filtro = "none", espelha = false) {
      // Primeiro o filtro no tamanho em que a pessoa vê, depois a redução.
      const grande = Object.assign(document.createElement("canvas"), { width: 480, height: 320 });
      const g = grande.getContext("2d");
      g.fillStyle = "#dfe7da"; // o fundo que aparece em volta do Nepal
      g.fillRect(0, 0, 480, 320);
      if (espelha) g.setTransform(-1, 0, 0, 1, 480, 0);
      g.filter = filtro;
      g.drawImage(imagem, 0, 0, 480, 320);
      c.drawImage(grande, 0, 0, L, A);
      const d = c.getImageData(0, 0, L, A).data;
      return Array.from({ length: L * A }, (_, i) => LAB(d[i * 4], d[i * 4 + 1], d[i * 4 + 2]));
    }
    // Divide a bandeira em áreas de cor parecida. É o "desenho", sem importar que cor cada área tem.
    function areas(pontos) {
      const contas = new Map();
      for (const p of pontos) {
        const k = p.map((v) => Math.round(v / 8)).join();
        const v = contas.get(k) ?? { p, n: 0 };
        v.n++;
        contas.set(k, v);
      }
      const centros = [];
      for (const { p, n } of [...contas.values()].sort((a, b) => b.n - a.n))
        if (n >= pontos.length * 0.012 && centros.every((q) => longe(p, q) > 14)) centros.push(p);
      return pontos.map((p) => centros.reduce((m, q, i) => (longe(p, q) < longe(p, centros[m]) ? i : m), 0));
    }
    // Quanto do pano muda de área entre dois desenhos, depois de casar as áreas que mais coincidem.
    function diferenca(a, b) {
      const juntas = new Map();
      a.forEach((x, i) => {
        const k = x * 100 + b[i];
        juntas.set(k, (juntas.get(k) ?? 0) + 1);
      });
      const [ua, ub] = [new Set(), new Set()];
      let iguais = 0;
      for (const [k, n] of [...juntas].sort((x, y) => y[1] - x[1])) {
        const [x, y] = [Math.floor(k / 100), k % 100];
        if (ua.has(x) || ub.has(y)) continue;
        ua.add(x);
        ub.add(y);
        iguais += n;
      }
      return 1 - iguais / a.length;
    }
    // Onde o desenho muda de área, com alguma folga: duas bandeiras de três faixas têm quase as mesmas linhas,
    // mesmo que uma faixa seja mais larga.
    function linhas(desenho) {
      let mapa = desenho.map((v, i) => {
        const [x, y] = [i % L, Math.floor(i / L)];
        return (x + 1 < L && desenho[i + 1] !== v) || (y + 1 < A && desenho[i + L] !== v) ? 1 : 0;
      });
      for (let vez = 0; vez < 2; vez++)
        mapa = mapa.map((_, i) => {
          const [x, y] = [i % L, Math.floor(i / L)];
          let [soma, n] = [0, 0];
          for (let dy = -3; dy <= 3; dy++)
            for (let dx = -3; dx <= 3; dx++)
              if (x + dx >= 0 && x + dx < L && y + dy >= 0 && y + dy < A) {
                soma += mapa[i + dy * L + dx];
                n++;
              }
          return soma / n;
        });
      return mapa;
    }
    // Das linhas do desenho, quantas continuam visíveis só com claro e escuro.
    function linhasQueFicam(desenho, tons) {
      let [ficam, total] = [0, 0];
      desenho.forEach((v, i) => {
        const [x, y] = [i % L, Math.floor(i / L)];
        for (const [cabe, passo] of [
          [x > 0 && x + 2 < L, 1],
          [y > 0 && y + 2 < A, L],
        ])
          if (cabe && desenho[i + passo] !== v) {
            total++;
            if (Math.abs(tons[i - passo] - tons[i + 2 * passo]) > 9) ficam++;
          }
      });
      return total ? ficam / total : 0;
    }
    const media = (l) => l.reduce((s, v) => s + v, 0) / l.length;
    const cor = (a, b) => media(a.map((p, i) => longe(p, b[i])));
    // De -1 a 1: 1 quando os dois sobem e descem nos mesmos lugares. "minimo" é a variação que o olho percebe.
    function correlacao(x, y, minimo) {
      const [mx, my] = [media(x), media(y)];
      const [sx, sy] = [x, y].map((l, i) => Math.sqrt(media(l.map((v) => (v - [mx, my][i]) ** 2))));
      return sx < minimo || sy < minimo ? 0 : media(x.map((v, i) => (v - mx) * (y[i] - my))) / (sx * sy);
    }

    const B = [];
    for (const [codigo, url] of lista) {
      const imagem = new Image();
      imagem.src = url;
      await imagem.decode();
      const normal = grade(imagem);
      const cinza = grade(imagem, "grayscale(1)");
      const tons = cinza.map((p) => p[0]);
      const trocada = grade(imagem, "hue-rotate(150deg)");
      const espelho = grade(imagem, "none", true);
      const desenho = areas(normal);
      B.push({
        codigo,
        normal,
        tons,
        espelho,
        borrada: grade(imagem, "blur(10px)"),
        desenho,
        linhas: linhas(desenho),
        // Só vale a distorção que muda a bandeira sem apagar o desenho dela. O Japão espelhado é o próprio Japão,
        // e Bangladesh sem cor é um retângulo liso: o verde e o vermelho viram o mesmo cinza.
        ficam: linhasQueFicam(desenho, tons),
        serve: {
          espelhada: cor(normal, espelho) > 6,
          semCor: linhasQueFicam(desenho, tons) > 0.6 && cor(normal, cinza) > 8,
          desfocada: true,
          coresTrocadas: cor(normal, trocada) > 12,
        },
      });
    }
    // Clareza de cada par em cada distorção: a pior das pistas que sobram para separar as duas.
    const clareza = (a, b) => {
      const base = cor(a.normal, b.normal) / 14;
      const desenho = Math.min(
        diferenca(a.desenho, b.desenho) / 0.28,
        (1 - correlacao(a.linhas, b.linhas, 0.01)) / 0.45,
      );
      const claroEscuro = 1 - correlacao(a.tons, b.tons, 3);
      return {
        espelhada: Math.min(base, cor(a.normal, b.normal) / 20, cor(a.espelho, b.normal) / 20),
        semCor: Math.min(base, desenho, claroEscuro / 0.4),
        desfocada: Math.min(base, cor(a.borrada, b.borrada) / 22),
        coresTrocadas: Math.min(base, desenho, claroEscuro / 0.15),
      };
    };
    return Object.fromEntries(
      B.map((a) => [
        a.codigo,
        {
          serve: a.serve,
          ficam: a.ficam,
          pares: Object.fromEntries(B.filter((b) => b !== a).map((b) => [b.codigo, clareza(a, b)])),
        },
      ]),
    );
  }, imagens);
}

export const EFEITOS = ["espelhada", "semCor", "desfocada", "coresTrocadas"];
export const imagensDe = (codigos) =>
  codigos.map((c) => [c, `data:image/webp;base64,${readFileSync(`public/bandeiras/${c}.webp`, "base64")}`]);

// As que já confundem sem distorção nenhuma ficam fora: Estados Unidos e Libéria borradas viram sorte, não dificuldade.
const confundem = (a, b) => PARECIDAS.some((g) => g.includes(a) && g.includes(b));

export function escolherRivais(tabela, efeito, codigo) {
  const { serve, pares } = tabela[codigo];
  if (!serve[efeito]) return null;
  const mais = (grupo, n) =>
    grupo
      .filter((c) => c !== codigo && pares[c][efeito] >= 1 && !confundem(codigo, c))
      .sort((a, b) => pares[a][efeito] - pares[b][efeito])
      .slice(0, n);
  return [...mais(PAISES, QUANTOS.paises), ...mais(TERRITORIOS, QUANTOS.territorios)];
}

if (process.argv[1]?.endsWith("rivais.mjs")) {
  const navegador = await chromium.launch();
  const pagina = await navegador.newPage();
  const codigos = [...PAISES, ...TERRITORIOS];
  const tabela = await compararBandeiras(pagina, imagensDe(codigos));
  await navegador.close();
  const linhas = [...codigos].sort().map((codigo) => {
    const lista = EFEITOS.map((e) => [e, escolherRivais(tabela, e, codigo)]).filter(([, l]) => l);
    return `    ${JSON.stringify(codigo)}: ${JSON.stringify(Object.fromEntries(lista.map(([e, l]) => [e, l.join(" ")])))}`;
  });
  writeFileSync(
    "src/dados/rivais.json",
    `{\n  "imagens": "${assinatura(codigos)}",\n  "rivais": {\n${linhas.join(",\n")}\n  }\n}\n`,
  );
  if (process.env.TABELA) writeFileSync(process.env.TABELA, JSON.stringify(tabela));
  console.log(`${codigos.length} bandeiras comparadas em ${EFEITOS.length} distorções.`);
}
