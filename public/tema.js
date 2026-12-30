// Roda antes do primeiro desenho, para a página não piscar na cor errada.
// Sem escolha salva, vale a preferência do aparelho (claro ou escuro).
try {
  const tema = JSON.parse(localStorage.getItem("atlas-tema"));
  if (tema === "claro" || tema === "escuro") document.documentElement.dataset.tema = tema;
} catch {
  // navegador sem armazenamento: segue a preferência do aparelho
}
