// O caminho inteiro do ranking, com o servidor e o banco locais.
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import type { Page } from "@playwright/test";
import { CODIGOS, expect, nomeDe, test } from "./apoio";

const resumo = (bytes: Buffer) => createHash("sha256").update(bytes).digest("hex");
const PELA_IMAGEM = new Map(CODIGOS.map((c) => [resumo(readFileSync(`public/bandeiras/${c}.webp`)), c]));

async function bandeiraDaVez(page: Page) {
  const src = (await page.locator("#valendo .moldura img").getAttribute("src")) ?? "";
  return PELA_IMAGEM.get(resumo(Buffer.from(src.split(",")[1] ?? "", "base64"))) ?? "";
}

test("jogar valendo, entrar no ranking, ser o dono do apelido e apagar tudo", async ({ page, vigia }) => {
  const apelido = `Teste ${Math.random().toString(36).slice(2, 8)}`;
  await page.goto("/#/valendo");
  await page.locator("#valendo-comecar").click();
  for (let i = 1; i <= 2; i++) {
    await expect(page.locator("#valendo .placar")).toContainText(`Seguidas${i - 1}`);
    await page.waitForTimeout(400); // tempo de gente
    await page.getByRole("button", { name: nomeDe(await bandeiraDaVez(page)), exact: true }).click();
  }
  await expect(page.locator("#valendo .placar")).toContainText("Seguidas2");
  await page.waitForTimeout(400);
  const certa = nomeDe(await bandeiraDaVez(page));
  await page.locator("#valendo .opcao", { hasNotText: certa }).first().click();
  await expect(page.locator("#valendo .resultado")).toContainText("Fim da partida: 2 seguidas e 20 pontos");
  await expect(page.locator("#valendo .ficha h2")).toHaveText(certa);

  await page.locator("#apelido").fill("admin");
  await page.locator(".registro .botao").click();
  await expect(page.locator(".registro .recado")).toContainText("não pode ser usado");
  expect(vigia.splice(0)).toEqual([expect.stringContaining("400")]); // a recusa do servidor aparece no console
  await page.locator("#apelido").fill(apelido);
  await page.locator(".registro .botao").click();
  await expect(page.locator(".registro h2")).toContainText("nesta semana");
  await page.locator("#ver-ranking").click();
  await expect(page.locator(".ranking .eu")).toContainText(apelido);

  await page.locator("#apagar-dados").click();
  await page.locator("#sair").click();
  await expect(page.locator("#apagar-dados")).toHaveCount(0);
  await expect(page.locator(".ranking-lugar")).not.toContainText(apelido);
});

test("sem o servidor, o ranking avisa e o resto do jogo segue", async ({ page, vigia }) => {
  await page.route("**/api/**", (rota) => rota.abort());
  await page.goto("/#/ranking");
  await expect(page.locator(".ranking-lugar")).toContainText("O ranking está fora do ar");
  await page.locator("[data-modo=valendo]").click();
  await page.locator("#valendo-comecar").click();
  await expect(page.locator("#valendo .recado")).toContainText("fora do ar");
  await page.locator("[data-modo=opcoes]").click();
  await expect(page.locator("#jogo .moldura img")).toBeVisible();
  vigia.length = 0; // o navegador registra o pedido que caiu
});
