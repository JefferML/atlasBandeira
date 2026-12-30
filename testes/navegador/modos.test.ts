import type { Page } from "@playwright/test";
import partes from "../../src/dados/pt/partes.json" with { type: "json" };
import recortes from "../../src/dados/recortes.json" with { type: "json" };
import medidas from "../../src/dados/rivais.json" with { type: "json" };
import { bandeiraNaTela, codigoDe, expect, nomeDe, test } from "./apoio";

const PARTES = partes as unknown as Record<string, [string, string][]>;
const RECORTES = recortes as unknown as Record<string, [string, string][]>;
const RIVAIS = medidas.rivais as Record<string, Record<string, string>>;
const naPergunta = async (page: Page) => bandeiraNaTela(await page.locator("#jogo .moldura img").getAttribute("src"));
const comecar = async (page: Page, modo: string) => {
  await page.goto("/");
  await page.locator(`[data-modo=${modo}]`).click();
};
const acertou = (page: Page) => expect(page.locator("#resultado.certo")).toBeVisible();
const seguir = (page: Page) => page.locator("#continuar").click();

test("clássico: acertar soma, errar encerra e manda para a revisão", async ({ page }) => {
  await comecar(page, "opcoes");
  for (let i = 1; i <= 2; i++) {
    await page.getByRole("button", { name: nomeDe(await naPergunta(page)), exact: true }).click();
    await acertou(page);
    await seguir(page);
  }
  await expect(page.locator("#placar")).toContainText("Pontos20");
  const certa = nomeDe(await naPergunta(page));
  // Pelo teclado: tecla de 1 a 4.
  const nomes = await page.locator(".opcao span:first-of-type").allInnerTexts();
  await page.keyboard.press(String(nomes.findIndex((n) => n !== certa) + 1));
  await expect(page.locator("#resultado.errado")).toContainText("Fim da partida: 2 seguidas e 20 pontos");
  await expect(page.locator(".comparacao")).toContainText(`Era ${certa}`);
  await expect(page.locator("[data-modo=revisao] small")).toHaveText("1 para hoje");
  await expect(page.locator("[data-modo=opcoes] small")).toHaveText("Recorde: 20");
});

test("revisão: volta amanhã, depois em 3 dias, e um erro recomeça", async ({ page }) => {
  const inicio = new Date("2027-02-01T12:00:00-03:00");
  const dia = (n: number) => page.clock.setFixedTime(new Date(inicio.getTime() + n * 864e5));
  await dia(0);
  await page.goto("/");
  await page.evaluate(() =>
    localStorage.setItem("atlas-revisao", JSON.stringify({ br: { etapa: 0, vence: 0 }, jp: { etapa: 1, vence: 0 } })),
  );
  await page.reload();
  await page.locator("[data-modo=revisao]").click();
  const esperado: Record<string, string> = { br: "Ela volta amanhã.", jp: "Ela volta em 3 dias." };
  for (let i = 0; i < 2; i++) {
    const codigo = await naPergunta(page);
    await page.getByRole("button", { name: nomeDe(codigo), exact: true }).click();
    await expect(page.locator("#resultado")).toContainText(esperado[codigo] ?? "?");
    await seguir(page);
  }
  await expect(page.locator("#jogo h1")).toHaveText("Revisão em dia");
  await expect(page.locator(".agenda")).toContainText("Amanhã");
  await expect(page.locator(".agenda")).toContainText("Em 3 dias");
  await dia(1);
  await page.reload();
  await expect(page.locator("[data-modo=revisao] small")).toHaveText("1 para hoje");
  await page.locator("[data-modo=revisao]").click();
  expect(await naPergunta(page)).toBe("br");
  await page.locator(".opcao", { hasNotText: "Brasil" }).first().click();
  await expect(page.locator("#resultado")).toContainText("Ela volta no fim da fila");
  await seguir(page);
  await page.getByRole("button", { name: "Brasil", exact: true }).click();
  await expect(page.locator("#resultado")).toContainText("Ela volta amanhã.");
});

test("digitar e completar", async ({ page }) => {
  await comecar(page, "digitar");
  await page.locator("#texto").fill(nomeDe(await naPergunta(page)).toUpperCase());
  await page.keyboard.press("Enter");
  await acertou(page);
  await page.locator("[data-modo=completar]").click();
  const nome = nomeDe(await naPergunta(page));
  // Aparecem a 1ª letra de cada palavra e depois uma a cada três.
  const faltam = [...nome.matchAll(/\p{L}+/gu)].map(([p]) => [...p].filter((_, i) => i % 3 !== 0).join("")).join("");
  await page.locator("#texto").pressSequentially(faltam);
  await page.keyboard.press("Enter");
  await acertou(page);
});

test("onde fica e que país é", async ({ page }) => {
  await comecar(page, "localizar");
  const pedido = codigoDe((await page.locator("#pergunta").innerText()).replace("Ache no mapa: ", ""));
  await page.locator(`#jogo path[data-codigo=${pedido}]`).dispatchEvent("click");
  await acertou(page);
  await page.locator("[data-modo=apontado]").click();
  const verde = (await page.locator("#jogo .terra-pais.certo").first().getAttribute("data-codigo")) ?? "";
  await page.locator("#texto").fill(nomeDe(verde));
  await page.keyboard.press("Enter");
  await expect(page.locator("#pergunta")).toContainText("E qual é a bandeira?");
  await page.locator(`.so-bandeiras .opcao:has(img[src="/bandeiras/${verde}.webp"])`).click();
  await acertou(page);
});

