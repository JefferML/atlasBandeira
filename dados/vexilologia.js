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
    { nome: "Dá para desenhar de cabeça?", exemplos: ["jp"], texto: "Se você olha dez segundos e consegue rabiscar, o desenho funciona. O Japão passa no teste com um círculo." },
    { nome: "Cada parte conta algo?", exemplos: ["bb"], texto: "O tridente quebrado de Barbados resume a independência sem uma palavra." },
    { nome: "Quantas cores tem?", exemplos: ["ca"], texto: "Com duas ou três, bem contrastadas, a bandeira é reconhecida de longe e fica mais barata de fazer." },
    { nome: "Precisa ler para entender?", exemplos: ["ch"], texto: "Frases e brasões viram borrão no vento. A Suíça usa só uma cruz." },
    { nome: "Ela se confunde com outra?", exemplos: ["no"], texto: "Parecer com a vizinha é bom quando existe parentesco, como nas cruzes nórdicas. Sem isso, atrapalha: pergunte ao Chade e à Romênia." }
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
  ["O que costuma atrapalhar o reconhecimento de uma bandeira?", "Letras e brasões", ["Contraste forte", "Poucas cores", "Formas simples"], "Detalhes pequenos somem à distância."],
  ["Qual destas bandeiras traz um fuzil?", "Moçambique", ["Angola", "Zimbábue", "Quênia"], "O fuzil aparece com uma enxada e um livro. A Guatemala também tem fuzis, no brasão."],
  ["Qual bandeira nacional foi só um campo verde até 2011?", "Líbia", ["Arábia Saudita", "Mauritânia", "Argélia"], "Era a bandeira do período de Gaddafi."],
  ["Qual é a única bandeira nacional sem vermelho, branco ou azul?", "Jamaica", ["Gana", "Mauritânia", "Brasil"], "Ela usa verde, preto e amarelo."],
  ["O que significa o tridente sem cabo de Barbados?", "O fim do domínio colonial", ["A pesca", "A marinha britânica", "Três ilhas"], "O tridente vinha do emblema da colônia."],
  ["As cinco estrelas de Honduras representam:", "Os países da antiga federação centro-americana", ["Os cinco oceanos", "As cinco maiores cidades", "As cinco batalhas da independência"], "Costa Rica, El Salvador, Guatemala, Honduras e Nicarágua."],
  ["Qual país criou sua bandeira tirando a faixa branca da francesa?", "Haiti", ["Chade", "Senegal", "Luxemburgo"], "Segundo a tradição, em 18 de maio de 1803."],
  ["Que país tem um emblema diferente em cada lado da bandeira?", "Paraguai", ["Bolívia", "Itália", "Gana"], "Um lado traz o brasão com a estrela, e o outro, o selo do Tesouro, com um leão."],
  ["Os triângulos da bandeira de Santa Lúcia representam:", "Dois picos vulcânicos", ["Duas pirâmides", "Velas de navios", "A Trindade"], "São os Pitons, que saem do mar."],
  ["Que instante do céu aparece na bandeira do Brasil?", "A manhã de 15 de novembro de 1889, no Rio", ["A noite de 7 de setembro de 1822, em São Paulo", "A noite de 19 de novembro de 1889, no Rio", "A noite da fundação de Brasília"], "Às 8h30, com as estrelas escondidas pela luz do dia."],
  ["Qual estado é a única estrela acima da faixa na bandeira do Brasil?", "Pará", ["Amazonas", "Roraima", "Distrito Federal"], "É Spica, da constelação de Virgem."],
  ["Por que o céu da bandeira do Brasil parece espelhado?", "É visto de fora da esfera celeste", ["Foi um erro de impressão", "Mostra o céu do hemisfério norte", "Reflete o céu no mar"], "A lei manda desenhar como se o observador estivesse além das estrelas."],
  ["Que constelação fica no centro do globo do Brasil?", "Cruzeiro do Sul", ["Escorpião", "Cão Maior", "Virgem"], "Ela cruzava o meridiano do Rio naquele instante."],
  ["O Sol da bandeira argentina copia o desenho de:", "Uma moeda de 1813", ["Um templo inca", "Um selo espanhol", "Um relógio de Buenos Aires"], "A primeira moeda do país trazia o sol com 32 raios."],
  ["Quem viu a bandeira da África do Sul por fax antes de aprová-la?", "Nelson Mandela", ["Desmond Tutu", "Frederik de Klerk", "Steve Biko"], "Foi em 15 de março de 1994."],
  ["Qual bandeira nacional não é um retângulo?", "Nepal", ["Butão", "Suíça", "Vaticano"], "São duas flâmulas unidas. Suíça e Vaticano são quadradas."],
  ["O que significam os quatro sinais pretos da bandeira da Coreia do Sul?", "Céu, terra, água e fogo", ["Norte, sul, leste e oeste", "As quatro estações", "Quatro reis antigos"], "São trigramas do I Ching, o Livro das Mutações."],
  ["Que país mostra um fuzil moderno na bandeira?", "Moçambique", ["Angola", "Quênia", "Zimbábue"], "Ele cruza com uma enxada, sobre um livro aberto."],
  ["Na bandeira de Palau, o disco amarelo é:", "A lua cheia", ["O sol", "Uma moeda", "Uma ilha vista de cima"], "É na lua cheia que se pesca e se festeja."],
  ["Quem desenhou a bandeira da Papua-Nova Guiné?", "Uma estudante de 15 anos", ["Um almirante britânico", "Um artista australiano", "Uma comissão do parlamento"], "Susan Karike a fez numa folha de caderno, em 1971."],
  ["O que acontece com a bandeira das Filipinas em tempo de guerra?", "É hasteada de cabeça para baixo", ["Ganha uma faixa preta", "Perde o sol", "Fica a meio mastro"], "O vermelho, da coragem, vai para cima."],
  ["Quantas pontas tem a serra branca do Bahrein?", "Cinco", ["Sete", "Oito", "Nove"], "Nove é o Catar. As cinco são os pilares do islã."],
  ["Que construção aparece na bandeira do Camboja?", "Angkor Wat", ["Borobudur", "A Grande Mesquita", "O Palácio Real"], "É um templo do século XII."],
  ["Por que o disco de Bangladesh não fica bem no meio?", "Para parecer central ao vento", ["Por erro de fábrica", "Para lembrar o mapa", "Para deixar espaço ao brasão"], "O pano dobra e encurta do lado solto."],
  ["O Y amarelo da bandeira de Vanuatu é:", "O formato do arquipélago", ["A inicial do país", "Um estilingue", "Dois rios"], "As ilhas formam essa letra no mapa."],
  ["Que bandeira foi toda de uma cor só até 2011?", "Líbia", ["Marrocos", "Iêmen", "Argélia"], "Era verde, imposta por Kadafi em 1977."],
  ["O dragão da bandeira do Butão representa:", "O trovão", ["O fogo", "O imperador da China", "Um rio"], "É o Druk, dragão do trovão. O país se chama Druk Yul."],
  ["Qual destas bandeiras tem o leão do último rei de Kandy?", "Sri Lanka", ["Camboja", "Tailândia", "Mianmar"], "O estandarte ficou em Londres depois de 1815."],
  ["O que as 12 pontas da estrela de Nauru representam?", "As tribos originais", ["Os meses", "As ilhas", "Os apóstolos"], "A linha amarela é o equador."]
];
