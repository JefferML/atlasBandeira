import { buildPagesASSETSBinding, cloudflareTest, readD1Migrations } from "@cloudflare/vitest-plugin";
import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    projects: [
      // Regras e dados: rodam direto no Node, em menos de um segundo.
      { test: { name: "regras", include: ["testes/unidade/**/*.test.ts"], environment: "node" } },
      // Servidor: roda no mesmo motor da Cloudflare, com um banco de verdade que nasce vazio.
      {
        plugins: [
          cloudflareTest(async () => ({
            wrangler: { configPath: "./wrangler.jsonc" },
            miniflare: {
              bindings: { MIGRACOES: await readD1Migrations("./migracoes") },
              serviceBindings: { ASSETS: await buildPagesASSETSBinding("./public") },
            },
          })),
        ],
        test: {
          name: "servidor",
          include: ["testes/servidor/**/*.test.ts"],
          setupFiles: ["./testes/servidor/preparar.ts"],
        },
      },
    ],
  },
});
