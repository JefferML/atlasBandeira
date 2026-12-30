// Revisão espaçada: cada acerto empurra a próxima revisão para mais longe, e um erro volta ao começo.
// Rever um pouco antes de esquecer fixa mais do que repetir tudo no mesmo dia.
export const INTERVALOS = [1, 3, 7, 16, 35] as const; // em dias

export interface Cartao {
  /** Quantas revisões seguidas já foram acertadas */
  etapa: number;
  /** Dia em que a bandeira volta (contado desde 1970) */
  vence: number;
}

export const aoErrar = (hoje: number): Cartao => ({ etapa: 0, vence: hoje });

/** Devolve o cartão com a nova data, ou null quando a bandeira já foi aprendida. */
export function aoAcertar({ etapa }: Cartao, hoje: number): Cartao | null {
  const intervalo = INTERVALOS[etapa];
  return intervalo === undefined ? null : { etapa: etapa + 1, vence: hoje + intervalo };
}

export const venceu = ({ vence }: Cartao, hoje: number): boolean => vence <= hoje;

/** Dia local da pessoa, contado desde 1970. */
export const diaLocal = (agora: Date): number =>
  Math.floor(Date.UTC(agora.getFullYear(), agora.getMonth(), agora.getDate()) / 864e5);
