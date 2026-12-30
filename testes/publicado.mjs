// Confere o site depois de publicado: npm run conferir:site https://endereco-do-site
// Abre uma partida de teste, que se apaga sozinha em um dia, e não mexe no ranking.
const endereco = process.argv[2]?.replace(/\/+$/, "");
if (!endereco) {
  console.error("Falta o endereço. Exemplo: npm run conferir:site https://atlas-de-bandeiras.exemplo.workers.dev");
  process.exit(1);
}
let falhas = 0;
const conferir = (nome, passou, visto = "") => {
  if (!passou) falhas++;
  console.log(`${passou ? "✓" : "✗"} ${nome}${passou || visto === "" ? "" : `\n    veio: ${visto}`}`);
};
const pedir = (caminho, opcoes) => fetch(endereco + caminho, { redirect: "manual", ...opcoes });
const json = { "content-type": "application/json" };

try {
  const pagina = await pedir("/");
  const html = await pagina.text();
  conferir("a página abre", pagina.status === 200 && html.includes("Atlas de Bandeiras"), pagina.status);
  for (const [nome, trecho] of [
    ["content-security-policy", "require-trusted-types-for 'script'"],
    ["strict-transport-security", "max-age="],
    ["x-content-type-options", "nosniff"],
    ["x-frame-options", "DENY"],
    ["referrer-policy", "no-referrer"],
  ])
    conferir(`proteção: ${nome}`, pagina.headers.get(nome)?.includes(trecho), pagina.headers.get(nome) ?? "nada");

  const programa = html.match(/src="(\/assets\/[^"]+\.js)"/)?.[1];
  const arquivo = await pedir(programa ?? "/sem-programa");
  conferir("o programa baixa", arquivo.status === 200, arquivo.status);

  const cafe = await pedir("/cafe");
  conferir("o bule recusa café", cafe.status === 418, cafe.status);

  const imagem = html.match(/property="og:image" content="([^"]*)"/)?.[1] ?? "";
  conferir(
    'a prévia do link usa este endereço ("homepage" no package.json)',
    imagem === `${endereco}/previa.png`,
    imagem,
  );
  conferir("a imagem da prévia baixa", (await pedir("/previa.png")).headers.get("content-type") === "image/png");

  const ranking = await pedir("/api/ranking?periodo=geral");
  const lista = await ranking.json().catch(() => null);
  conferir(
    "o ranking responde e as tabelas existem",
    ranking.status === 200 && Array.isArray(lista?.linhas),
    ranking.status,
  );
  const partida = await pedir("/api/partidas", { method: "POST", headers: json, body: "{}" });
  const { pergunta } = await partida.json().catch(() => ({}));
  conferir("uma partida valendo abre", partida.status === 201 && pergunta?.opcoes?.length === 4, partida.status);

  const deFora = await pedir("/api/partidas", {
    method: "POST",
    headers: { ...json, origin: "https://outro-site.exemplo" },
    body: "{}",
  });
  conferir("outro site não consegue jogar por alguém", deFora.status === 403, deFora.status);
  const grande = await pedir("/api/partidas", { method: "POST", headers: json, body: "a".repeat(5000) });
  conferir("pedido grande é cortado", grande.status === 413, grande.status);
  for (const caminho of ["/.env", "/package.json", "/wrangler.jsonc", "/cdn-cgi/local/explorer"]) {
    const { status } = await pedir(caminho);
    conferir(`${caminho} não existe no site`, status >= 400, status);
  }
} catch (falha) {
  conferir("o endereço responde", false, falha.cause?.code ?? falha.message);
}
console.log(falhas ? `\n${falhas} ponto(s) para ver.` : "\nTudo certo no site publicado.");
process.exitCode = falhas ? 1 : 0;
