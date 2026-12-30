// O que se mexe no site, e o bule. Estes são os únicos testes com animação ligada.
import { expect, test } from "./apoio";

test.describe("com movimento", () => {
  test.use({ contextOptions: { reducedMotion: "no-preference" } });

  test("a andorinha da marca dá uma volta e pousa, e cinco cliques soltam o bando", async ({ page }) => {
    await page.goto("/");
    await page.locator("#marca").click();
    await expect(page.locator(".marca-solta")).toHaveCount(1);
    await expect(page.locator(".marca-solta")).toHaveCount(0, { timeout: 8000 });
    await expect(page.locator("#marca")).not.toHaveClass(/voando/);
    for (let i = 0; i < 5; i++) await page.locator("#marca").click();
    await expect(page.locator(".ave.solta")).toHaveCount(16);
    await expect(page.locator(".ave.solta")).toHaveCount(0, { timeout: 10_000 });
  });

  test("um bando cruza o mapa, foge do mouse e não atrapalha o clique no país", async ({ page, isMobile }) => {
    test.skip(isMobile, "fugir do mouse só existe com mouse");
    await page.goto("/");
    const ave = page.locator("#inicio .revoada .ave").first();
    await expect(ave).toBeAttached({ timeout: 12_000 });
    await expect(ave).toHaveCSS("pointer-events", "none");
    const centro = async () => {
      const r = await ave.boundingBox();
      return r ? ([r.x + r.width / 2, r.y + r.height / 2] as const) : null;
    };
    const naTela = page.locator("#inicio .revoada");
    const ceu = await naTela.boundingBox();
    // Espera ela entrar no mapa e põe o mouse em cima dela.
    await expect.poll(async () => ((await centro())?.[0] ?? 0) - (ceu?.x ?? 0)).toBeGreaterThan(60);
    let maior = 0;
    for (let i = 0; i < 12; i++) {
      const antes = await centro();
      if (!antes) break;
      await page.mouse.move(antes[0] + 1, antes[1] + 1);
      await page.waitForTimeout(120);
      const depois = await centro();
      if (depois) maior = Math.max(maior, Math.hypot(depois[0] - antes[0], depois[1] - antes[1]));
    }
    expect(maior).toBeGreaterThan(22); // sozinha, anda uns 10 px nesse tempo
  });

  test("a bandeira vai ao vento e volta quando a pessoa escolhe uma parte", async ({ page }) => {
    await page.goto("/");
    await page.locator("#busca-mapa").fill("brasil");
    await page.locator("#busca-mapa").press("Enter");
    const vento = page.getByRole("button", { name: "Pôr a bandeira ao vento" });
    await vento.click();
    await expect(page.locator("#janela canvas.vento")).toBeVisible();
    // O pano está mesmo se mexendo: dois retratos seguidos não são iguais.
    const retrato = () => page.locator("canvas.vento").evaluate((c) => (c as HTMLCanvasElement).toDataURL());
    const antes = await retrato();
    await expect.poll(retrato).not.toBe(antes);
    await page.locator("#janela .nome-parte").nth(1).click();
    await expect(page.locator("canvas.vento")).toHaveCount(0);
    await expect(vento).toHaveAttribute("aria-pressed", "false");
  });

  test("a linha do cabeçalho desliza até a página aberta e some na partida", async ({ page }) => {
    await page.goto("/");
    const rota = page.locator("#nav-paginas .rota");
    const embaixo = async (nome: string) => {
      const [linha, aba] = [
        await rota.boundingBox(),
        await page.locator("#nav-paginas").getByRole("button", { name: nome }).boundingBox(),
      ];
      return Boolean(linha && aba && linha.x >= aba.x - 3 && linha.x + linha.width <= aba.x + aba.width + 3);
    };
    await expect.poll(() => embaixo("Mapa")).toBe(true);
    await page.locator("#nav-paginas").getByRole("button", { name: "Comparar" }).click();
    await expect.poll(() => embaixo("Comparar")).toBe(true);
    await page.locator("[data-modo=opcoes]").click();
    await expect(rota).toHaveCSS("opacity", "0");
  });
});

test("quem pede menos movimento não vê nada voando", async ({ page }) => {
  await page.clock.install();
  await page.goto("/");
  await page.locator("#marca").click();
  await page.clock.runFor(60_000);
  await expect(page.locator(".marca-solta, .revoada .ave")).toHaveCount(0);
  await page.locator("#busca-mapa").fill("brasil");
  await page.locator("#busca-mapa").press("Enter");
  await expect(page.locator("#janela h2").first()).toHaveText("Brasil");
  await expect(page.locator(".soprar")).toHaveCount(0);
});

test("o bule recusa café com o erro 418 de verdade e serve chá", async ({ page, request, vigia }) => {
  for (const [caminho, numero] of [
    ["/cafe", 418],
    ["/coffee", 418],
    ["/cha", 200],
    ["/tea", 200],
  ] as const) {
    const r = await request.get(caminho);
    expect(r.status(), caminho).toBe(numero);
    expect(r.headers()["content-security-policy"], caminho).toContain("require-trusted-types-for");
  }
  await page.goto("/");
  await page.locator("#busca-mapa").fill("café");
  await expect(page.locator("#inicio .busca-vazia a")).toHaveAttribute("href", "/cafe");
  await page.locator("#busca-mapa").press("Enter");
  await expect(page).toHaveURL(/\/cafe$/);
  await expect(page.locator("h1")).toHaveText("Sou um bule de chá");
  const fala = page.locator("#fala");
  const primeira = await fala.innerText();
  expect(primeira).not.toBe("");
  await page.locator("#cafe").click();
  await expect(fala).not.toHaveText(primeira);
  await page.locator("#cha").click();
  await expect(fala).toContainText("200", { timeout: 6000 });
  await page.getByRole("link", { name: "Voltar ao atlas" }).click();
  await expect(page.locator("#inicio h1")).toBeVisible();
  // O navegador anota o 418 no console. Era o que se queria.
  expect(vigia.filter((p) => !p.includes("418"))).toEqual([]);
  vigia.length = 0;
});
