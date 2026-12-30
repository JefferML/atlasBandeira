// Distância e direção entre dois pontos do mapa (1440 de largura, 720 de altura: 4 unidades por grau).
export interface Ponto {
  x: number;
  y: number;
}
export const DIRECOES = ["n", "ne", "l", "se", "s", "so", "o", "no"] as const;
export type Direcao = (typeof DIRECOES)[number];

const rad = (graus: number) => (graus * Math.PI) / 180;

/** Quilômetros pela superfície da Terra (fórmula de haversine). */
export function quilometros(a: Ponto, b: Ponto): number {
  const [lat1, lat2] = [rad(90 - a.y / 4), rad(90 - b.y / 4)];
  const dLon = rad((b.x - a.x) / 4);
  const h = Math.sin((lat2 - lat1) / 2) ** 2 + Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLon / 2) ** 2;
  return 2 * 6371 * Math.asin(Math.min(1, Math.sqrt(h)));
}

/** Para que lado do mapa ir, saindo de a para chegar em b, pelo caminho mais curto na horizontal. */
export function direcao(a: Ponto, b: Ponto): Direcao {
  const dx = b.x - a.x - Math.round((b.x - a.x) / 1440) * 1440;
  const angulo = Math.atan2(dx, a.y - b.y); // 0 é o norte, no sentido do relógio
  return DIRECOES[(Math.round(angulo / (Math.PI / 4)) + 8) % 8] as Direcao;
}
