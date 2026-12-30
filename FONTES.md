# Fontes

Cada ficha do jogo mostra as páginas usadas naquele país. A lista completa fica em `dados/fontes.js`.

## Método

- **História, símbolos, origem dos nomes, capitais, população, área e fronteiras:** World Factbook da CIA, pela cópia em [factbook/factbook.json](https://github.com/factbook/factbook.json).
- **Datas de adoção:** comparadas com a [lista da Wikipedia](https://en.wikipedia.org/wiki/List_of_sovereign_states_by_date_of_current_flag_adoption) nos países da Europa e em boa parte dos demais.
- **Céu da bandeira do Brasil:** Lei 5.700/1971, atualizada pela Lei 8.421/1992.
- **Autores, lendas e curiosidades:** pontos escolhidos foram conferidos em sites de governos e parlamentos, Wikipedia, Flag Institute e Flags of the World.

## Conferência automática

- Cada parte da bandeira foi testada: se o texto fala em "faixa verde", o ponto de partida precisa cair sobre verde, e a área acesa precisa ter só aquela cor. As 736 foram vistas em imagem.
- O contorno segue o desenho da bandeira. Em brasões muito detalhados, o limite entre duas figuras que se tocam foi traçado à mão.
- A fronteira precisa aparecer nos dois países. Se só um lado cita, o teste acusa.

## Limites

- Nem toda frase tem uma página própria na lista. Alguns nomes, anos e detalhes vêm de conhecimento geral. Se for citar um dado em trabalho, confira antes na fonte da ficha.
- A população é uma estimativa da CIA e pode diferir do número oficial de cada país.
- Lendas aparecem como lendas, com "conta-se" ou "diz a lenda". Hipóteses aparecem com "pode vir de".

## Critérios

- **Lista de 196:** os 193 membros da ONU, mais Vaticano, Palestina e Taiwan. Kosovo não está incluído.
- **Mapa:** o Natural Earth desenha o controle de fato. O jogo segue o reconhecimento da ONU na Crimeia, na Somalilândia e no norte de Chipre.
- **Saara Ocidental:** aparece separado do Marrocos, porque a ONU o trata como território não autônomo. O Factbook o soma ao Marrocos.
