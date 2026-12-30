import { cloudflare } from "@cloudflare/vite-plugin";
import { defineConfig } from "vite";

// O plugin roda o servidor do ranking junto com o site, no mesmo endereço, igual a quando está publicado.
export default defineConfig({
  plugins: [cloudflare()],
  build: { target: "es2023", assetsInlineLimit: 0, chunkSizeWarningLimit: 1200 },
});
