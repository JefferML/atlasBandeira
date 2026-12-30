# Histórico de versões

## Versão 15

**Ranking**

- O tempo encurta: 14 segundos nas três primeiras bandeiras, 1 a menos a cada três, até 6. Antes, eram sempre 15.
- Da 16ª em diante, a bandeira vem espelhada, sem cor, desfocada ou com as cores trocadas, e vale o dobro. A 15ª avisa.
- No celular, o relógio, a bandeira e as quatro alternativas cabem na tela sem rolar.

**Distorcida**

- As alternativas agora são justas, aqui e no ranking. As 253 bandeiras foram comparadas duas a duas em cada distorção, e as que ficam iguais, como Chade e Romênia sem cor, nunca aparecem juntas.
- Uma bandeira só recebe a distorção que muda alguma coisa nela sem apagar o desenho. O Japão não vem mais espelhado, nem Bangladesh sem cor.
- O desfoque acompanha o tamanho da bandeira. No celular, ele era mais forte do que no computador.

**Correções**

- Procurar por "chá" no mapa leva ao bule. Antes, só aparecia o Chade.
- As andorinhas só passam e fogem do mouse. A curiosidade ao clicar saiu: elas fugiam antes do clique.
- Os avisos de erro da bandeira do dia e do ranking apareciam soltos no pé da tela, por causa de um estilo da versão 14.

## Versão 14

**Lugares novos**

- 58 territórios e nações com bandeira própria, com tudo o que os países têm: partes, história, símbolos, curiosidades, mapa, números e fontes. Entre eles Groenlândia, Hong Kong, Macau, Escócia, Kosovo, Gibraltar, Malvinas, Tristão da Cunha, ilha de Páscoa e Terras Austrais Francesas.
- A ficha diz a situação de cada um e a que país é ligado, e a do país lista os territórios dele.
- Nos jogos, dá para escolher Países, Territórios ou Tudo. Cada escolha tem o próprio recorde. A bandeira do dia e o ranking continuam com os 196 países.
- 12 duplas novas no Comparar e duas famílias de bandeiras: a do canto britânico com cruzes de santos e a do Reino dos Países Baixos.

**Textos**

- 727 curiosidades dos países reescritas ou aumentadas, de 21 mil para 37 mil palavras: a que era uma linha virou uma história. Nenhuma tem menos de 15 palavras, e um teste garante isso.
- Aspas de verdade no lugar das retas.

**Visual**

- Cabeçalho solto da borda, translúcido e arredondado. A página aberta é marcada por uma onda que desliza de uma à outra, no lugar do traço rosa.
- A marca bate as asas, e um clique a faz voar pela tela.
- Um bando de andorinhas cruza o mapa de vez em quando e foge do mouse.
- A bandeira da ficha vai ao vento, num botão.
- Chuva de bandeiras ao chegar a 10, 25, 50 seguidas ou completar um modo.
- Os cartões de Curiosidades usam a largura toda para o texto.
- Quem pede menos movimento no aparelho não vê nenhuma dessas animações.
- Um segredo. Dica: o servidor não serve café.

**Correções**

- A Groenlândia aparecia apagada e sem contorno, porque era desenhada como fundo, sem dados. O mesmo valia para os outros territórios e para a Somalilândia e o norte de Chipre, agora desenhados com o país.
- O mapa abre mais cedo: as histórias e as curiosidades, três quartos do texto, chegam depois dele.

## Versão 13

**Países**

- 308 curiosidades a mais, em 180 países: agora são 1.192, com pelo menos cinco em cada um. Antes, 112 países tinham menos de cinco.
- 376 explicações de partes da bandeira aprofundadas. Antes, 304 das 736 tinham até cinco palavras, como "A paz.".
- Símbolos reescritos em 113 países e origem em 20.
- Um teste impede que um país volte a ficar raso.

**O que mudou no mundo em 2026**

- Coreia do Norte: bandeira nova, mais curta (1:1,65) e com filetes mais grossos.
- Nauru agora se chama Naoero. Quem digitar o nome antigo também acerta.
- Guiné Equatorial: a capital passou a ser Ciudad de la Paz.

