// Um resumo de todas as imagens de bandeira: muda quando qualquer uma muda. Fica gravado em src/dados/rivais.json,
// e um teste confere se ainda bate, para ninguém trocar uma bandeira e esquecer de medir de novo.
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";

export function assinatura(codigos: readonly string[]): string {
  const resumo = createHash("sha256");
  for (const c of [...codigos].sort()) resumo.update(c).update(readFileSync(`public/bandeiras/${c}.webp`));
  return resumo.digest("hex").slice(0, 16);
}
