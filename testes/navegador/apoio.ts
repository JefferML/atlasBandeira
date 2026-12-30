import { test as base, expect, type Page } from "@playwright/test";
import paisesBase from "../../src/dados/paises.json" with { type: "json" };
import nomesPt from "../../src/dados/pt/paises.json" with { type: "json" };
import territoriosBase from "../../src/dados/territorios.json" with { type: "json" };

const NOMES = nomesPt as Record<string, { nome: string }>;
export const PAISES = paisesBase.map((p) => p.codigo);
export const TERRITORIOS = territoriosBase.map((p) => p.codigo);
export const CODIGOS = [...PAISES, ...TERRITORIOS];
export const nomeDe = (codigo: string) => NOMES[codigo]?.nome ?? "";
export const codigoDe = (nome: string) => CODIGOS.find((c) => nomeDe(c) === nome) ?? "";

// Todo teste falha se a página der erro, se a CSP barrar algo ou se um pedido sair para outro site.
export const test = base.extend<{ vigia: string[] }>({
  vigia: [
    async ({ page, baseURL }, use) => {
      const problemas: string[] = [];
      page.on("pageerror", (e) => problemas.push(`erro: ${e.message}`));
      page.on("console", (m) => m.type() === "error" && problemas.push(`console: ${m.text()}`));
      page.on("dialog", (d) => problemas.push(`aviso do navegador: ${d.message()}`));
      page.on("request", (r) => {
        if (!r.url().startsWith(baseURL ?? "") && !/^(data|blob):/.test(r.url()))
          problemas.push(`pedido para fora: ${r.url()}`);
      });
      await use(problemas);
      expect(problemas).toEqual([]);
    },
    { auto: true },
  ],
});
export { expect };

/** Código da bandeira que está na pergunta. */
export const bandeiraNaTela = (src: string | null) => src?.match(/bandeiras\/([\w-]+)\.webp/)?.[1] ?? "";

/**
 * Quanto o conteúdo passa da largura da tela. Compara com o tamanho pedido ao navegador, e não com innerWidth:
 * no celular, o innerWidth cresce junto com o que estoura e esconderia o problema.
 */
export const sobraDeLargura = async (page: Page) =>
  Math.max(0, (await page.evaluate(() => document.documentElement.scrollWidth)) - (page.viewportSize()?.width ?? 0));
