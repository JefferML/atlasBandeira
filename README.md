# Atlas de Bandeiras

Um atlas e um quiz para aprender as 196 bandeiras do mundo e entender por que elas são assim. Clique num país e descubra a história, os símbolos e as curiosidades da bandeira dele.

![Tela inicial com o mapa-múndi e o painel do Brasil aberto](docs/mapa.png)

## Como rodar

1. Baixe ou clone o repositório.
2. Abra o `index.html` no navegador.

Não há instalação, servidor nem cadastro. As imagens das bandeiras e as letras vêm da internet.

## O que dá para fazer

- **Explorar o mapa.** Cada país abre um painel com dados, vizinhos, história e curiosidades. O que você acerta no quiz ganha cor.
- **Jogar.** São seis modos, com pontos e recorde.
- **Ler o céu do Brasil.** As 27 estrelas são clicáveis e mostram o estado e a constelação.
- **Virar cards** de bandeiras, curiosidades, famílias e conceitos.
- **Consultar o guia de vexilologia**, o estudo das bandeiras: famílias, partes, tipos de desenho e o que faz uma boa bandeira.
- **Buscar curiosidades por assunto**, como "leão", "lenda" ou "sol".

| O céu da bandeira do Brasil | Resposta certa no quiz |
| --- | --- |
| ![Globo da bandeira com a constelação de Escorpião destacada](docs/ceu.png) | ![Resultado de um acerto com a ficha do país](docs/acerto.png) |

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

## Como funciona por dentro

HTML, CSS e JavaScript puros, sem biblioteca. O código do país (`br`, `jp`) liga tudo: com ele o app acha a imagem, os textos, a família e o contorno no mapa.

```
dados/  ->  o que o jogo sabe      js/  ->  o que o jogo faz
```

| Arquivo | Conteúdo |
| --- | --- |
| `index.html`, `style.css` | estrutura e aparência |
| `js/util.js` | funções pequenas usadas por todos |
| `js/desenhos.js` | ícones e ilustrações em SVG |
| `js/progresso.js` | o que fica salvo no navegador |
| `js/ceu.js` | mapa das estrelas do Brasil |
| `js/ficha.js` | ficha do país, janela e perguntas |
| `js/mapa.js` | mapa-múndi da tela inicial |
| `js/jogo.js` | modos, pontuação e respostas |
| `js/explorar.js` | cards aleatórios |
| `js/guia.js` | guia e curiosidades |
| `js/app.js` | navegação, barra lateral e tela inicial |
| `dados/paises.js`, `geografia.js` | nomes, capitais, população, área e vizinhos |
| `dados/historias.js`, `fontes.js` | textos de cada país e páginas consultadas |
| `dados/ceu.js` | estrelas, estados e constelações |
| `dados/familias.js`, `vexilologia.js` | famílias, guia e perguntas |
| `dados/mapa.js`, `mapa-ajustes.js` | contornos dos países |

**Onde fica o progresso:** no `localStorage`, a memória do próprio navegador. Nada é enviado para lugar nenhum. Limpar os dados do navegador apaga o progresso.

**Para acrescentar um país:** escreva a entrada dele em `dados/historias.js` e as páginas usadas em `dados/fontes.js`. O jogo mostra sozinho no mapa, na ficha, nos cards e nas curiosidades.

## Situação dos textos

Os 196 países têm bandeira, mapa, dados e vizinhos. Destes, 88 têm história e curiosidades.

| Região | Prontos |
| --- | --- |
| Américas | 35 de 35 |
| Europa | 45 de 45 |
| África | 5 de 54 |
| Ásia | 3 de 48 |
| Oceania | 0 de 14 |

## Mais sobre o projeto

- [FONTES.md](FONTES.md): de onde vêm as informações e quais são os limites.
- [LICENCAS.md](LICENCAS.md): licença de cada imagem, dado e letra.
- [CHANGELOG.md](CHANGELOG.md): o que mudou em cada versão.

Feito por Jefferson Melo Lima, estudante de ADS na FATEC Indaiatuba, com ajuda de IA no código e nos textos.
