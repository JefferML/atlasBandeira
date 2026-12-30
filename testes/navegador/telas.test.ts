import { bandeiraNaTela, codigoDe, expect, nomeDe, sobraDeLargura, test } from "./apoio";

test("ranking cheio: cabe na largura, mesmo com apelido comprido", async ({ page }) => {
  const linhas = [
    { apelido: "WWWWWWWWWWWWWWWW", pontos: 3920, acertos: 196, segundos: 754 },
    { apelido: "Maria Eduarda", pontos: 560, acertos: 41, segundos: 126 },
    { apelido: "Zé", pontos: 10, acertos: 1, segundos: 3 },
  ];
  await page.route("**/api/ranking?*", (rota) => rota.fulfill({ json: { linhas } }));
  await page.goto("/#/ranking");
  await expect(page.locator("#ranking tbody tr")).toHaveCount(3);
  expect(await sobraDeLargura(page)).toBe(0);
  const tabela = await page.locator("#ranking table").boundingBox();
  expect((tabela?.x ?? 0) + (tabela?.width ?? 0)).toBeLessThanOrEqual(page.viewportSize()?.width ?? 0);
  await expect(page.locator("#ranking tbody tr").nth(2)).toContainText("3s");
});

test("valendo: o relógio e as quatro alternativas cabem na tela, sem rolar", async ({ page, isMobile }) => {
  await page.route("**/api/partidas", (rota) =>
    rota.fulfill({
      status: 201,
      json: {
        ficha: "f".repeat(64),
        // Os nomes mais compridos, que ocupam mais linhas
        pergunta: {
          numero: 25,
          segundos: 6,
          efeito: "semCor",
          opcoes: ["vc", "cd", "ba", "st"],
          imagem: "/bandeiras/vc.webp",
        },
      },
    }),
  );
  const tamanhos = isMobile
    ? [
        [390, 760],
        [360, 560],
      ]
    : [[1366, 660]]; // já sem as barras do navegador
  for (const [width = 0, height = 0] of tamanhos) {
    await page.setViewportSize({ width, height });
    await page.goto("/#/valendo");
    await page.reload();
    await page.locator("#valendo-comecar").click();
    const [cabecalho, relogio, ultima, barra] = await Promise.all(
      ["#marca", "#valendo .tempo", "#valendo .opcao:last-child", "#nav-paginas"].map((s) =>
        page.locator(s).boundingBox(),
      ),
    );
    const fim = isMobile ? (barra?.y ?? 0) : height;
    const quando = `${width}x${height}`;
    expect(relogio?.y, quando).toBeGreaterThan((cabecalho?.y ?? 0) + (cabecalho?.height ?? 0));
    expect((ultima?.y ?? 0) + (ultima?.height ?? 0), quando).toBeLessThanOrEqual(fim);
    expect(await sobraDeLargura(page)).toBe(0);
  }
});

test("troca para inglês e lembra da escolha", async ({ page }) => {
  await page.goto("/");
  await page.locator("#idioma").click();
  await expect(page.locator("#inicio h1")).toHaveText("Colour the world, flag by flag");
  await expect(page).toHaveTitle("Atlas of Flags");
  expect(await page.locator("html").getAttribute("lang")).toBe("en");
  await page.reload();
  await expect(page.locator("#nav-paginas button").first()).toHaveText("Map");
  await page.getByRole("combobox", { name: "Find a country or territory on the map" }).fill("germany");
  await page.keyboard.press("Enter");
  await expect(page.locator("#janela h2")).toHaveText("Germany");
  await expect(page.locator("#janela")).toContainText("Berlin");
});

test("comparar: duplas, escolha livre, cortina e teste", async ({ page }) => {
  await page.goto("/#/comparar");
  await expect(page.locator(".dupla")).toHaveCount(36);
  await page.locator("#todas-duplas").click();
  await page.locator(".dupla", { hasText: "Noruega e Islândia" }).click();
  await expect(page.locator(".sabia")).toContainText("cruz vermelha");
  const corte = () =>
    page.locator(".cortina-quadro").evaluate((e) => (e as HTMLElement).style.getPropertyValue("--corte"));
  await page.locator(".cortina input").press("Home");
  expect(await corte()).toBe("0%");
  await page.locator("#lado-b").fill("japao");
  await page.locator("#lado-b").press("Enter");
  await expect(page.locator(".sabia")).toHaveCount(0);
  await expect(page.locator(".comparativo")).toContainText("Tóquio");
  const certa = bandeiraNaTela(await page.locator(".teste-dupla > img").getAttribute("src"));
  await page
    .locator(".teste-dupla")
    .getByRole("button", { name: nomeDe(certa), exact: true })
    .click();
  await expect(page.locator(".teste-dupla [role=status]")).toContainText("Acertou");
});

