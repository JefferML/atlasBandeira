// Guia de vexilologia (estudo das bandeiras) e perguntas do modo Vexilologia.
// "desenho" e o nome de uma ilustracao em js/desenhos.js; "exemplos" sao codigos de paises.
window.GUIA = {
  partes: [
    { nome: "Tralha", desenho: "tralha", texto: "O lado preso ao mastro. Nos desenhos, fica à esquerda. É o ponto de referência para descrever todo o resto." },
    { nome: "Batente", desenho: "batente", texto: "O lado livre, que bate ao vento. É a parte que se desgasta primeiro." },
    { nome: "Campo", desenho: "campo", texto: "O fundo da bandeira, sobre o qual vão as figuras." },
    { nome: "Cantão", desenho: "cantao", texto: "O quadrante superior junto à tralha. É o lugar de honra: ali ficam as estrelas dos Estados Unidos e a Union Jack da Austrália." },
    { nome: "Carga", desenho: "carga", texto: "Qualquer figura sobre o campo: estrela, disco, águia, folha." },
    { nome: "Filete", desenho: "filete", texto: "Uma linha fina que separa duas cores para dar contraste, como a branca em volta da faixa preta de Trinidad e Tobago." }
  ],
  desenhos: [
    { nome: "Bicolor", desenho: "bicolor", exemplos: ["pl", "mc", "ua"], texto: "Duas faixas de cores diferentes." },
    { nome: "Tricolor", desenho: "tricolor", exemplos: ["fr", "nl", "ie"], texto: "Três faixas de cores diferentes. A francesa virou modelo de ruptura com monarquias." },
    { nome: "Cruz nórdica", desenho: "nordica", exemplos: ["dk", "se", "is"], texto: "Cruz com o braço vertical deslocado para a tralha." },
    { nome: "Aspa", desenho: "aspa", exemplos: ["jm", "bi"], texto: "Cruz diagonal, em X. A de Santo André, da Escócia, faz parte da Union Jack." },
    { nome: "Pala canadense", desenho: "pala", exemplos: ["ca", "vc"], texto: "Faixa vertical central com o dobro da largura das laterais." },
    { nome: "Triângulo na tralha", desenho: "triangulo", exemplos: ["cu", "bs", "cz"], texto: "Um triângulo que sai do lado do mastro e aponta para o batente." },
    { nome: "Banda diagonal", desenho: "banda", exemplos: ["tt", "kn", "cg"], texto: "Uma faixa que cruza a bandeira de canto a canto." },
    { nome: "Esquartelada", desenho: "esquartelada", exemplos: ["pa", "do"], texto: "O campo é dividido em quatro partes." },
    { nome: "Disco", desenho: "disco", exemplos: ["jp", "bd", "pw"], texto: "Um círculo cheio como figura principal. No Japão e em Bangladesh é o Sol; em Palau, a Lua." },
    { nome: "Borda serrilhada", desenho: "serrilhada", exemplos: ["qa", "bh"], texto: "A divisão entre as cores tem dentes. O Catar tem nove pontas brancas e o Bahrein, cinco." }
  ],
  principios: [
    { nome: "Seja simples", exemplos: ["jp"], texto: "Uma criança deveria conseguir desenhar a bandeira de memória." },
    { nome: "Use símbolos com sentido", exemplos: ["bb"], texto: "Cores e formas devem se ligar ao que representam. O tridente quebrado de Barbados conta a independência sem uma palavra." },
    { nome: "Fique em duas ou três cores", exemplos: ["ca"], texto: "Poucas cores, com bom contraste entre si." },
    { nome: "Evite letras e brasões", exemplos: ["ch"], texto: "Texto e detalhes pequenos somem à distância." },
    { nome: "Seja única, ou mostre parentesco", exemplos: ["no"], texto: "Copie um desenho só para indicar uma ligação real, como fazem os países nórdicos." }
  ]
};
window.PERGUNTAS = [
  // [pergunta, resposta certa, 3 erradas, explicação]
  ["Como se chama o lado da bandeira preso ao mastro?", "Tralha", ["Batente", "Cantão", "Campo"], "A tralha é a referência para descrever a bandeira."],
  ["Como se chama o lado livre, que bate ao vento?", "Batente", ["Tralha", "Pala", "Cantão"], "É o lado que se desgasta primeiro."],
  ["O quadrante superior junto ao mastro é o:", "Cantão", ["Batente", "Campo", "Disco"], "É o lugar de honra da bandeira."],
  ["O fundo sobre o qual vão as figuras é o:", "Campo", ["Cantão", "Carga", "Batente"], "As figuras sobre o campo são chamadas de cargas."],
  ["Uma estrela ou águia sobre o fundo é chamada de:", "Carga", ["Campo", "Tralha", "Filete"], "Carga é qualquer figura sobre o campo."],
  ["A linha fina que separa duas cores é o:", "Filete", ["Batente", "Cantão", "Disco"], "Ela dá contraste, como na bandeira de Trinidad e Tobago."],
  ["Uma cruz diagonal, em X, é uma:", "Aspa", ["Cruz nórdica", "Pala", "Tralha"], "A bandeira da Jamaica é um exemplo."],
  ["Qual destes países usa bandeira quadrada?", "Suíça", ["Nepal", "Catar", "Japão"], "Entre os países, só Suíça e Vaticano."],
  ["Qual bandeira nacional não é retangular nem quadrada?", "Nepal", ["Suíça", "Vaticano", "Butão"], "São duas flâmulas sobrepostas."],
  ["Qual país é o modelo das cores pan-africanas verde, amarelo e vermelho?", "Etiópia", ["Gana", "Senegal", "Quênia"], "A Etiópia resistiu à colonização e suas cores viraram referência."],
  ["Depois da Etiópia, qual foi o primeiro país africano com verde, amarelo e vermelho?", "Gana", ["Mali", "Guiné", "Camarões"], "Gana adotou a bandeira em 1957, na independência."],
  ["As cores pan-eslavas têm como referência a bandeira de qual país?", "Rússia", ["Polônia", "Sérvia", "Tchéquia"], "Foram definidas no congresso de Praga, em 1848."],
  ["A Revolta Árabe de 1916 lutou contra qual império?", "Otomano", ["Britânico", "Francês", "Russo"], "A bandeira da revolta difundiu as cores pan-árabes."],
  ["Quem criou o tricolor que deu origem às bandeiras da Grã-Colômbia?", "Francisco de Miranda", ["Simón Bolívar", "San Martín", "Manuel Belgrano"], "Miranda foi um precursor da independência."],
  ["Qual cruz nórdica é o modelo das demais?", "Dinamarquesa", ["Sueca", "Norueguesa", "Islandesa"], "A Dannebrog é a referência."],
  ["O que o Sol de Maio relembra?", "A Revolução de Maio de 1810", ["A queda da Bastilha", "A batalha de Ayacucho", "O Congresso de Praga"], "Está nas bandeiras da Argentina e do Uruguai."],
  ["Segundo o guia da NAVA, o que se deve evitar numa bandeira?", "Letras e brasões", ["Contraste forte", "Poucas cores", "Formas simples"], "Detalhes pequenos somem à distância."],
  ["Qual destas bandeiras traz um fuzil?", "Moçambique", ["Angola", "Zimbábue", "Quênia"], "O fuzil aparece com uma enxada e um livro. A Guatemala também tem fuzis, no brasão."],
  ["Qual bandeira nacional foi só um campo verde até 2011?", "Líbia", ["Arábia Saudita", "Mauritânia", "Argélia"], "Era a bandeira do período de Gaddafi."],
  ["Qual é a única bandeira nacional sem vermelho, branco ou azul?", "Jamaica", ["Gana", "Mauritânia", "Brasil"], "Ela usa verde, preto e amarelo."],
  ["O que significa o tridente sem cabo de Barbados?", "O fim do domínio colonial", ["A pesca", "A marinha britânica", "Três ilhas"], "O tridente vinha do emblema da colônia."],
  ["As cinco estrelas de Honduras representam:", "Os países da antiga federação centro-americana", ["Os cinco oceanos", "As cinco maiores cidades", "As cinco batalhas da independência"], "Costa Rica, El Salvador, Guatemala, Honduras e Nicarágua."],
  ["Qual país criou sua bandeira tirando a faixa branca da francesa?", "Haiti", ["Chade", "Senegal", "Luxemburgo"], "Segundo a tradição, em 18 de maio de 1803."],
  ["Quais países, entre estes, têm bandeira com frente e verso diferentes?", "Paraguai e Moldávia", ["Peru e Bolívia", "Itália e México", "Gana e Guiné"], "A Arábia Saudita é o terceiro caso."],
  ["Os triângulos da bandeira de Santa Lúcia representam:", "Dois picos vulcânicos", ["Duas pirâmides", "Velas de navios", "A Trindade"], "São os Pitons, que saem do mar."]
];
