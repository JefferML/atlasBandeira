// Usado no site e no servidor do ranking: a conta é uma só.
export const PONTOS_POR_DIFICULDADE = 10;

export const pontosDaBandeira = (dificuldade: number, peso = 1): number =>
  Math.round(dificuldade * PONTOS_POR_DIFICULDADE * peso);
