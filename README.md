# Atlas de Bandeiras

Quiz para aprender as bandeiras do mundo, e a história por trás delas. Cada resposta abre um cartão com a bandeira, o mapa e o texto sobre o país.

## Como rodar

Abra o `index.html` no navegador. Não há instalação; as imagens das bandeiras e as fontes precisam de internet.

## O que tem

- **Mapa de progresso:** cada país que você acerta ganha cor no mapa da tela inicial.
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
| `js/ficha.js` | ficha do país, mapa e janela |
| `js/jogo.js` | modos, pontuação e respostas |
| `js/explorar.js` | cards aleatórios |
| `js/guia.js` | guia e curiosidades |
| `js/app.js` | cabeçalho, navegação e tela inicial |
| `dados/` | países, histórias, famílias, guia e mapa |

O código do país (`br`, `jp`) liga tudo: com ele o app acha a imagem, o texto, a família e o contorno no mapa.

## Progresso dos textos

51 de 196 países.

- [x] América do Sul
- [x] América do Norte, Central e Caribe
- [ ] Europa (8 prontos)
- [ ] África (5 prontos)
- [ ] Ásia (3 prontos)
- [ ] Oceania

As fontes estão em [FONTES.md](FONTES.md).

## Créditos

- Imagens: [flagcdn / Flagpedia](https://flagpedia.net)
- Contornos: Natural Earth, via [world-atlas](https://github.com/topojson/world-atlas)
- Posições: [world-countries](https://github.com/mledoze/countries) (ODbL)

Feito por Jefferson Melo Lima, estudante de ADS na FATEC Indaiatuba.
