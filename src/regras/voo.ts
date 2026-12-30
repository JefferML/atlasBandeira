// Conta do caminho de um voo: curva de Bézier com qualquer número de pontos de controle.
type Ponto = readonly [number, number];

function naCurva(pontos: readonly Ponto[], s: number): Ponto {
  if (pontos.length === 1) return pontos[0] as Ponto;
  const menos = pontos.slice(1).map((b, i): Ponto => {
    const a = pontos[i] as Ponto;
    return [a[0] + (b[0] - a[0]) * s, a[1] + (b[1] - a[1]) * s];
  });
  return naCurva(menos, s);
}

/** Onde está e para onde aponta quem já andou a fração "s" do caminho. Antes de 0 e depois de 1, segue reto. */
export function ponto(pontos: readonly Ponto[], s: number): { x: number; y: number; rumo: number } {
  const preso = Math.min(Math.max(s, 0), 1);
  const passo = 0.004;
  const [ax, ay] = naCurva(pontos, Math.max(preso - passo, 0));
  const [bx, by] = naCurva(pontos, Math.min(preso + passo, 1));
  const [x, y] = naCurva(pontos, preso);
  const sobra = (s - preso) / (preso > 0 && preso < 1 ? 2 * passo : passo);
  return { x: x + (bx - ax) * sobra, y: y + (by - ay) * sobra, rumo: Math.atan2(by - ay, bx - ax) };
}