test("mapa pelo teclado: setas, zoom e Enter abrem o país da mira", async ({ page, isMobile }) => {
  test.skip(isMobile, "celular não tem teclado");
  await page.goto("/");
  await page.locator("#busca-mapa").focus();
  const mapa = page.locator("#inicio .mundo");
  for (let i = 0; i < 3 && !(await mapa.evaluate((m) => m === document.activeElement)); i++)
    await page.keyboard.press("Tab");
  await expect(mapa).toBeFocused();
  await expect(page.locator("#inicio .mira")).toHaveCSS("opacity", "1");
  for (let i = 0; i < 4; i++) await page.keyboard.press("+");
  for (let i = 0; i < 4; i++) await page.keyboard.press("ArrowUp");
  const nome = await page.locator("#inicio .aviso").innerText();
  expect(codigoDe(nome), `a mira mostra um país: ${nome}`).toBeTruthy();
  await page.keyboard.press("Enter");
  await expect(page.locator("#janela h2")).toHaveText(nome);
  await page.keyboard.press("Escape");
  await expect(page.locator("#janela")).toBeHidden();
});

test("abre sem nada pular de lugar, e avisa quando a conexão cai no meio", async ({ page, vigia }) => {
  await page.addInitScript(() => {
    const conta = window as unknown as { pulo: number };
    conta.pulo = 0;
    new PerformanceObserver((lista) => {
      for (const e of lista.getEntries()) conta.pulo += (e as unknown as { value: number }).value;
    }).observe({ type: "layout-shift", buffered: true });
  });
  // O programa demora: é nessa hora que a página incompleta aparecia e depois saltava.
  await page.route("**/assets/index-*.js", async (rota) => {
    await new Promise((segue) => setTimeout(segue, 600));
    await rota.continue();
  });
  await page.goto("/", { waitUntil: "commit" });
  // A página pré-desenhada já traz o cabeçalho, o menu e o mapa.
  await expect(page.locator("#abertura .quadro:visible")).toHaveCount(1);
  await expect(page.locator("#rodape")).toBeHidden();
  await expect(page.locator("#inicio h1")).toBeVisible();
  await expect(page.locator("#abertura")).toHaveCount(0);
  expect(await page.evaluate(() => (window as unknown as { pulo: number }).pulo)).toBeLessThan(0.05);

  await page.route("**/assets/recortes-*.js", (rota) => rota.abort());
  await page.reload();
  await expect(page.locator("#abertura-aviso")).toContainText("Recarregue a página");
  await page.unroute("**/assets/recortes-*.js");
  // E quando nem o programa chega.
  await page.unroute("**/assets/index-*.js");
  await page.route("**/assets/index-*.js", (rota) => rota.abort());
  await page.reload();
  await expect(page.locator("#abertura-aviso")).toContainText("Recarregue a página");
  await page.unroute("**/assets/index-*.js");
  await page.reload();
  await expect(page.locator("#abertura")).toHaveCount(0);
  vigia.length = 0; // a queda foi de propósito
});

