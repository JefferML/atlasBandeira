<div align="center">

# Atlas de Bandeiras

**Toda bandeira conta uma história. Este atlas explica as 196, pedaço por pedaço.**

![O atlas em uso: clicar no Brasil, tocar nas partes da bandeira e abrir o céu](docs/atlas.gif)

196 países &nbsp;|&nbsp; 733 partes de bandeira explicadas &nbsp;|&nbsp; 883 curiosidades &nbsp;|&nbsp; 8 modos de jogo

</div>

## Por que existe

Quiz de bandeira costuma ensinar a decorar. Este quer que você entenda: por que o Cruzeiro do Sul fica no centro da nossa, por que o disco de Palau é a lua e não o sol, por que a Tailândia escolheu um desenho que nunca fica de cabeça para baixo.

## Comece agora

1. Baixe ou clone o repositório.
2. Abra o `index.html` no navegador.

Não precisa instalar nada. A internet é usada só para as imagens das bandeiras e as letras.

## O que tem

| | |
| --- | --- |
| ![Bandeira da Coreia do Sul com o sinal do céu aceso](docs/ficha.png) | **Bandeira por partes.** A bandeira abre limpa. Toque numa cor, estrela ou brasão: a parte acende, o resto clareia e o texto explica. Ao lado ficam a história, as curiosidades, o mapa e as fontes. |
| ![Modo Onde fica, com o mapa sem nomes](docs/onde.png) | **Jogos no mapa.** Ache o país pedido, ou diga o nome e a bandeira do que está em verde. |
| ![Globo do Brasil com a estrela do Pará escolhida](docs/ceu.png) | **O céu do Brasil.** As 27 estrelas são clicáveis e mostram o estado e a constelação. |

Também tem cards para estudar, guia de vexilologia (o estudo das bandeiras) e busca de curiosidades por assunto.

## Modos de jogo

| Modo | O que fazer | Peso |
| --- | --- | --- |
| Clássico | escolher entre 4 nomes | x1 |
| Digitar | escrever o nome | x2 |
| Completar | digitar só as letras que faltam | x1,5 |
| Distorcida | reconhecer a bandeira espelhada, sem cor, desfocada ou com cores trocadas | x2 |
| Onde fica | clicar no país, num mapa sem nomes | x2 |
| Que país é | escrever o nome do país em verde e depois achar a bandeira | x3 |
| Vexilologia | famílias, termos e história | x1,5 |
| Revisão | só o que você errou | não pontua |

Cada acerto vale 10, 20 ou 30 pontos, conforme a dificuldade, vezes o peso. O primeiro erro encerra a partida. Na Revisão é diferente: a bandeira volta no fim da fila e só sai depois de dois acertos.

**No mapa:** a roda do mouse aproxima, arrastar move, e no celular vale a pinça. O país que você acerta fica verde.

## Como funciona por dentro

HTML, CSS e JavaScript puros, sem biblioteca e sem servidor. O código do país (`br`, `jp`) é a chave de tudo:

```mermaid
flowchart LR
  C["código: br"] --> P[partes.js] & H[historias.js] & G[geografia.js] & M[mapa.js]
  P & H & G & M --> F[ficha.js]
  F --> T1[mapa inicial] & T2[resultado do jogo] & T3[cards]
```

<details>
<summary><b>O que faz cada arquivo</b></summary>

| Arquivo | Conteúdo |
| --- | --- |
| `index.html`, `style.css` | estrutura e aparência |
| `js/util.js` | funções pequenas usadas por todos |
| `js/desenhos.js` | ícones e ilustrações em SVG |
| `js/progresso.js` | o que fica salvo no navegador |
| `js/ficha.js` | ficha do país, bandeira por partes e janelas |
| `js/ceu.js` | mapa das estrelas do Brasil |
| `js/mapa.js` | mapa-múndi, usado na tela inicial e nos jogos |
| `js/jogo.js` | modos, pontuação e respostas |
| `js/explorar.js`, `js/guia.js` | cards, guia e curiosidades |
| `js/app.js` | navegação e tela inicial |
| `dados/paises.js`, `geografia.js` | nomes, capitais, população, área e vizinhos |
| `dados/historias.js`, `fontes.js` | textos e páginas consultadas |
| `dados/partes.js`, `recortes.js` | explicação e contorno de cada parte da bandeira |
| `imagens/` | ícone do site e a bandeira nova da Síria |
| `dados/ceu.js` | estrelas, estados e constelações |
| `dados/familias.js`, `vexilologia.js` | famílias, guia e perguntas |
| `dados/mapa.js`, `mapa-ajustes.js` | contornos dos países |

</details>

**Onde fica o progresso:** no `localStorage`, a memória do próprio navegador. Nada é enviado. Limpar os dados do navegador apaga tudo.

**Para corrigir um texto:** procure o código do país em `dados/historias.js` ou `dados/partes.js`, mude e recarregue a página.

## Fontes e licenças

Cada ficha tem uma aba com as páginas usadas. O método e os limites estão em [FONTES.md](FONTES.md), e a licença de cada item, em [LICENCAS.md](LICENCAS.md). O que mudou em cada versão está no [CHANGELOG.md](CHANGELOG.md).

## Próximos passos

- [ ] Publicar on-line
- [ ] Testar em mais celulares

Feito por Jefferson Melo Lima, estudante de ADS na FATEC Indaiatuba, com ajuda de IA no código e nos textos.
