import { cloudflare } from "@cloudflare/vite-plugin";
import { type Connect, defineConfig, type Plugin } from "vite";
import pacote from "./package.json" with { type: "json" };

// O LinkedIn só mostra a imagem de prévia se o endereço dela estiver completo. Depois de publicar,
// o endereço do site vai em "homepage", no package.json, e aqui ele entra no index.html.
const endereco = ("homepage" in pacote ? String(pacote.homepage) : "").replace(/\/$/, "");
const previaDoLink: Plugin = {
  name: "previa-do-link",
  // Os comentários explicam o código para quem lê o projeto. Quem visita o site não precisa baixá-los.
  transformIndexHtml: (html) => html.replaceAll("%ENDERECO%", endereco).replace(/\s*<!--.*?-->/gs, ""),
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
  plugins: [painelFechado, cloudflare(), previaDoLink],
  build: { target: "es2023", assetsInlineLimit: 0, chunkSizeWarningLimit: 1200 },
});