for (const idioma of ["pt-BR", "en-GB"])
  test(`a página pré-desenhada fica no mesmo lugar da de verdade, em ${idioma}`, async ({
    browser,
    isMobile,
  }, info) => {
    const { viewport, baseURL } = info.project.use;
    const contexto = await browser.newContext({ viewport, baseURL, isMobile, locale: idioma });
    const page = await contexto.newPage();
    let soltar = () => {};
    const espera = new Promise<void>((segue) => {
      soltar = segue;
    });
    await page.route("**/assets/index-*.js", async (rota) => {
      await espera;
      await rota.continue();
    });
    // As letras chegam antes da medida: com outra letra, tudo teria outro tamanho.
    const lugares = (raiz: string) =>
      page.evaluate(async (onde) => {
        await document.fonts.ready;
        return Object.fromEntries(
          [
            ".topo",
            ".marca",
            ".marca svg",
            ".aba-pagina",
            ".item-modo",
            ":is(.titulo-grande, #inicio h1)",
            ".quadro",
          ].map((nome) => {
            const todos = [...document.querySelectorAll(`${onde} ${nome}`)].filter((e) => e.getClientRects().length);
            const { x, y, width, height } = todos.at(-1)?.getBoundingClientRect() ?? new DOMRect();
            return [nome, [todos.length, x, y, width, height].map(Math.round)];
          }),
        );
      }, raiz);
    await page.goto("/", { waitUntil: "commit" });
    await expect(page.locator("#abertura .quadro:visible")).toHaveCount(1);
    const antes = await lugares("#abertura");
    soltar();
    await expect(page.locator("#abertura")).toHaveCount(0);
    const depois = await lugares("body");
    for (const [nome, medidas] of Object.entries(antes))
      for (const [i, valor] of medidas.entries())
        expect(Math.abs(valor - (depois[nome]?.[i] ?? 0)), `${nome}: ${medidas} e ${depois[nome]}`).toBeLessThanOrEqual(
          2,
        );
    await contexto.close();
  });

test("endereço: cada tela tem o seu, e os botões voltar e avançar funcionam", async ({ page }) => {
  const endereco = () => page.evaluate(() => location.pathname + location.hash);
  await page.goto("/");
  await page.locator("#rodape").getByRole("link", { name: "Privacidade" }).click();
  await expect(page.locator("#privacidade h1")).toBeVisible();
  expect(await endereco()).toBe("/#/privacidade");
  await expect(page).toHaveTitle("Privacidade | Atlas de Bandeiras");
  // Era aqui que o endereço ficava preso em /privacidade.
  await page.locator("#marca").click();
  await expect(page.locator("#inicio h1")).toBeVisible();
  expect(await endereco()).toBe("/");
  await expect(page).toHaveTitle("Atlas de Bandeiras");
  await page.goBack();
  await expect(page.locator("#privacidade h1")).toBeVisible();
  await page.goForward();
  await expect(page.locator("#inicio h1")).toBeVisible();
  await page.locator("[data-modo=localizar]").click();
  await expect(page.locator("#jogo")).toBeVisible();
  expect(await endereco()).toBe("/#/localizar");
  await page.reload();
  await expect(page.locator("#pergunta")).toContainText("Ache no mapa");
  // Endereço que não existe abre o mapa.
  await page.goto("/#/nao-existe");
  await page.reload();
  await expect(page.locator("#inicio h1")).toBeVisible();
});

test("tema: segue o aparelho, troca no botão e abre certo na próxima visita", async ({ page, vigia }) => {
  await page.emulateMedia({ colorScheme: "dark" });
  await page.goto("/");
  const fundo = () => page.evaluate(() => getComputedStyle(document.body).backgroundColor);
  const noite = await fundo();
  await page.getByRole("button", { name: "Usar o tema claro" }).click();
  const dia = await fundo();
  expect(dia).not.toBe(noite);
  // Na volta, a cor já está certa antes de o programa principal rodar: a página não pisca.
  await page.route("**/assets/*.js", (rota) => rota.abort());
  await page.goto("/", { waitUntil: "commit" });
  await expect(page.locator("html")).toHaveAttribute("data-tema", "claro");
  await page.waitForLoadState();
  vigia.length = 0; // os arquivos barrados aqui são de propósito
  await page.unroute("**/assets/*.js");
  await page.reload();
  expect(await fundo()).toBe(dia);
  await expect(page.getByRole("button", { name: "Usar o tema escuro" })).toBeVisible();
});

