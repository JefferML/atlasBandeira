import { CODIGOS, expect, nomeDe, test } from "./apoio";

// Dividido em quatro para o Playwright rodar os pedaços ao mesmo tempo. Sem animação, cada ficha abre na hora.
const GRUPOS = 4;
const TOTAL_DE_PARTES = 736;
test.use({ contextOptions: { reducedMotion: "reduce" } });

test("o número de partes não mudou sem querer", async () => {
  const { default: partes } = await import("../../src/dados/pt/partes.json", { with: { type: "json" } });
  expect(Object.values(partes).flat().length).toBe(TOTAL_DE_PARTES);
});

for (let grupo = 0; grupo < GRUPOS; grupo++) {
  test(`fichas, parte ${grupo + 1} de ${GRUPOS}: abrem, e tocar em cada parte da bandeira acende a certa`, async ({
    page,
  }) => {
    test.setTimeout(120_000);
    await page.goto("/");
    for (const codigo of CODIGOS.filter((_, i) => i % GRUPOS === grupo)) {
      await page.locator("#busca-mapa").fill(nomeDe(codigo));
      await page.locator("#busca-mapa").press("Enter");
      await expect(page.locator("#janela h2").first()).toHaveText(nomeDe(codigo));
      const r = await page.evaluate(() => {
        const janela = document.getElementById("janela") as HTMLDialogElement;
        const [inteira, ...nomes] = janela.querySelectorAll<HTMLElement>(".nome-parte");
        const ruins: string[] = [];
        nomes.forEach((nome, i) => {
          // Procura um ponto em que o clique cairia nesta parte, primeiro com passos largos e depois mais finos.
          const area = janela.querySelector(`.anatomia-camada [data-i="${i}"]`)?.getBoundingClientRect();
          const noPonto = (x: number, y: number) => document.elementFromPoint(x, y) as SVGElement | null;
          let alvo: SVGElement | null = null;
          for (const passos of [5, 14, 40, 120]) {
            for (let k = 0; area && !alvo && k < passos * passos; k++) {
              const x = area.left + ((k % passos) + 0.5) * (area.width / passos);
              const y = area.top + (Math.floor(k / passos) + 0.5) * (area.height / passos);
              if (noPonto(x, y)?.dataset.i === String(i)) alvo = noPonto(x, y);
            }
          }
          alvo?.dispatchEvent(new MouseEvent("click", { bubbles: true }));
          const acesa =
            nome.getAttribute("aria-pressed") === "true" &&
            janela.querySelector(".acesa") &&
            janela.querySelector(".parte-texto h3")?.textContent === nome.textContent;
          if (!acesa) ruins.push(nome.textContent ?? "");
          inteira?.click();
        });
        for (const aba of janela.querySelectorAll<HTMLElement>(".aba")) {
          aba.click();
          if (janela.scrollWidth > janela.clientWidth) ruins.push(`${aba.textContent} passa da largura`);
          if (!janela.querySelector(".aba-painel")?.textContent) ruins.push(`${aba.textContent} vazia`);
        }
        const imagem = janela.querySelector<HTMLImageElement>(".anatomia-pano img")?.src;
        janela.close();
        return { ruins, imagem };
      });
      expect(r.ruins, codigo).toEqual([]);
      expect(r.imagem).toContain(`/bandeiras/${codigo}.webp`);
    }
  });
}
