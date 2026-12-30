import { cloudflare } from "@cloudflare/vite-plugin";
import { type Connect, defineConfig, type Plugin } from "vite";
import pacote from "./package.json" with { type: "json" };
import { esqueleto } from "./src/esqueleto.ts";
import { en } from "./src/idioma/en.ts";
import { pt } from "./src/idioma/pt.ts";
import { MARCA } from "./src/pecas/marca.ts";

// O LinkedIn só mostra a imagem de prévia se o endereço dela estiver completo. Depois de publicar,
// o endereço do site vai em "homepage", no package.json, e aqui ele entra no index.html.
const endereco = ("homepage" in pacote ? String(pacote.homepage) : "").replace(/\/$/, "");
const montarPagina: Plugin = {
  name: "montar-pagina",
  // Os comentários explicam o código para quem lê o projeto. Quem visita o site não precisa baixá-los.
  transformIndexHtml: (html) =>
    html
      .replace(/\s*<!--.*?-->/gs, "")
      .replaceAll("%ENDERECO%", endereco)
      .replace("%ESQUELETO%", esqueleto)
      .replace("%AVISO_PT%", pt.naoAbriu)
      .replace("%AVISO_EN%", en.naoAbriu)
      .replace("%MARCA%", MARCA),
};
// As letras da primeira tela começam a baixar junto com o CSS, e não depois dele.
const letrasPrimeiro: Plugin = {
  name: "letras-primeiro",
  transformIndexHtml: {
    order: "post",
    handler: (_html, { bundle }) =>
      Object.keys(bundle ?? {})
        .filter((nome) => /(b612-latin-(400|700)|source-serif-4-latin-wght)-normal-.*\.woff2$/.test(nome))
        .map((nome) => ({
          tag: "link",
          attrs: { rel: "preload", as: "font", type: "font/woff2", href: `/${nome}`, crossorigin: "" },
          injectTo: "head",
        })),
  },
};

// Com --host, o site abre no celular, e também para qualquer um no mesmo Wi-Fi. A Cloudflare inclui um painel
// que lê e muda o banco de teste em /cdn-cgi/: ele responde só a este computador. No site publicado, ele não existe.
const soNesteComputador: Connect.NextHandleFunction = (pedido, resposta, proximo) => {
  const daqui = /^(::1|(::ffff:)?127\.)/.test(pedido.socket.remoteAddress ?? "");
  // Em qualquer lugar do endereço, e não só no começo: "/x/../cdn-cgi" também chegaria lá. Letra em código (%63) fica de fora.
  const suspeito = /cdn-cgi|%[2-7]|\.\./i.test((pedido.url ?? "").split("?")[0] ?? "");
  if (daqui || !suspeito) return proximo();
  resposta.statusCode = 403;
  resposta.end();
};
const painelFechado: Plugin = {
  name: "painel-fechado",
  enforce: "pre",
  configureServer: (servidor) => void servidor.middlewares.use(soNesteComputador),
  configurePreviewServer: (servidor) => void servidor.middlewares.use(soNesteComputador),
};

// O plugin da Cloudflare roda o servidor do ranking junto com o site, no mesmo endereço, igual a quando está publicado.
export default defineConfig({
  plugins: [painelFechado, cloudflare(), montarPagina, letrasPrimeiro],
  build: { target: "es2023", assetsInlineLimit: 0, chunkSizeWarningLimit: 1200 },
});