test("privacidade e termos: abrem pelo rodapé, e o botão apaga o que está no navegador", async ({ page }) => {
  await page.goto("/");
  await page.evaluate(() => {
    localStorage.setItem("atlas-acertados", '["br","ar"]');
    localStorage.setItem("de-outro-site", "fica");
  });
  await page.reload();
  await expect(page.locator("#inicio")).toContainText("2 de 196");
  await page.locator("#rodape").getByRole("link", { name: "Termos de uso" }).click();
  await expect(page.locator("#termos h1")).toHaveText("Termos de uso");
  await page.locator("#termos").getByRole("link", { name: "Privacidade" }).click();
  await expect(page.locator("#privacidade h1")).toHaveText("Privacidade");
  await expect(page.locator("#privacidade, #termos").filter({ hasText: /\{\w+\}/ })).toHaveCount(0);
  await page.locator("#apagar-local").click();
  await page.locator("#ficar").click();
  expect(await page.evaluate(() => localStorage.getItem("atlas-acertados"))).toBeTruthy();
  await page.locator("#apagar-local").click();
  await page.locator("#sair").click();
  await expect.poll(() => page.evaluate(() => Object.keys(localStorage))).toEqual(["de-outro-site"]);
});

test("dado estragado no navegador não impede o site de abrir", async ({ page }) => {
  await page.goto("/");
  for (const lixo of ['"texto"', "123", "[null,1,{}]", '{"br":null,"ar":{"etapa":"x"}}', "{quebrado", '{"dia":"x"}']) {
    await page.evaluate((valor) => {
      const nomes = ["acertados", "revisao", "dia", "dia-total", "apelido", "idioma", "tema", "recorde-opcoes"];
      for (const nome of nomes) localStorage.setItem(`atlas-${nome}`, valor);
    }, lixo);
    for (const tela of ["inicio", "diaria", "ranking", "valendo"]) {
      await page.goto(`/#/${tela}`);
      await page.reload();
      await expect(page.locator(`#${tela} h1`), `${tela} com ${lixo}`).toBeVisible();
    }
    await page.locator("[data-modo=opcoes]").click();
    await expect(page.locator("#jogo .opcao").first()).toBeVisible();
  }
});

test("a régua e a coordenada do mapa batem com o ponto do cursor", async ({ page, isMobile }) => {
  test.skip(isMobile, "a coordenada segue o mouse");
  await page.goto("/");
  const mapa = page.locator("#inicio .mundo");
  const caixa = await mapa.boundingBox();
  if (!caixa) throw new Error("sem mapa");
  await expect(page.locator("#inicio .regua")).toContainText("0°");
  // O traço da régua que diz 40°O e o cursor na mesma vertical precisam dar a mesma longitude.
  const marca = await page.locator("#inicio .regua text", { hasText: /^40°O$/ }).boundingBox();
  if (!marca) throw new Error("sem a marca de 40°O");
  await page.mouse.move(marca.x + marca.width / 2, caixa.y + caixa.height / 2);
  await expect(page.locator("#inicio .posicao")).toHaveText(/ 40°O$/);
});

test("o cartão do link traz imagem, título e texto", async ({ page, request }) => {
  await page.goto("/");
  const meta = (nome: string) => page.locator(`meta[property="og:${nome}"]`).getAttribute("content");
  expect(await meta("title")).toContain("196 países");
  expect(await meta("image")).toMatch(/^(https:\/\/[^/]+)?\/previa\.png$/);
  const imagem = await request.get("/previa.png");
  expect(imagem.headers()["content-type"]).toBe("image/png");
  const bytes = await imagem.body();
  expect([bytes.readUInt32BE(16), bytes.readUInt32BE(20)]).toEqual([1200, 630]);
});

test("a CSP e os Trusted Types barram código injetado", async ({ page, vigia }) => {
  const resposta = await page.goto("/");
  const csp = resposta?.headers()["content-security-policy"] ?? "";
  for (const regra of [
    "default-src 'none'",
    "script-src 'self'",
    "frame-ancestors 'none'",
    "require-trusted-types-for 'script'",
  ])
    expect(csp).toContain(regra);
  expect(csp).not.toContain("unsafe");
  await expect(page.locator("#inicio h1")).toBeVisible();
  const html = await page.evaluate(() => {
    try {
      document.body.insertAdjacentHTML("beforeend", "<img src=x onerror=alert(1)>");
      return "passou";
    } catch (e) {
      return (e as Error).name;
    }
  });
  expect(html).toBe("TypeError");
  const rodou = await page.evaluate(async () => {
    const s = document.createElement("script");
    try {
      s.textContent = "window.invadido = 1";
    } catch {
      return "barrado";
    }
    document.body.append(s);
    return "invadido" in window ? "rodou" : "barrado";
  });
  expect(rodou).toBe("barrado");
  vigia.length = 0; // os avisos da CSP aqui são o que se queria ver
});
