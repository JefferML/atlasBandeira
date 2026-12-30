// O bule (veja servidor/bule.ts). Recusa café e serve chá.
{
  const idioma = document.documentElement.dataset.idioma === "en" ? "en" : "pt";
  for (const no of document.querySelectorAll("[data-pt]")) no.textContent = no.dataset[idioma];

  const FALAS = {
    pt: {
      recusas: [
        "Não passo café. Não é teimosia, é porcelana.",
        "Café? De novo? Olhe bem para mim: tenho bico, tampa e dignidade.",
        "O número é 418. Pode procurar.",
        "Se eu fizer café, perco o emprego de bule.",
        "Você já pediu cinco vezes. Está bem: não.",
        "Vou fingir que não ouvi e assobiar.",
      ],
      cutucadas: ["Ei! Está quente.", "Cócega na alça não vale.", "Quer chá ou quer conversar?"],
      servindo: "Agora sim. Cuidado, está quente.",
      servido: "Chá servido: 200, tudo certo. Mais uma xícara?",
    },
    en: {
      recusas: [
        "I do not brew coffee. It is not stubbornness, it is porcelain.",
        "Coffee? Again? Look at me: I have a spout, a lid and my dignity.",
        "The number is 418. Look it up.",
        "If I made coffee, I would lose my job as a teapot.",
        "That is five times now. All right: no.",
        "I will pretend I did not hear that, and whistle.",
      ],
      cutucadas: ["Hey! I am hot.", "No tickling the handle.", "Tea, or just a chat?"],
      servindo: "Now we are talking. Careful, it is hot.",
      servido: "Tea is served: 200, all good. Another cup?",
    },
  }[idioma];

  const bule = document.getElementById("bule");
  const fala = document.getElementById("fala");
  const mexer = (classe) => {
    bule.classList.remove("nega", "serve", "pula");
    void bule.offsetWidth; // reinicia a animação
    bule.classList.add(classe);
  };
  let pedidos = 0;
  let toques = 0;
  let depois = 0;
  const recusar = () => {
    clearTimeout(depois);
    document.title = "418 | Atlas de Bandeiras";
    fala.textContent = FALAS.recusas[pedidos++ % FALAS.recusas.length];
    mexer("nega");
  };
  const servir = () => {
    clearTimeout(depois);
    fala.textContent = FALAS.servindo;
    mexer("serve");
    depois = setTimeout(() => {
      fala.textContent = FALAS.servido;
    }, 3200);
  };
  document.getElementById("cafe").onclick = recusar;
  document.getElementById("cha").onclick = servir;
  bule.onclick = () => {
    clearTimeout(depois);
    fala.textContent = FALAS.cutucadas[toques++ % FALAS.cutucadas.length];
    mexer("pula");
  };
  if (/^\/(cha|tea)$/.test(location.pathname)) servir();
  else recusar();
}
