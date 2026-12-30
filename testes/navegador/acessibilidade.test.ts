// Contraste, nomes, papéis e ordem: a parte da acessibilidade que dá para conferir por máquina (axe).
import { AxeBuilder } from "@axe-core/playwright";
import type { Page } from "@playwright/test";
import { expect, test } from "./apoio";

const TELAS = [
  "inicio",
  "diaria",
  "valendo",
  "explorar",
  "comparar",
  "guia",
  "curiosidades",
  "ranking",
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
  "revisao",
];

async function conferir(page: Page, onde: string, dentroDe = "body") {
  await page.waitForTimeout(350); // fim das trocas de cor: no meio delas, o contraste lido é outro
  const { violations } = await new AxeBuilder({ page })
    .include(dentroDe)
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
    .analyze();
  const resumo = violations.map(
    (v) =>
      `${v.id}: ${v.nodes
        .map((n) => n.target.join(" "))
        .slice(0, 4)
        .join(" | ")}`,
  );
  expect.soft(resumo, onde).toEqual([]);
}

// De dia e de noite: cada tema tem as próprias cores, e o contraste precisa valer nos dois.
for (const colorScheme of ["light", "dark"] as const) {
  test.describe(colorScheme === "light" ? "tema claro" : "tema escuro", () => {
    test.use({ colorScheme, contextOptions: { reducedMotion: "reduce" } });
    test("todas as telas passam", async ({ page }) => {
      test.setTimeout(90_000);
      await page.goto("/");
      for (const tela of TELAS) {
        await page.goto(`/#/${tela}`);
        await expect(page.locator(`#${tela} h1`)).toBeVisible();
        expect.soft(await page.evaluate(() => scrollY), `${tela} abre no topo`).toBe(0);
        await conferir(page, tela);
      }
    });

    test("todos os modos passam", async ({ page }) => {
      test.setTimeout(90_000);
      await page.goto("/");
      for (const modo of MODOS) {
        await page.locator(`[data-modo=${modo}]`).click();
        await expect(page.locator("#jogo :is(h1, h2)").first()).toBeVisible();
        await conferir(page, modo);
      }
    });

    test("a ficha e a lista de busca aberta passam", async ({ page }) => {
      test.setTimeout(60_000);
      await page.goto("/");
      await page.getByRole("combobox", { name: "Buscar país no mapa" }).pressSequentially("bra");
      await conferir(page, "busca aberta", ".atlas-barra");
      await page.keyboard.press("Enter");
      await expect(page.locator("#janela").getByRole("heading", { name: "Brasil" })).toBeVisible();
      for (const aba of await page.locator("#janela").getByRole("tab").all()) {
        await aba.click();
        await conferir(page, `ficha, aba ${await aba.innerText()}`, "#janela");
      }
    });
  });
}
