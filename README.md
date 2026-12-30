# Atlas de Bandeiras

Quiz para aprender as bandeiras do mundo, e a história por trás delas. Cada resposta abre um cartão com a bandeira, o mapa e o texto sobre o país.

## Como rodar

Abra o `index.html` no navegador. Não há instalação; as imagens das bandeiras e as fontes precisam de internet.

## O que tem

- **Mapa interativo:** clique em qualquer país para ver bandeira, capital, população, vizinhos e curiosidade. O que você acerta ganha cor.
- **Progresso por continente** e uma bandeira do dia.
- **Seis modos de jogo**, com pontos e recorde.
- **Ficha de cada país:** bandeira, mapa, história, origem, símbolos e família.
- **Explorar:** cards aleatórios de bandeiras, famílias e conceitos.
- **Guia de vexilologia:** famílias, partes da bandeira, tipos de desenho e princípios de design.
- **Curiosidades:** coleção com busca e filtro por continente.

## Modos

| Modo | Como funciona | Pontos |
| --- | --- | --- |
| Clássico | 4 alternativas | x1 |
| Digitar | escrever o nome | x2 |
| Completar | digitar só as letras que faltam | x1,5 |
| Distorcida | espelhada, sem cor, desfocada ou com cores trocadas | x2 |
| Vexilologia | famílias, termos e história | x1,5 |
| Revisão | só as bandeiras que você errou | não pontua |

Cada acerto vale 10, 20 ou 30 pontos, conforme a dificuldade, vezes o peso do modo. O primeiro erro encerra a partida, menos na Revisão: ali a bandeira errada volta no fim da fila e só sai depois de dois acertos.

## Como o código está dividido

| Arquivo | Conteúdo |
| --- | --- |
| `index.html`, `style.css` | estrutura e aparência |
| `js/util.js` | funções pequenas usadas por todos |
| `js/desenhos.js` | ícones e ilustrações em SVG |
| `js/progresso.js` | o que fica salvo no navegador |
| `js/ficha.js` | ficha do país, janela e perguntas |
| `js/mapa.js` | mapa-múndi da tela inicial |
| `js/jogo.js` | modos, pontuação e respostas |
| `js/explorar.js` | cards aleatórios |
| `js/guia.js` | guia e curiosidades |
| `js/app.js` | navegação, barra lateral e tela inicial |
| `dados/` | países, geografia, histórias, fontes, famílias, guia e mapa |

O código do país (`br`, `jp`) liga tudo: com ele o app acha a imagem, o texto, a família e o contorno no mapa.

## Progresso dos textos

88 de 196 países. Os outros já têm bandeira, mapa e dados básicos.

- [x] Américas
- [x] Europa
- [ ] África (5 prontos)
- [ ] Ásia (3 prontos)
- [ ] Oceania

Cada ficha mostra as próprias fontes. O método está em [FONTES.md](FONTES.md).

## Créditos

- Imagens: [flagcdn / Flagpedia](https://flagpedia.net)
- Contornos: Natural Earth, via [world-atlas](https://github.com/topojson/world-atlas), com os ajustes de `dados/mapa-ajustes.js`
- Posições e fronteiras: [world-countries](https://github.com/mledoze/countries) (ODbL)

Feito por Jefferson Melo Lima, estudante de ADS na FATEC Indaiatuba.
