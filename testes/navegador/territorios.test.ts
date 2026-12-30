// Territórios e nações: no mapa, na busca, na ficha e como grupo próprio nos jogos.
import type { Page } from "@playwright/test";
import { bandeiraNaTela, codigoDe, expect, nomeDe, PAISES, TERRITORIOS, test } from "./apoio";

const naPergunta = async (page: Page) => bandeiraNaTela(await page.locator("#jogo .moldura img").getAttribute("src"));

test("a Groenlândia tem contorno, cor de país e abre a ficha com um clique", async ({ page }) => {
  await page.goto("/");
  const terra = page.locator("#inicio path[data-codigo=gl]");
  const pinta = (codigo: string) =>
    page.locator(`#inicio path[data-codigo=${codigo}]`).evaluate((e) => {
      const { fill, stroke, opacity } = getComputedStyle(e);
      return [fill, stroke, opacity];
    });
  expect(await pinta("gl")).toEqual(await pinta("ca"));
  const caixa = await terra.boundingBox();
  if (!caixa) throw new Error("a Groenlândia sumiu do mapa");
  await page.mouse.click(caixa.x + caixa.width / 2, caixa.y + caixa.height / 2);
  const janela = page.locator("#janela");
  await expect(janela.locator("h2").first()).toHaveText("Groenlândia");
  await expect(janela.locator(".situacao")).toContainText("Dinamarca");
  await expect(janela.locator(".anatomia-pano img")).toHaveAttribute("src", "/bandeiras/gl.webp");
  // Da ilha para o país, e do país de volta para a ilha.
  const noMapa = janela.locator(".aba", { hasText: "No mapa" });
  await noMapa.click();
  await janela.getByRole("button", { name: "Dinamarca", exact: true }).click();
  await expect(janela.locator("h2").first()).toHaveText("Dinamarca");
  await noMapa.click();
  await janela.getByRole("button", { name: "Ilhas Faroé", exact: true }).click();
  await expect(janela.locator("h2").first()).toHaveText("Ilhas Faroé");
});

test("a busca do mapa acha os lugares pedidos, com o nome que a pessoa usa", async ({ page }) => {
  await page.goto("/");
  const campo = page.locator("#busca-mapa");
  for (const [digitado, codigo] of [
    ["hong kong", "hk"],
    ["macau", "mo"],
    ["gibraltar", "gi"],
    ["kosovo", "xk"],
    ["malvinas", "fk"],
    ["tristao da cunha", "ta"],
    ["ilha de pascoa", "cl-ip"],
    ["samoa americana", "as"],
    ["santo eustaquio", "bq-se"],
    ["inglaterra", "gb-eng"],
  ] as const) {
    await campo.fill(digitado);
    await campo.press("Enter");
    await expect(page.locator("#janela h2").first(), digitado).toHaveText(nomeDe(codigo));
    await page.keyboard.press("Escape");
  }
});

test("jogar com países, territórios ou tudo: cada grupo tem o recorde dele", async ({ page }) => {
  await page.goto("/");
  await page.locator("[data-modo=opcoes]").click();
  const grupo = (nome: string) => page.locator(".grupos").getByRole("button", { name: nome, exact: true });
  await expect(grupo("Países")).toHaveAttribute("aria-pressed", "true");
  expect(PAISES).toContain(await naPergunta(page));
  await grupo("Territórios").click();
  for (let i = 0; i < 2; i++) {
    const codigo = await naPergunta(page);
    expect(TERRITORIOS).toContain(codigo);
    await expect(page.locator(".opcao")).toHaveCount(4);
    await page.getByRole("button", { name: nomeDe(codigo), exact: true }).click();
    await expect(page.locator("#resultado.certo")).toBeVisible();
    await page.locator("#continuar").click();
  }
  await expect(page.locator("[data-modo=opcoes] small")).toHaveText(/Recorde: \d+/);
  await page.reload();
  await page.locator("[data-modo=opcoes]").click();
  await expect(grupo("Territórios")).toHaveAttribute("aria-pressed", "true"); // lembra da escolha
  await grupo("Países").click();
  await expect(page.locator("[data-modo=opcoes] small")).not.toHaveText(/Recorde/);
  await grupo("Tudo").click();
  await expect(grupo("Tudo")).toHaveAttribute("aria-pressed", "true");
});

test("onde fica: território só responde ao clique quando está no jogo", async ({ page }) => {
  await page.goto("/");
  await page.locator("[data-modo=localizar]").click();
  await page.locator("#jogo path[data-codigo=gl]").dispatchEvent("click");
  await expect(page.locator("#resultado")).toHaveCount(0);
  await page.locator(".grupos").getByRole("button", { name: "Territórios" }).click();
  const pedido = codigoDe((await page.locator("#pergunta").innerText()).replace("Ache no mapa: ", ""));
  expect(TERRITORIOS).toContain(pedido);
  await page.locator("#jogo path[data-codigo=br]").dispatchEvent("click");
  await expect(page.locator("#resultado")).toHaveCount(0);
  await page.locator(`#jogo [data-codigo=${pedido}]`).last().dispatchEvent("click");
  await expect(page.locator("#resultado.certo")).toBeVisible();
});

test("a bandeira do dia e o ranking continuam só com os 196 países", async ({ page }) => {
  await page.goto("/#/diaria");
  await page.locator("#palpite").pressSequentially("groen");
  await expect(page.locator("#palpite-lista [role=option]")).toHaveCount(0);
  await page.locator("#palpite").fill("inglaterra"); // outro nome do Reino Unido
  await expect(page.locator("#palpite-lista [role=option]")).toHaveText(["Reino Unido"]);
});

test("curiosidades têm o filtro dos territórios, e a barra do lado leva até ele", async ({ page }) => {
  await page.goto("/");
  await page
    .locator("#continentes")
    .getByRole("button", { name: /^Territórios/ })
    .click();
  await expect(page.locator("#curiosidades").getByRole("button", { name: "Territórios", exact: true })).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  await expect(page.locator("#curiosidades img").first()).toBeVisible();
  const codigos = await page.locator("#curiosidades img").evaluateAll((l) => l.map((i) => i.getAttribute("src")));
  for (const src of codigos) expect(TERRITORIOS).toContain(bandeiraNaTela(src));
});
