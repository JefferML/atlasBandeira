// O que fica salvo no navegador. Ele pode bloquear o localStorage: sem ele o jogo segue, só não guarda.
export function ler<T>(chave: string, padrao: T): T {
  try {
    const texto = localStorage.getItem(chave);
    return texto === null ? padrao : ((JSON.parse(texto) as T) ?? padrao);
  } catch {
    return padrao;
  }
}

/** Apaga tudo o que o atlas guardou aqui. */
export function apagarTudo(): void {
  try {
    for (const chave of Object.keys(localStorage)) if (chave.startsWith("atlas-")) localStorage.removeItem(chave);
  } catch {
    /* sem armazenamento */
  }
}

export function salvar(chave: string, valor: unknown): void {
  try {
    if (valor === null) localStorage.removeItem(chave);
    else localStorage.setItem(chave, JSON.stringify(valor));
  } catch {
    /* sem armazenamento */
  }
}
