// O campo de achar país: no mapa, no palpite do dia e no Comparar.
import { expect, sobraDeLargura, test } from "./apoio";

test("a lista filtra sem acento, obedece ao teclado e não abre Níger no meio de Nigéria", async ({
  page,
  isMobile,
}) => {
  test.skip(isMobile, "teclado de verdade só no computador");
  await page.goto("/");
  const campo = page.locator("#busca-mapa");
  const itens = page.locator("#busca-mapa-lista [role=option]");
  await campo.pressSequentially("nige");
  await expect(itens).toHaveText(["Níger", "Nigéria"]);
  await campo.pressSequentially("r");
  await expect(page.locator("#janela")).toBeHidden(); // "niger" já é um país, mas a pessoa ainda está escrevendo
  await expect(campo).toHaveAttribute("aria-expanded", "true");
  await page.keyboard.press("ArrowDown");
  await page.keyboard.press("ArrowDown");
  await expect(itens.nth(1)).toHaveAttribute("aria-selected", "true");
  expect(await campo.getAttribute("aria-activedescendant")).toBe("busca-mapa-ng");
  await page.keyboard.press("Enter");
  await expect(page.locator("#janela h2")).toHaveText("Nigéria");
  await page.keyboard.press("Escape");

  await campo.fill("eua"); // outro nome conhecido
  await expect(itens).toHaveText(["Estados Unidos"]);
  await campo.fill("narnia");
  await expect(page.locator("#inicio .busca-vazia")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(campo).toHaveAttribute("aria-expanded", "false");
});

test("chá e café levam ao bule, mesmo com o Chade começando igual", async ({ page, vigia }) => {
  await page.goto("/");
  const campo = page.locator("#busca-mapa");
  const itens = page.locator("#busca-mapa-lista [role=option]");
  const bule = page.locator("#inicio .busca-vazia a");
  await campo.fill("chá");
  await expect(bule).toHaveText("Chá? O bule está logo ali.");
  await expect(itens.first()).toHaveText("Chade"); // quem queria o país ainda encontra
  await campo.press("Enter");
  await expect(page).toHaveURL(/\/cha$/);
  await page.goBack();
  await campo.fill("chad");
  await expect(bule).toHaveCount(0);
  await campo.press("Enter");
  await expect(page.locator("#janela h2")).toHaveText("Chade");
  await page.keyboard.press("Escape");
  await campo.fill("café");
  await bule.click();
  await expect(page).toHaveURL(/\/cafe$/);
  // O 418 aparece no console como erro, e é de propósito.
  expect(vigia.splice(0).filter((p) => !p.includes("418"))).toEqual([]);
});

test("no palpite do dia, a lista não mostra bandeira, preenche o campo e só envia no segundo Enter", async ({
  page,
}) => {
  await page.goto("/#/diaria");
  const campo = page.locator("#palpite");
  await campo.click();
  await expect(page.locator("#diaria .busca-caixa")).toBeHidden(); // vazio, não despeja 196 nomes na tela
  await campo.pressSequentially("portu");
  await expect(page.locator("#palpite-lista [role=option]")).toHaveText(["Portugal"]);
  await expect(page.locator("#palpite-lista img")).toHaveCount(0);
  await page.locator("#palpite-lista [role=option]").click();
  await expect(campo).toHaveValue("Portugal");
  await expect(page.locator(".palpites li")).toHaveCount(0);
  await campo.press("Enter");
  await expect(page.locator(".palpites li")).toHaveCount(1);
});

test("a lista aberta cabe na tela", async ({ page }) => {
  await page.goto("/#/comparar");
  for (const lado of ["#lado-a", "#lado-b"]) {
    await page.locator(lado).click();
    const caixa = page.locator(`${lado} + .busca-caixa`);
    await expect(caixa).toBeVisible();
    const r = await caixa.boundingBox();
    const { width, height } = page.viewportSize() ?? { width: 0, height: 0 };
    expect(r && r.x >= 0 && r.x + r.width <= width && r.y >= 0 && r.y + r.height <= height, JSON.stringify(r)).toBe(
      true,
    );
    expect(await sobraDeLargura(page)).toBe(0);
    await page.keyboard.press("Escape");
  }
});

test("no Comparar, o campo vira lista de escolha, e repetir o país troca os dois de lado", async ({ page }) => {
  await page.goto("/#/comparar");
  const [a, b] = [page.locator("#lado-a"), page.locator("#lado-b")];
  await expect(a).toHaveValue("Chade");
  await a.click();
  await expect(page.locator("#lado-a-lista [role=option]")).toHaveCount(196 + 58);
  await expect(page.locator("#lado-a-lista [aria-selected=true]")).toHaveText("Chade");
  await a.fill("xyz");
  await page.locator("#comparar h1").click(); // sair sem escolher não deixa o campo quebrado
  await expect(a).toHaveValue("Chade");
  await a.click();
  await a.fill("romenia");
  await a.press("Enter");
  await expect(a).toHaveValue("Romênia");
  await expect(b).toHaveValue("Chade");
});