**Visual**

- Marca nova: uma bandeira em rabo de andorinha que levanta voo.
- A página aparece desenhada antes de o programa chegar: cabeçalho, menu e mapa no lugar certo, em vez da tela só com a marca.
- Cabeçalho numa linha só, com um traço de rota que corre até a página aberta.
- No celular, as abas da ficha viraram um quadro de células iguais. Antes, "Fontes" caía sozinha na segunda linha.

**Correções**

- Cada tela e cada modo têm o próprio endereço. Antes, ele ficava preso em `/privacidade` depois de voltar ao mapa. Os botões voltar e avançar do navegador agora funcionam.
- Em `npm run dev`, a página abria sem estilo por um instante.
- Se a conexão cai ao abrir, o aviso aparece sempre. Às vezes ele sumia e a tela ficava vazia.
- Em "Qual parte é esta?", as alternativas ficaram do mesmo tamanho: vai só o sentido, e o resto da explicação aparece depois da resposta.

## Versão 12

- Marca nova: metade globo, metade bandeira. O mastro é o eixo da Terra, com a inclinação dela.
- Tela de abertura com a marca. Antes, as barras e o rodapé apareciam no lugar errado e saltavam enquanto o site carregava.
- O mapa aparece mais cedo: os contornos das partes, quase metade do peso, chegam logo depois dele.
- Termos e Privacidade: proibição clara de dado pessoal no apelido e nome atual da ANPD, Agência Nacional de Proteção de Dados.
- `npm run conferir:site` testa o site publicado.
- As atualizações automáticas do Playwright voltaram a passar: uma trava antiga deixava metade dele para trás.
- Código sem uso removido, e os comentários do `index.html` não vão mais para o site.

## Versão 11

**Visual**

- Estética de mesa de navegação: carta náutica de dia, painel de navio à noite. Nenhum fundo é branco puro.
- Tema claro e escuro. Segue o aparelho, e o botão no alto troca.
- O mapa ganhou moldura graduada com latitude e longitude, faixas de água rasa, nome dos oceanos, equador e a coordenada do cursor.
- Marca nova: um mapa dobrado que também é uma bandeira. Letras novas: B612, feita para painel de avião, e Source Serif, para leitura.
- Imagem de prévia quando o link é colado no LinkedIn ou no WhatsApp.

**Segurança**

- Pedido gigante que não diz o tamanho agora é cortado em 512 bytes. Antes, o servidor lia tudo para só depois recusar.
- Abrir uma partida grava uma linha no banco, e não três. A lista do ranking fica na memória por 10 segundos.
- `package-lock.json` completo: 139 dos 247 pacotes estavam sem o resumo que confere o download.
- Pacote baixado não roda programa ao instalar.
- Dado estragado no navegador não impede mais o site de abrir.
- O painel do banco de teste não responde a outros aparelhos do Wi-Fi.

**Regras e licença**

- Licença MIT.
- Páginas de Privacidade e Termos de uso, em português e inglês, e um botão que apaga tudo o que o site guardou no navegador.

**Por dentro**

- `npm run celular` abre o site no celular pelo Wi-Fi de casa.
- A acessibilidade é testada nos dois temas.

## Versão 10

**Jogos novos**

- Bandeira do dia: a mesma para todo mundo, 5 palpites, distância e direção, e um resultado para compartilhar.
- Qual parte é esta: a parte acende, e você diz o que ela significa.
- Monte a bandeira: encaixe as cores e as figuras.
- Comparar: 24 duplas que confundem, com uma cortina entre as duas e a dica para separar.
- Valendo ranking: partida conferida pelo servidor, com apelido e placar da semana e geral.
- Revisão espaçada: a bandeira errada volta em 1, 3, 7, 16 e 35 dias.

**Para mais gente**

- Site inteiro em inglês, com os textos dos 196 países.
- Tudo funciona pelo teclado, inclusive o mapa. Cores e nomes conferidos para leitor de tela.

**Visual**