test("onde fica, só pelo teclado", async ({ page }) => {
  await comecar(page, "localizar");
  await page.locator("#jogo .mundo").focus();
  for (let i = 0; i < 6; i++) await page.keyboard.press("ArrowUp");
  for (let i = 0; i < 30 && !(await page.locator("#jogo .terra-pais.certo").count()); i++) {
    await page.keyboard.press("ArrowRight");
    await page.keyboard.press("Enter");
  }
  await expect(page.locator("#resultado")).toBeVisible();
});

test("qual parte é esta: a certa é a explicação da parte acesa", async ({ page }) => {
  await comecar(page, "parte");
  for (let i = 0; i < 3; i++) {
    const codigo = codigoDe(await page.locator(".palco > p").innerText());
    // Na pergunta vai só a primeira frase, a do sentido. O resto da explicação aparece depois da resposta.
    const daqui = (PARTES[codigo] ?? []).map(([, texto]) => texto.split(/(?<=[.!?])\s/)[0]);
    // O contorno é desenhado um instante depois da pergunta: sem esperar, às vezes vinha vazio.
    await expect(page.locator("#jogo .contorno")).toHaveAttribute("d", /^M/);
    const aceso = await page.locator("#jogo .contorno").getAttribute("d");
    const parte = (RECORTES[codigo] ?? []).findIndex(([, d]) => d === aceso);
    await page.locator(".opcao", { hasText: daqui[parte] ?? "?" }).click();
    await acertou(page);
    await expect(page.locator(".nome-parte[aria-pressed=true]")).toHaveText(PARTES[codigo]?.[parte]?.[0] ?? "?");
    await expect(page.locator(".parte-texto")).toContainText(PARTES[codigo]?.[parte]?.[1] ?? "?");
    await seguir(page);
  }
});

test("monte a bandeira: encaixar todas as peças acerta, e o terceiro erro encerra", async ({ page }) => {
  await comecar(page, "montar");
  const codigo = codigoDe((await page.locator("#pergunta").innerText()).replace("Monte a bandeira: ", ""));
  const rgb = (hex: string) => `rgb(${[1, 3, 5].map((i) => Number.parseInt(hex.slice(i, i + 2), 16)).join(", ")})`;
  await page.locator(".vaga-parte").first().press("Enter");
  await expect(page.locator(".montar-erros")).toContainText("Escolha uma peça primeiro.");
  for (const [i, [cor]] of (RECORTES[codigo] ?? []).entries()) {
    const peca = cor
      ? page.locator(`.peca:enabled:has(i[style*="${rgb(cor)}"])`)
      : page.locator(".peca:enabled", { hasText: PARTES[codigo]?.[i]?.[0] ?? "?" });
    await peca.first().press("Enter");
    await page.locator(`.vaga-parte[data-i="${i}"]`).press("Enter");
  }
  await acertou(page);
  await seguir(page);
  const novo = codigoDe((await page.locator("#pergunta").innerText()).replace("Monte a bandeira: ", ""));
  const cores = (RECORTES[novo] ?? []).map(([cor]) => cor);
  const errada = await page.locator(".peca").evaluateAll(
    (pecas, daqui) =>
      pecas.findIndex((p) => {
        const c = p.querySelector("i")?.style.background;
        return c && !daqui.includes(c);
      }),
    cores.filter(Boolean).map(rgb),
  );
  await page.locator(".peca").nth(errada).click();
  for (let i = 0; i < 3; i++) await page.locator(".vaga-parte").first().press("Enter");
  await expect(page.locator("#resultado.errado")).toBeVisible();
});

test("vexilologia responde e explica", async ({ page }) => {
  await comecar(page, "vexilologia");
  await page.locator(".opcao").first().click();
  await expect(page.locator("#resultado")).toBeVisible();
});

test("trocar de modo no meio de uma sequência pergunta antes, com a janela do jogo", async ({ page }) => {
  await comecar(page, "opcoes");
  for (let i = 0; i < 3; i++) {
    await page.getByRole("button", { name: nomeDe(await naPergunta(page)), exact: true }).click();
    await seguir(page);
  }
  await page.locator("[data-modo=digitar]").click();
  await expect(page.locator("#pergunta-sair")).toContainText("Você está com 3 seguidas");
  await page.locator("#ficar").click();
  await expect(page.locator(".titulo-modo")).toHaveText("Clássico");
  await page.locator("[data-tela=guia]").click();
  await page.locator("#voltar-partida").click();
  await expect(page.locator("#placar")).toContainText("Seguidas3");
});

test("distorcida: a bandeira muda, e as alternativas dão para separar", async ({ page }) => {
  const FILTROS: Record<string, [string, RegExp]> = {
    espelhada: ["transform", /matrix\(-1/],
    semCor: ["filter", /grayscale/],
    desfocada: ["filter", /blur/],
    coresTrocadas: ["filter", /hue-rotate/],
  };
  await comecar(page, "distorcida");
  for (let i = 0; i < 5; i++) {
    const img = page.locator("#jogo .moldura img");
    const codigo = await naPergunta(page);
    const efeito = (await img.getAttribute("class"))?.match(/efeito-(\w+)/)?.[1] ?? "";
    const [propriedade, valor] = FILTROS[efeito] ?? ["filter", /nunca/];
    await expect(img).toHaveCSS(propriedade, valor);
    const podem = RIVAIS[codigo]?.[efeito]?.split(" ").map(nomeDe) ?? [];
    const nomes = await page.locator("#jogo .opcao span").allTextContents();
    expect(nomes).toHaveLength(4);
    expect(nomes.filter((n) => n !== nomeDe(codigo) && !podem.includes(n))).toEqual([]);
    await page.getByRole("button", { name: nomeDe(codigo), exact: true }).click();
    await acertou(page);
    await seguir(page);
  }
});
