// Mede todas as telas, do celular ao monitor grande: nada grudado, nada para fora, nada pequeno demais.
import type { Page } from "@playwright/test";
import { expect, sobraDeLargura, test } from "./apoio";

const TELAS = [
  "inicio",
  "explorar",
  "guia",
  "curiosidades",
  "ranking",
  "valendo",
  "diaria",
  "comparar",
  "privacidade",
  "termos",
];
const MODOS = [
  "opcoes",
  "digitar",
  "completar",
  "distorcida",
  "localizar",
  "apontado",
  "parte",
  "montar",
  "vexilologia",
];
test.use({ contextOptions: { reducedMotion: "reduce" } });

const problemas = (page: Page) =>
  page.evaluate(() => {
    const achados: string[] = [];
    const nome = (e: Element) =>
      `${e.tagName.toLowerCase()}${e.id ? `#${e.id}` : e.className ? `.${String(e.className).split(" ")[0]}` : ""}`;
    const raiz = document.querySelector("dialog[open]") ?? document.body;
    const visiveis = [...raiz.querySelectorAll<HTMLElement>("*")].filter((e) => {
      const r = e.getBoundingClientRect();
      return !(e instanceof SVGElement) && r.width > 1 && r.height > 1 && getComputedStyle(e).visibility !== "hidden";
    });
    const cartoes = visiveis.filter((e) => {
      const s = getComputedStyle(e);
      const r = e.getBoundingClientRect();
      const solto = /absolute|fixed|sticky/.test(s.position) || e.tagName === "LI";
      return (
        !solto &&
        Number.parseFloat(s.borderTopLeftRadius) >= 10 &&
        s.backgroundColor !== "rgba(0, 0, 0, 0)" &&
        r.height > 60 &&
        r.width > 90
      );
    });
    if (!cartoes.length && !raiz.querySelector(".quadro, .abertura"))
      achados.push("nenhum cartão encontrado: o teste não mediu nada");
    cartoes.forEach((a, i) => {
      for (const b of cartoes.slice(i + 1)) {
        if (a.contains(b) || b.contains(a)) continue;
        const [x, y] = [a.getBoundingClientRect(), b.getBoundingClientRect()];
        const vao = Math.max(x.left - y.right, y.left - x.right, x.top - y.bottom, y.top - x.bottom);
        if (vao < 8) achados.push(`${nome(a)} grudado em ${nome(b)}: ${Math.round(vao)}px`);
      }
      // Imagem cortada pela moldura, ou texto que passa da borda do cartão
      if (getComputedStyle(a).overflowX !== "visible") return;
      const r = a.getBoundingClientRect();
      for (const f of a.querySelectorAll<HTMLElement>("p, h2, h3, td, th, button, input, img")) {
        const q = f.getBoundingClientRect();
        if (q.width && !f.closest(".duplas, .filtros, .so-leitor") && (q.right > r.right + 1 || q.left < r.left - 1))
          achados.push(`${nome(f)} sai de ${nome(a)}`);
      }
    });
    for (const img of raiz.querySelectorAll<HTMLElement>(".moldura img")) {
      const [q, r] = [img.getBoundingClientRect(), (img.parentElement as HTMLElement).getBoundingClientRect()];
      if (q.width && q.height > r.height + 1)
        achados.push(`bandeira cortada em ${nome(img.parentElement as HTMLElement)}`);
    }
    for (const e of visiveis) {
      const s = getComputedStyle(e);
      const temTexto = [...e.childNodes].some((n) => n.nodeType === Node.TEXT_NODE && n.textContent?.trim());
      if (temTexto && Number.parseFloat(s.fontSize) < 12) achados.push(`letra miúda em ${nome(e)}: ${s.fontSize}`);
      if (e.tagName === "BUTTON" && s.display !== "inline" && e.getBoundingClientRect().height < 28)
        achados.push(`${nome(e)} pequeno para clicar`);
      if (e.tagName === "SELECT" || e.hasAttribute("list")) achados.push(`${nome(e)} usa a lista do navegador`);
    }
    return [...new Set(achados)];
  });

for (const [largura, altura] of [
  [360, 740],
  [768, 1024],
  [1024, 768],
  [1366, 768],
  [1920, 1080],
] as const) {
  test(`${largura} de largura: todas as telas e modos inteiros no lugar`, async ({ page }) => {
    await page.setViewportSize({ width: largura, height: altura });
    const conferir = async (onde: string) => {
      expect.soft(await problemas(page), onde).toEqual([]);
      expect.soft(await sobraDeLargura(page), `${onde} passa da largura`).toBe(0);
    };
    await page.goto("/");
    for (const tela of TELAS) {
      await page.goto(`/#/${tela}`);
      await expect(page.locator(`#${tela} h1`)).toBeVisible();
      await conferir(tela);
    }
    // Duas bandeiras sem dica entre elas, e uma bem mais comprida que a outra
    await page.goto("/#/comparar");
    await page.locator("#lado-a").fill("bosnia");
    await page.locator("#lado-a").press("Enter");
    await conferir("comparar sem dica");
    for (const modo of MODOS) {
      await page.locator(`[data-modo=${modo}]`).click();
      await expect(page.locator("#pergunta, #jogo h2").first()).toBeVisible();
      await conferir(modo);
    }
    // No meio de uma partida aparece o botão de voltar a ela
    await page.locator("[data-modo=opcoes]").click();
    await page.locator("[data-tela=guia]").click();
    await conferir("guia com partida aberta");
    await page.goto("/#/inicio");
    await page.locator("#busca-mapa").fill("bosnia");
    await page.locator("#busca-mapa").press("Enter");
    for (const aba of await page.locator("#janela .aba").all()) {
      await aba.click();
      await conferir(`ficha, aba ${await aba.innerText()}`);
    }
  });
}
