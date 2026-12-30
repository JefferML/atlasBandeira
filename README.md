<div align="center">

<img src="public/icone.svg" width="104" alt="Uma bandeira de duas faixas que é também uma andorinha em voo">

# Atlas de Bandeiras

**Toda bandeira conta uma história. Este atlas explica cada uma, pedaço por pedaço.**

### [Abrir o atlas](https://atlas-de-bandeiras.jefferml.workers.dev)

![O atlas em uso: tocar nas partes da bandeira do Brasil, abrir o céu, jogar a bandeira do dia, montar a da África do Sul e comparar Noruega e Islândia](docs/atlas.gif)

196 países &nbsp;|&nbsp; 58 territórios &nbsp;|&nbsp; 969 partes de bandeira explicadas &nbsp;|&nbsp; 1.543 curiosidades &nbsp;|&nbsp; 12 modos de jogo &nbsp;|&nbsp; português e inglês

[![Conferir](https://github.com/JefferML/atlasBandeira/actions/workflows/conferir.yml/badge.svg)](https://github.com/JefferML/atlasBandeira/actions/workflows/conferir.yml)

</div>

## Por que existe

Quiz de bandeira costuma ensinar a decorar. Este quer que você entenda: por que o Cruzeiro do Sul fica no centro da nossa, por que o disco de Palau é a lua e não o sol, por que a Tailândia escolheu um desenho que nunca fica de cabeça para baixo e por que Macau, que é uma cidade, tem bandeira e placa de rua em português.

## O que tem

|                                                                                 |                                                                                                                                                                                                     |
| ------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| ![Bandeira da Coreia do Sul com o sinal do céu aceso](docs/ficha.png)           | **Bandeira por partes.** A bandeira abre limpa. Toque numa cor, estrela ou brasão: só ela acende, o resto clareia e o texto explica. Ao lado ficam a história, as curiosidades, o mapa e as fontes. |
| ![Bandeira do dia coberta em parte e a lista de países filtrada](docs/diaria.png)    | **Bandeira do dia.** A mesma para o mundo inteiro. Cada erro mostra mais um pedaço e diz a distância e a direção do país certo.                                                                     |
| ![Bandeira da África do Sul pela metade, com as peças ao lado](docs/montar.png) | **Monte a bandeira.** Cada cor e cada figura no seu lugar, com duas peças que sobram.                                                                                                               |
| ![Noruega e Islândia lado a lado, com as outras duplas em cima](docs/comparar.png)  | **Comparar.** 36 duplas que confundem, uma cortina para passar de uma à outra e a dica para nunca mais trocar.                                                                                      |
| ![Modo Onde fica, com o mapa sem nomes](docs/onde.png)                          | **Jogos no mapa.** Ache o lugar pedido, ou diga o nome e a bandeira do que está em verde.                                                                                                            |
| ![Globo do Brasil com a estrela do Pará escolhida](docs/ceu.png)                | **O céu do Brasil.** As 27 estrelas são clicáveis e mostram o estado e a constelação.                                                                                                               |

![O mesmo mapa-múndi dividido ao meio: carta náutica clara de um lado, painel escuro do outro](docs/temas.png)

**Do Brasil à ilha de Páscoa.** Além dos 196 países, entram 58 territórios e nações que têm bandeira: Groenlândia, Hong Kong, Macau, Escócia, Kosovo, Porto Rico, Malvinas, Tristão da Cunha, Terras Austrais Francesas. Cada um tem a mesma ficha de um país, e ela diz a situação do lugar sem tomar partido. Dá para jogar só com países, só com territórios ou com tudo, com um recorde para cada escolha.

**Tem vida.** A marca bate as asas e voa se você clicar nela. De vez em quando um bando cruza o mapa e foge do mouse. A bandeira da ficha vai ao vento num botão, e a cada marca boa no jogo chovem bandeiras. Quem prefere menos movimento no aparelho não vê nada disso. E há um segredo: procure por `café` no mapa.

**Feito para parecer uma mesa de navegação.** De dia, uma carta náutica; à noite, o painel de um navio. A régua em volta do mapa marca latitude e longitude de verdade e muda de escala quando se aproxima. O magenta dos botões é a cor que as cartas náuticas usam para rotas e avisos. A letra dos títulos, B612, foi desenhada para painel de avião. A marca é uma bandeira que virou andorinha: o corte em V na ponta de uma bandeira se chama mesmo rabo de andorinha, e a ave, símbolo dos marinheiros, troca de continente todo ano.

**Atualizado com o mundo.** Em 2026, a Coreia do Norte encurtou a bandeira, Honduras voltou ao azul-escuro, Nauru virou Naoero e a Guiné Equatorial mudou de capital. Tudo isso já está aqui.

Também tem ranking por apelido, cards para estudar, guia de vexilologia (o estudo das bandeiras) e busca de curiosidades por assunto.

## Rodar no seu computador

Precisa do [Node.js](https://nodejs.org) 22.19 ou mais novo.

```
npm ci
npm run dev
```

`npm ci` instala exatamente as versões testadas. Abra o endereço que aparecer, em geral `http://localhost:5173`. O ranking funciona ali também, com um banco local só seu.

**No celular:** com o computador e o celular no mesmo Wi-Fi, rode `npm run celular` e abra no celular o endereço que aparece em `Network`. Se o Windows perguntar, permita o acesso em redes privadas. Copiar o resultado do dia só funciona no site publicado, porque o navegador exige conexão segura.

## Modos de jogo

| Modo              | O que fazer                                                               | Peso       |
| ----------------- | ------------------------------------------------------------------------- | ---------- |
| Bandeira do dia   | descobrir em 5 palpites; muda à meia-noite de Brasília                    | à parte    |
| Valendo ranking   | 4 alternativas contra o relógio, conferido pelo servidor                  | x1 e x2    |
| Clássico          | escolher entre 4 nomes                                                    | x1         |
| Digitar           | escrever o nome                                                           | x2         |
| Completar         | digitar só as letras que faltam                                           | x1,5       |
| Distorcida        | reconhecer a bandeira espelhada, sem cor, desfocada ou com cores trocadas | x2         |
| Onde fica         | clicar no lugar, num mapa sem nomes                                       | x2         |
| Que lugar é       | escrever o nome do lugar em verde e depois achar a bandeira               | x3         |
| Qual parte é esta | dizer o que a parte acesa significa                                       | x2         |
| Monte a bandeira  | encaixar as peças; vale errar duas vezes                                  | x2         |
| Vexilologia       | famílias, termos e história                                               | x1,5       |
| Revisão           | o que você errou, na hora certa de rever                                  | não pontua |

Nos modos do Clássico à Vexilologia, escolha no alto da tela: **Países**, **Territórios** ou **Tudo**. A bandeira do dia e o ranking ficam só com os 196 países, para a disputa ser igual para todo mundo.

Cada acerto vale 10, 20 ou 30 pontos, conforme a dificuldade, vezes o peso. O primeiro erro encerra a partida.

**Valendo ranking:** começa com 14 segundos por bandeira e perde 1 a cada 3 acertos, até ficar com 6. Da 16ª em diante, a bandeira vem distorcida e vale o dobro.

**Distorção justa:** sem cor, Chade e Romênia são a mesma imagem, e escolher entre as duas seria sorte. Por isso as 253 bandeiras dos jogos foram comparadas duas a duas, pixel a pixel, em cada uma das quatro distorções. As que não dá para separar nunca aparecem juntas.

![Chade e Romênia com cor, sem cor, e Chade ao lado da Mongólia sem cor](docs/distorcao.png)

**Revisão espaçada:** a bandeira que você errou volta em 1, 3, 7, 16 e 35 dias. Cada acerto afasta a próxima vez, e um erro recomeça a conta.

**Pelo teclado:** `1` a `4` respondem, as setas trocam de aba, e no mapa as setas movem, `+` e `-` aproximam e `Enter` escolhe o lugar da mira.

## Como funciona por dentro

[TypeScript](https://www.typescriptlang.org) no código, [Vite](https://vite.dev) para montar o site e [Cloudflare Workers](https://developers.cloudflare.com/workers/) com banco D1 no ranking. No navegador não entra nenhuma biblioteca. O código do lugar (`br`, `jp`, `gl`) é a chave de tudo:

```mermaid
flowchart LR
  subgraph Navegador
    C["código: br"] --> D["dados<br>textos em pt ou en"]
    D --> P["peças<br>ficha, mapa, bandeira"]
    G["regras<br>pontos, revisão, dia"] --> J[jogos]
    P --> J & T[telas]
  end
  J -- "só no modo Valendo ranking" --> S["servidor<br>sorteia, cronometra e corrige"]
  S --> B[(banco)]
```

| Pasta         | O que tem                                                                                        |
| ------------- | ------------------------------------------------------------------------------------------------ |
| `src/regras/` | as contas do jogo, sem tela: pontos, alternativas, revisão, bandeira do dia, distância, montagem |
| `src/pecas/`  | o que aparece em mais de um lugar: ficha, mapa, busca, bandeira por partes, céu, andorinhas, vento |
| `src/jogo/`   | os modos e o andamento da partida                                                                |
| `src/telas/`  | uma tela por arquivo                                                                             |
| `src/base/`   | funções pequenas: criar elementos, salvar no navegador, idioma, chamar o servidor                |
| `src/idioma/` | os textos dos botões e avisos, em `pt.ts` e `en.ts`                                              |
| `src/dados/`  | população, contornos, mapa e fontes; os textos ficam em `pt/` e `en/`                            |
| `servidor/`   | o ranking: partida, placar, apelido e proteções; e o bule                                        |
| `migracoes/`  | as tabelas do banco                                                                              |
| `src/esqueleto.ts` | a página pré-desenhada, que aparece antes de o programa chegar                              |
| `public/`     | as 254 bandeiras, o ícone, a imagem de prévia, o bule e os cabeçalhos de segurança               |
| `desenhos/`   | as bandeiras desenhadas ou montadas aqui, como as de Coreia do Norte, Síria, Bonaire e Martinica |
| `ferramentas/` | mede quais bandeiras ficam iguais em cada distorção e grava em `src/dados/rivais.json`          |
| `testes/`     | regras e dados (`unidade`), ranking (`servidor`) e o site inteiro (`navegador`)                  |

**Para corrigir um texto:** procure o código do lugar em `src/dados/pt/historias.json` ou `partes.json` e mude também em `en/`. A página atualiza sozinha.

**Para trocar a imagem de uma bandeira:** depois de trocar o arquivo em `public/bandeiras`, rode `npm run rivais`, que compara todas de novo no navegador dos testes, em menos de um minuto. Se você esquecer, um teste avisa.

**Para mudar uma cor:** todas estão no começo de `src/estilo.css`, em pares: `light-dark(de dia, à noite)`.

<details>
<summary><b>O que faz cada arquivo de configuração</b></summary>

| Arquivo                          | Para que serve                                                                              |
| -------------------------------- | ------------------------------------------------------------------------------------------- |
| `package.json`                   | os comandos (`npm run ...`) e a lista de ferramentas                                        |
| `package-lock.json`              | a versão exata de cada ferramenta; não se edita à mão                                       |
| `.npmrc`                         | proíbe que pacote baixado rode programa ao instalar                                         |
| `vite.config.ts`                 | junta o site e o servidor da Cloudflare no seu computador e monta a página pré-desenhada    |
| `tsconfig.json`                  | o quanto o TypeScript é rígido: aqui, no máximo. O do servidor fica em `servidor/`          |
| `biome.json`                     | o estilo do código: aspas, espaços e erros comuns                                           |
| `wrangler.jsonc`                 | a publicação na Cloudflare: nome, banco, limites de pedido e a faxina diária                |
| `vitest.config.ts`               | os testes rápidos: regras e dados no Node, ranking no motor da Cloudflare                   |
| `playwright.config.ts`           | os testes no navegador: tamanho de tela, tempo máximo e quantos rodam juntos                |
| `.github/workflows/conferir.yml` | o que o GitHub roda a cada envio                                                            |
| `.github/dependabot.yml`         | uma vez por mês, o GitHub propõe as versões novas das ferramentas                           |
| `public/_headers`                | os cabeçalhos de segurança que vão junto com cada página                                    |

</details>

## Testes

| Comando                   | O que confere                                                                                                      | Quando rodar                        |
| ------------------------- | ------------------------------------------------------------------------------------------------------------------ | ----------------------------------- |
| `npm run conferir`        | estilo, tipos, regras, textos dos 254 lugares nos dois idiomas e o ranking, com tentativas de trapaça               | antes de cada commit; leva segundos |
| `npm run teste:navegador` | abre o site e joga: todos os modos, as 969 partes, teclado, acessibilidade e o desenho das telas em cinco larguras | depois de mexer em tela             |
| `npm run conferir:tudo`   | os dois acima                                                                                                      | o GitHub faz isso a cada envio      |
| `npm run conferir:site`   | o site publicado: proteções, ranking e prévia do link                                                              | depois de publicar                  |

Na primeira vez, o teste no navegador precisa de `npx playwright install chromium`.

## Segurança e privacidade

No ranking, o navegador só manda a alternativa escolhida: sorteio, relógio e pontos são do servidor. O site não usa cookie, rastreador nem arquivo de fora, e o ranking guarda só apelido, pontos, tempo e data. O que cada proteção faz e o que ela não impede está em [SECURITY.md](SECURITY.md).

O progresso fica no `localStorage`, a memória do próprio navegador. Limpar os dados do navegador apaga tudo. As páginas Privacidade e Termos de uso, no rodapé do site, dizem isso a quem joga.

<details>
<summary><b>Publicar e cuidar do ranking</b></summary>

O site cabe no plano gratuito da Cloudflare.

1. Crie uma conta em [dash.cloudflare.com](https://dash.cloudflare.com/sign-up), confirme o e-mail e ligue a verificação em duas etapas.
2. `npx wrangler login` abre o navegador e pede a sua autorização. Nenhuma senha vai para o projeto.
3. `npx wrangler d1 create atlas --update-config=false` cria o banco e mostra um `database_id`. Cole o número em `wrangler.jsonc`, no lugar dos zeros. Ele não é segredo.
4. `npm run publicar` monta o site, cria as tabelas e envia. Na primeira vez, ele pergunta se pode criar as tabelas e qual será o seu nome em `workers.dev`. No fim aparece o endereço: `https://atlas-de-bandeiras.SEU-NOME.workers.dev`.
5. `npm pkg set homepage=ENDERECO`, com o endereço que apareceu, e `npm run publicar` de novo. É o que faz a imagem aparecer quando o link é colado no LinkedIn.
6. `npm run conferir:site ENDERECO` testa o site no ar: página, proteções, ranking e prévia do link.

Para ver os erros do servidor ao vivo, use `npx wrangler tail`.

**Endereço próprio.** Com um domínio seu na Cloudflare, dá para barrar excesso de pedidos antes de ele chegar ao servidor:

1. Em `wrangler.jsonc`, acrescente `"routes": [{ "pattern": "seudominio.com.br", "custom_domain": true }]` e mude `"workers_dev"` para `false`. Sem isso, o endereço antigo continuaria aberto e sem a proteção.
2. No painel do domínio, em Security, crie a regra de limite do plano grátis: caminho que começa com `/api/`, mais de 20 pedidos em 10 segundos, bloquear.
3. Atualize o `homepage` e publique.

Ver os apelidos mais novos:

```
npx wrangler d1 execute DB --remote --command "SELECT apelido, apelido_norm, datetime(criado_em / 1000, 'unixepoch') AS criado FROM jogadores ORDER BY criado_em DESC LIMIT 20"
```

Apagar um apelido ofensivo e os pontos dele, trocando `exemplo` pelo `apelido_norm` da lista:

```
npx wrangler d1 execute DB --remote --command "DELETE FROM placar WHERE apelido_norm = 'exemplo'; DELETE FROM jogadores WHERE apelido_norm = 'exemplo'"
```

Os dois só funcionam com o login do dono da conta.

</details>

## Fontes e licenças

Cada ficha tem uma aba com as páginas usadas. O método, os limites e a licença de cada item estão em [docs/FONTES.md](docs/FONTES.md). O que mudou em cada versão está no [CHANGELOG.md](CHANGELOG.md).

Código e textos sob a [licença MIT](LICENSE): pode usar, mudar e distribuir, mantendo o aviso de autoria. As bandeiras são de domínio público, e as letras seguem a SIL Open Font License.

## Próximos passos

- [x] Publicar on-line
- [ ] Testar em mais celulares
- [ ] Linha do tempo: as bandeiras que cada país já teve

Feito por Jefferson Melo Lima, estudante de ADS na FATEC Indaiatuba, com ajuda de IA no código e nos textos.
