// Sorteios. "acaso" devolve um número de 0 a 1 e pode ser trocado: assim os testes repetem o mesmo sorteio.
export type Acaso = () => number;

export function sortear<T>(lista: readonly T[], acaso: Acaso = Math.random): T {
  if (!lista.length) throw new Error("Nada para sortear");
  return lista[Math.floor(acaso() * lista.length)] as T;
}

export function embaralhar<T>(lista: readonly T[], acaso: Acaso = Math.random): T[] {
  const copia = [...lista];
  for (let i = copia.length - 1; i > 0; i--) {
    const j = Math.floor(acaso() * (i + 1));
    [copia[i], copia[j]] = [copia[j] as T, copia[i] as T];
  }
  return copia;
}

// Sorteio com semente (mulberry32): a mesma semente dá sempre a mesma sequência.
export function comSemente(semente: number): Acaso {
  let a = semente >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
