# Atlas de Bandeiras

Quiz para aprender as bandeiras do mundo, e a história por trás delas. Cada resposta abre um cartão com a bandeira, o mapa e o texto sobre o país.

## Como rodar

Abra o `index.html` no navegador. Não há instalação; as imagens das bandeiras precisam de internet.

## Modos

| Modo | Como funciona | Pontos |
| --- | --- | --- |
| Clássico | 4 alternativas | x1 |
| Digitar | escrever o nome | x2 |
| Completar | nome com letras escondidas | x1,5 |
| Distorcida | espelhada, sem cor ou desfocada | x2 |
| Vexilologia | famílias, termos e história | x1,5 |

Cada acerto vale 10, 20 ou 30 pontos, conforme a dificuldade, vezes o peso do modo. O primeiro erro encerra a partida.

Fora do quiz há as **Aulas de vexilologia** e a coleção de **Curiosidades**. O recorde de cada modo fica salvo no navegador.

## Organização

| Arquivo | Conteúdo |
| --- | --- |
| `index.html` | telas |
| `style.css` | aparência |
| `app.js` | regras do jogo |
| `dados/paises.js` | 196 países: código, nome, continente e dificuldade |
| `dados/historias.js` | textos de aprendizado |
| `dados/familias.js` | famílias de bandeiras |
| `dados/vexilologia.js` | aulas e perguntas |
| `dados/mapa.js` | contornos e posições para o mapa |

## Progresso dos textos

- [x] América do Sul
- [ ] Europa
- [ ] África
- [ ] Ásia
- [ ] América do Norte e Central
- [ ] Oceania

## Créditos

- Imagens: [flagcdn / Flagpedia](https://flagpedia.net)
- Contornos: Natural Earth, via [world-atlas](https://github.com/topojson/world-atlas)
- Posições: [world-countries](https://github.com/mledoze/countries) (ODbL)

Feito por Jefferson Melo Lima, estudante de ADS na FATEC Indaiatuba.
