// Roda antes do primeiro desenho: acerta o tema, o idioma e a rota da página pré-desenhada, para nada piscar trocado.
// Sem escolha salva, vale a preferência do aparelho.
{
  const ler = (chave) => {
    try {
      return JSON.parse(localStorage.getItem(chave));
    } catch {
      return null; // navegador sem armazenamento, ou dado estragado
    }
  };
  const raiz = document.documentElement;
  const tema = ler("atlas-tema");
  if (tema === "claro" || tema === "escuro") raiz.dataset.tema = tema;
  const salvo = ler("atlas-idioma");
  const portugues = salvo === "pt" || (salvo !== "en" && navigator.language.toLowerCase().startsWith("pt"));
  raiz.dataset.idioma = portugues ? "pt" : "en";
  raiz.lang = portugues ? "pt-BR" : "en";
  if (location.hash.length > 2 && location.hash !== "#/inicio") raiz.dataset.rota = "outra";

  // Se um arquivo do programa não chegar, a página pré-desenhada avisa, em vez de esperar para sempre.
  addEventListener(
    "error",
    ({ target }) => {
      const aviso = document.getElementById("abertura-aviso"); // some quando a página de verdade entra
      if (aviso && (target === window || target.matches("script, link"))) aviso.textContent = aviso.dataset[raiz.dataset.idioma];
    },
    true,
  );
}
