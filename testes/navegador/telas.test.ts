import { codigoDe, expect, nomeDe, sobraDeLargura, test } from "./apoio";

test("ranking cheio: cabe na largura, mesmo com apelido comprido", async ({ page }) => {
  const linhas = [
    { apelido: "WWWWWWWWWWWWWWWW", pontos: 3920, acertos: 196, segundos: 754 },
    { apelido: "Maria Eduarda", pontos: 560, acertos: 41, segundos: 126 },
    { apelido: "Zé", pontos: 10, acertos: 1, segundos: 3 },
  ];
  await page.route("**/api/ranking?*", (rota) => rota.fulfill({ json: { linhas } }));
  await page.goto("/#/ranking");
  await expect(page.locator("#ranking tbody tr")).toHaveCount(3);
  expect(await sobraDeLargura(page)).toBe(0);
  const tabela = await page.locator("#ranking table").boundingBox();
  expect((tabela?.x ?? 0) + (tabela?.width ?? 0)).toBeLessThanOrEqual(page.viewportSize()?.width ?? 0);
  await expect(page.locator("#ranking tbody tr").nth(2)).toContainText("3s");
});

test("troca para inglês e lembra da escolha", async ({ page }) => {
  await page.goto("/");
  await page.locator("#idioma").click();
  await expect(page.locator("#inicio h1")).toHaveText("Colour the world, flag by flag");
  await expect(page).toHaveTitle("Atlas of Flags");
  expect(await page.locator("html").getAttribute("lang")).toBe("en");
  await page.reload();
  await expect(page.locator("#nav-paginas button").first()).toHaveText("Map");
  await page.getByRole("combobox", { name: "Find a country on the map" }).fill("germany");
  await page.keyboard.press("Enter");
  await expect(page.locator("#janela h2")).toHaveText("Germany");
  await expect(page.locator("#janela")).toContainText("Berlin");
});

test("comparar: duplas, escolha livre, cortina e teste", async ({ page }) => {
  await page.goto("/#/comparar");
  await expect(page.locator(".dupla")).toHaveCount(24);
  await page.locator("#todas-duplas").click();
  await page.locator(".dupla", { hasText: "Noruega e Islândia" }).click();
  await expect(page.locator(".sabia")).toContainText("cruz vermelha");
  const corte = () =>
    page.locator(".cortina-quadro").evaluate((e) => (e as HTMLElement).style.getPropertyValue("--corte"));
  await page.locator(".cortina input").press("Home");
  expect(await corte()).toBe("0%");
  await page.locator("#lado-b").fill("japao");
  await page.locator("#lado-b").press("Enter");
  await expect(page.locator(".sabia")).toHaveCount(0);
  await expect(page.locator(".comparativo")).toContainText("Tóquio");
  const certa = (await page.locator(".teste-dupla > img").getAttribute("src"))?.slice(11, 13) ?? "";
  await page
    .locator(".teste-dupla")
    .getByRole("button", { name: nomeDe(certa), exact: true })
    .click();
  await expect(page.locator(".teste-dupla [role=status]")).toContainText("Acertou");
});

test("mapa pelo teclado: setas, zoom e Enter abrem o país da mira", async ({ page, isMobile }) => {
  test.skip(isMobile, "celular não tem teclado");
  await page.goto("/");
  await page.locator("#busca-mapa").focus();
  const mapa = page.locator("#inicio .mundo");
  for (let i = 0; i < 3 && !(await mapa.evaluate((m) => m === document.activeElement)); i++)
    await page.keyboard.press("Tab");
  await expect(mapa).toBeFocused();
  await expect(page.locator("#inicio .mira")).toHaveCSS("opacity", "1");
  for (let i = 0; i < 4; i++) await page.keyboard.press("+");
  for (let i = 0; i < 4; i++) await page.keyboard.press("ArrowUp");
  const nome = await page.locator("#inicio .aviso").innerText();
  expect(codigoDe(nome), `a mira mostra um país: ${nome}`).toBeTruthy();
  await page.keyboard.press("Enter");
  await expect(page.locator("#janela h2")).toHaveText(nome);
  await page.keyboard.press("Escape");
  await expect(page.locator("#janela")).toBeHidden();
});

test("a CSP e os Trusted Types barram código injetado", async ({ page, vigia }) => {
  const resposta = await page.goto("/");
  const csp = resposta?.headers()["content-security-policy"] ?? "";
  for (const regra of [
    "default-src 'none'",
    "script-src 'self'",
    "frame-ancestors 'none'",
    "require-trusted-types-for 'script'",
  ])
    expect(csp).toContain(regra);
  expect(csp).not.toContain("unsafe");
  await expect(page.locator("#inicio h1")).toBeVisible();
  const html = await page.evaluate(() => {
    try {
      document.body.insertAdjacentHTML("beforeend", "<img src=x onerror=alert(1)>");
      return "passou";
    } catch (e) {
      return (e as Error).name;
    }
  });
  expect(html).toBe("TypeError");
  const rodou = await page.evaluate(async () => {
    const s = document.createElement("script");
    try {
      s.textContent = "window.invadido = 1";
    } catch {
      return "barrado";
    }
    document.body.append(s);
    return "invadido" in window ? "rodou" : "barrado";
  });
  expect(rodou).toBe("barrado");
  vigia.length = 0; // os avisos da CSP aqui são o que se queria ver
});
