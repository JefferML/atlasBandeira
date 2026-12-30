# Fontes e licenças

De onde vem cada informação, como ela foi conferida e o que cada item de fora permite.

Cada ficha do jogo mostra as páginas usadas naquele país. A lista completa fica em `src/dados/fontes.json`.

## Método

- **História, símbolos, origem dos nomes, capitais, população, área e fronteiras:** World Factbook da CIA, pela cópia em [factbook/factbook.json](https://github.com/factbook/factbook.json).
- **Territórios:** artigos da Wikipedia sobre cada lugar e a bandeira dele, sites de governos locais e, onde existe, o World Factbook. População de 2022 a 2026, dos censos e institutos de cada lugar.
- **Datas de adoção:** comparadas com a [lista da Wikipedia](https://en.wikipedia.org/wiki/List_of_sovereign_states_by_date_of_current_flag_adoption) nos países da Europa e em boa parte dos demais.
- **Céu da bandeira do Brasil:** Lei 5.700/1971, atualizada pela Lei 8.421/1992.
- **Autores, lendas e curiosidades:** pontos escolhidos foram conferidos em sites de governos e parlamentos, Wikipedia, Flag Institute e Flags of the World.
- **Mudanças recentes:** a lista de bandeiras, nomes e capitais foi conferida em dezembro de 2026. As quatro mudanças do ano (bandeiras da Coreia do Norte e de Honduras, nome de Naoero, capital da Guiné Equatorial) têm a notícia na ficha do país.

## Conferência automática

Estes testes rodam sozinhos a cada mudança, com `npm run conferir`.

- Cada parte da bandeira foi testada: se o texto fala em "faixa verde", o ponto de partida precisa cair sobre verde, e a área acesa precisa ter só aquela cor. As 969 foram vistas em imagem.
- O contorno segue o desenho da bandeira. Em brasões muito detalhados, o limite entre duas figuras que se tocam foi traçado à mão.
- A fronteira precisa aparecer nos dois países. Se só um lado cita, o teste acusa.
- O inglês foi traduzido do português deste projeto. O teste confere se os dois idiomas têm os mesmos países, partes e curiosidades. Todo número do texto foi comparado entre os dois.
- As imagens dos 196 países foram comparadas com outra coleção, a [flag-icons](https://github.com/lipis/flag-icons), para achar bandeiras desatualizadas.

## Limites

- Nem toda frase tem uma página própria na lista. Alguns nomes, anos e detalhes vêm de conhecimento geral. Se for citar um dado em trabalho, confira antes na fonte da ficha.
- A população dos países é uma estimativa da CIA e pode diferir do número oficial.
- A constituição da Coreia do Norte diz só a proporção da bandeira nova, 1:1,65. A largura dos filetes não foi publicada: aqui eles têm um terço da faixa azul, como nas imagens oficiais que a NK News descreveu.
- Lendas aparecem como lendas, com "conta-se" ou "diz a lenda". Hipóteses aparecem com "pode vir de".

## Critérios

- **Lista de 196:** os 193 membros da ONU, mais Vaticano, Palestina e Taiwan.
- **Territórios e nações:** 58 lugares com bandeira própria e gente, ciência ou história suficiente para uma ficha. Entram dependências, regiões autônomas, as quatro nações do Reino Unido, Hong Kong e Macau. Kosovo e Saara Ocidental estão neste grupo porque o reconhecimento deles é disputado. Estar em um grupo ou no outro não é opinião do projeto: a ficha conta quem reconhece e quem não.
- **Bandeiras não oficiais:** em territórios da França, a oficial costuma ser a francesa. Quando existe uma local em uso, é ela que aparece, e a ficha avisa. São Martinho só tem a francesa: está no atlas, mas fica fora dos jogos, porque a pergunta teria duas respostas. A Irlanda do Norte não tem bandeira oficial desde 1973, e aparece a que se usa no esporte.
- **Mapa:** o Natural Earth desenha o controle de fato. O jogo segue o reconhecimento da ONU na Crimeia, na Somalilândia e no norte de Chipre.
- **Saara Ocidental no mapa:** aparece separado do Marrocos, porque a ONU o trata como território não autônomo. O Factbook o soma ao Marrocos.

## Licenças do que não foi feito aqui

Tudo o que o projeto usa de fora é gratuito e permite este uso. Nada exige pagamento, cadastro ou chave.

| Item                                                                       | De onde vem                                                                                                            | Licença                                  | O que ela pede                                     |
| -------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------- | ---------------------------------------- | -------------------------------------------------- |
| Imagens das bandeiras, estrelas do Brasil, contorno das partes e proporção | [svg-country-flags](https://github.com/hampusborgos/country-flags)                                                     | domínio público                          | nada                                               |
| Bandeiras de parte dos territórios                                         | [region-flags](https://github.com/google/region-flags), pela cópia no [Noto Emoji](https://github.com/googlefonts/noto-emoji) | domínio público                          | nada                                               |
| Figuras das bandeiras da Irlanda do Norte e de Santo Eustáquio             | [flag-icons](https://github.com/lipis/flag-icons)                                                                      | MIT                                      | levar o aviso de autoria, que está logo abaixo     |
| Contornos dos países                                                       | [Natural Earth](https://www.naturalearthdata.com/), pelo pacote [world-atlas](https://github.com/topojson/world-atlas) | dados em domínio público, pacote ISC     | nada; o crédito é cortesia                         |
| População, área e fronteiras                                               | [CIA World Factbook](https://github.com/factbook/factbook.json)                                                        | domínio público, obra do governo dos EUA | nada; o crédito é cortesia                         |
| Letra B612                                                                 | [polarsys/b612](https://github.com/polarsys/b612), pelo pacote [Fontsource](https://fontsource.org)                    | SIL Open Font License 1.1                | levar a licença junto e não vender a fonte sozinha |
| Letra Source Serif 4                                                       | [adobe-fonts/source-serif](https://github.com/adobe-fonts/source-serif), pelo pacote [Fontsource](https://fontsource.org) | SIL Open Font License 1.1             | levar a licença junto e não vender a fonte sozinha |

flag-icons: Copyright (c) 2013 Panayiotis Lipiridis, licença MIT, a mesma do arquivo [LICENSE](../LICENSE).

As letras ficam no projeto, por isso o texto da licença delas vai junto, em `public/licenca-letras.txt`.

As ferramentas de montar e testar (Vite, TypeScript, Vitest, Playwright, axe, Biome e Wrangler) são gratuitas e não entram no site publicado.

### Textos

- Os textos foram escritos para este projeto. Fatos, como datas, nomes e significados, não têm dono. A redação tem, por isso nenhuma frase é copiada das fontes.
- A versão em inglês foi traduzida dos textos deste projeto.
- A Wikipedia (CC BY-SA) serviu só para conferir fatos.
- As cinco perguntas da seção "Como desenhar uma boa" tratam das ideias do guia [Good Flag, Bad Flag](https://nava.org/good-flag-bad-flag), da NAVA, com texto e exemplos próprios.

### Desenhos e código

A licença MIT, no arquivo [LICENSE](../LICENSE), vale para o código e para os textos. Ícones, marca, ilustrações, a moldura do mapa, o bule, as andorinhas, as bandeiras em `desenhos/` (fora as duas figuras citadas na tabela) e o código foram feitos para este projeto. O quiz do JetPunk foi só referência de ideia: nenhum texto, imagem ou código veio de lá.

### O que saiu na versão 6

As fronteiras e as posições vinham do [world-countries](https://github.com/mledoze/countries), sob a licença ODbL. Ela é gratuita, mas exige que bases derivadas usem a mesma licença. Para simplificar, os dados foram refeitos a partir de fontes em domínio público.

Este arquivo registra o que foi verificado nas páginas e nos pacotes. Não é parecer jurídico.
