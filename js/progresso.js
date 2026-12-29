// Tudo o que fica salvo no navegador: recordes, países acertados e erros a revisar.
const Progresso = (() => {
  const ACERTOS_PARA_QUITAR = 2;

  // O navegador pode bloquear o localStorage: sem ele o jogo segue, só não guarda.
  function ler(chave, padrao) {
    try { return JSON.parse(localStorage.getItem(chave)) ?? padrao; } catch { return padrao; }
  }
  function salvar(chave, valor) {
    try { localStorage.setItem(chave, JSON.stringify(valor)); } catch { /* sem armazenamento */ }
  }
  const chaveRecorde = (modo) => (modo === "opcoes" ? "atlas-recorde" : `atlas-recorde-${modo}`);

  const acertados = new Set(ler("atlas-acertados", []));
  const revisar = ler("atlas-revisar", {}); // código -> acertos que ainda faltam

  return {
    recorde: (modo) => ler(chaveRecorde(modo), { pontos: 0, acertos: 0 }),
    salvarRecorde(modo, pontos, acertos) {
      if (pontos > this.recorde(modo).pontos) salvar(chaveRecorde(modo), { pontos, acertos });
    },
    registrar(codigo, acertou) {
      if (acertou) {
        acertados.add(codigo);
        if (revisar[codigo] && --revisar[codigo] === 0) delete revisar[codigo];
      } else {
        revisar[codigo] = ACERTOS_PARA_QUITAR;
      }
      salvar("atlas-acertados", [...acertados]);
      salvar("atlas-revisar", revisar);
    },
    acertados: () => [...acertados],
    pendentes: () => Object.keys(revisar)
  };
})();
