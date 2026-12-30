import { defineConfig, devices } from "@playwright/test";

const ENDERECO = "http://localhost:4173";

// Testa o site pronto (o mesmo que vai ao ar), com o servidor do ranking e os cabeçalhos de proteção ligados.
export default defineConfig({
  testDir: "testes/navegador",
  outputDir: "resultados",
  timeout: 60_000,
  fullyParallel: true,
  // Cada navegador gasta perto de 500 MB. Quatro cabem num notebook de 8 GB sem travar o resto.
  workers: 4,
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? "github" : "list",
  use: { baseURL: ENDERECO, locale: "pt-BR", trace: "retain-on-failure" },
  projects: [
    { name: "pc", use: { ...devices["Desktop Chrome"], viewport: { width: 1366, height: 768 } } },
    {
      name: "celular",
      use: { ...devices["Pixel 7"], viewport: { width: 360, height: 740 }, locale: "pt-BR" },
      testMatch: /telas|diaria|busca/,
    },
  ],
  webServer: {
    command: "npm run previa -- --port 4173 --strictPort",
    url: ENDERECO,
    reuseExistingServer: !process.env.CI,
    timeout: 90_000,
    env: { WRANGLER_HIDE_BANNER: "true" },
  },
});
