/** Área de um contorno em SVG feito só de retas (fórmula do cadarço). A bandeira inteira tem 1 milhão. */
export function area(d: string): number {
  let soma = 0;
  for (const volta of d.split("M").slice(1)) {
    const n = (volta.match(/[\d.]+/g) ?? []).map(Number);
    for (let i = 0; i < n.length; i += 2) {
      const j = (i + 2) % n.length;
      soma += (n[i] ?? 0) * (n[j + 1] ?? 0) - (n[j] ?? 0) * (n[i + 1] ?? 0);
    }
  }
  return Math.abs(soma) / 2;
}