- Achar um país agora usa uma lista do próprio site, que filtra enquanto se digita, no mapa, no palpite do dia e em Comparar.
- Espaço entre cartões, cantos e tamanhos iguais em todas as telas, medidos de 360 a 1920 pixels de largura.
- Em janela média o topo não passa mais da borda, e em monitor grande o conteúdo fica no centro.

**Conteúdo**

- Bandeiras atualizadas: Quirguistão (raios retos), Sudão do Sul (azul-claro e estrela em pé) e Honduras (azul-escuro).
- Três perguntas repetidas saíram do modo Vexilologia.

**Por dentro**

- O código passou para TypeScript, com Vite. Abrir o `index.html` com dois cliques não funciona mais: veja "Rodar no seu computador" no README.
- As bandeiras e as letras agora ficam no projeto. O site não busca nada de fora.
- Política de conteúdo (CSP), Trusted Types e outros cabeçalhos de proteção.
- Testes automáticos das regras, dos dados, do servidor e do site no navegador, rodando no GitHub a cada envio.

## Versão 9

- Todos os contornos das partes foram refeitos. Cada parte acende só a própria figura ou cor: acabaram os círculos aproximados (como no fuzil e na enxada de Moçambique) e os desenhos que ficavam acesos junto com o fundo (como os trigramas da Coreia do Sul e as estrelas da Síria).
- Quatro partes novas: a estrela de Moçambique, a do Zimbábue, a lua de Comores e as barras e triângulos da Mongólia. As quatro estrelas da Micronésia viraram uma parte só. Total: 736.
- No mapa da ficha, o círculo dos países pequenos abraça o arquipélago inteiro, mesmo quando ele cruza a borda do mapa.
- Ilhas minúsculas, que não apareciam no mapa da ficha, agora têm um traço verde.
- Partes finas ou miúdas ficaram mais fáceis de tocar.
- O espaço da bandeira fica reservado antes de a imagem chegar: a ficha não pula mais ao abrir.

## Versão 8

- A bandeira abre limpa, sem números. Cada parte é uma área de toque e acende quando escolhida.
- Contorno real das 733 partes, tirado do desenho de cada bandeira.
- Nova rodada de conferência: corrigidos Malásia, Butão, Togo, Ruanda, Tonga e Fiji. Mais de 20 países ganharam fontes.
- 19 curiosidades a mais.
- A bandeira nova da Síria é desenhada no próprio projeto.
- Ícone e descrição do site, já pensando em publicar.

## Versão 7

- Textos de África, Ásia e Oceania: agora os 196 países têm história e curiosidades.
- Bandeira por partes: 733 pontos clicáveis explicam cor, estrela, brasão e forma.
- Ficha nova, grande, no lugar do painel estreito do mapa. Um assunto por vez, sem rolagem lateral.
- Zoom com a roda do mouse.
- Modos novos: Onde fica e Que país é.
- Três famílias novas e 14 perguntas de vexilologia.
- README refeito, com animação e imagens.

## Versão 6

- 318 curiosidades novas, em todos os 88 países com texto.
- Mapa das 27 estrelas da bandeira do Brasil, com estado e constelação.
- O painel do mapa mostra história, origem, símbolos e curiosidades.
- Busca por assunto nas Curiosidades e um novo tipo de card no Explorar.
- Seis perguntas novas no modo Vexilologia.
- Dados de fronteira refeitos com fontes em domínio público. Lista em `docs/FONTES.md`.
- Correção: Canadá e Dinamarca têm fronteira terrestre.

## Versão 5

- Mapa clicável na tela inicial, com busca, zoom e regiões.
- Capital, população, área e vizinhos dos 196 países.
- Barra lateral com os modos e o progresso.
- Fontes em cada ficha.

## Versão 4

- Visual novo, tela inicial e cards aleatórios no Explorar.
- Textos das Américas e da Europa.

## Versão 3

- Sinal de acerto e erro, modo Completar com lacunas, Guia e Curiosidades.

## Versão 2

- Mapa e história no resultado de cada resposta. README preenchido.

## Versão 1

- Quiz com as 196 bandeiras, modos de jogo, pontos e recorde.
