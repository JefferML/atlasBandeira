import { codigoDoDia, diaDoDesafio } from "../../src/regras/diaria";
import { CODIGOS, expect, nomeDe, test } from "./apoio";

const HOJE = new Date("2027-03-10T15:00:00-03:00");
const certa = (d: Date) => codigoDoDia(diaDoDesafio(d.getTime()), CODIGOS);

test("bandeira do dia: pistas, vitória, resultado para copiar e bandeira nova amanhã", async ({
  page,
  context,
  isMobile,
}) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.clock.setFixedTime(HOJE);
  await page.goto("/#/diaria");
  const palpitar = async (nome: string) => {
    await page.locator("#palpite").fill(nome);
    await page.locator("#palpite").press("Enter");
  };
  const furos = () => page.locator("#diaria .furo").count();
  const antes = await furos();
  await palpitar("Nárnia");
  await expect(page.locator("#diaria .recado")).toContainText("Não achei");
  const errado = CODIGOS.find((c) => c !== certa(HOJE)) ?? "";
  await palpitar(nomeDe(errado));
  await expect(page.locator(".palpites li")).toHaveCount(1);
  await expect(page.locator(".palpites li").first()).toContainText("km");
  await palpitar(nomeDe(errado));
  await expect(page.locator("#diaria .recado")).toContainText("já tentou");
  expect(await furos()).toBeGreaterThanOrEqual(antes);

  await page.reload(); // o palpite continua lá
  await expect(page.locator(".palpites li")).toHaveCount(1);
  await palpitar(nomeDe(certa(HOJE)));
  await expect(page.locator("#dia-resultado")).toHaveText("Acertou em 2 palpites");
  await page.locator("#ficha-do-dia").click();
  await expect(page.locator("#janela h2")).toHaveText(nomeDe(certa(HOJE)));
  await page.keyboard.press("Escape");
  await page.waitForTimeout(700);
  await expect(page.locator("#diaria .papel")).toHaveCSS("opacity", "0");
  if (!isMobile) {
    await page.locator("#compartilhar").click();
    await expect(page.locator("#compartilhar")).toHaveText("Copiado");
    // O Windows guarda a quebra de linha com dois sinais (\r\n), e o Linux e o Mac, com um.
    const copiado = (await page.evaluate(() => navigator.clipboard.readText())).replaceAll("\r\n", "\n");
    expect(copiado).toMatch(/^Atlas de Bandeiras #71 2\/5\n🟥🟩\nhttp/u);
  }
  const amanha = new Date(HOJE.getTime() + 864e5);
  await page.clock.setFixedTime(amanha);
  await page.reload();
  await expect(page.locator(".palpites li")).toHaveCount(0);
  await palpitar(nomeDe(certa(amanha)));
  await expect(page.locator("#dia-resultado")).toHaveText("De primeira!");
  await expect(page.locator(".dia-final .placar")).toContainText("Dias seguidos2");
});

test("cinco erros encerram e mostram a resposta", async ({ page }) => {
  await page.clock.setFixedTime(HOJE);
  await page.goto("/#/diaria");
  for (const c of CODIGOS.filter((x) => x !== certa(HOJE)).slice(0, 5)) {
    await page.locator("#palpite").fill(nomeDe(c));
    await page.locator("#palpite").press("Enter");
  }
  await expect(page.locator("#dia-resultado")).toHaveText(`Era ${nomeDe(certa(HOJE))}`);
  await expect(page.locator("#palpite")).toHaveCount(0);
});
