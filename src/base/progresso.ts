// Tudo o que fica salvo neste navegador: recordes, países acertados e a agenda de revisão.
import { aoAcertar, aoErrar, type Cartao, diaLocal, venceu } from "../regras/revisao";
import { ler, salvar } from "./armazem";

export interface Recorde {
  pontos: number;
  acertos: number;
}

// O que está salvo pode ter sido mexido ou estragado: um item torto é ignorado, em vez de impedir o site de abrir.
const salvos = ler<unknown>("atlas-acertados", []);
const acertados = new Set(Array.isArray(salvos) ? salvos.filter((c) => typeof c === "string") : []);
const agenda = Object.fromEntries(
  Object.entries(ler<Record<string, Cartao | null>>("atlas-revisao", {})).filter(
    (par): par is [string, Cartao] => Number.isFinite(par[1]?.vence) && Number.isFinite(par[1]?.etapa),
  ),
);
const hoje = () => diaLocal(new Date());

export const Progresso = {
  recorde: (modo: string): Recorde => ler(`atlas-recorde-${modo}`, { pontos: 0, acertos: 0 }),
  salvarRecorde(modo: string, pontos: number, acertos: number) {
    if (pontos > this.recorde(modo).pontos) salvar(`atlas-recorde-${modo}`, { pontos, acertos });
  },
  registrar(codigo: string, acertou: boolean) {
    if (acertou) acertados.add(codigo);
    const cartao = agenda[codigo];
    if (!acertou) agenda[codigo] = aoErrar(hoje());
    // Só conta como revisão se já era dia de rever. Acertar de novo no mesmo dia não adianta a data.
    else if (cartao && venceu(cartao, hoje())) {
      const novo = aoAcertar(cartao, hoje());
      if (novo) agenda[codigo] = novo;
      else delete agenda[codigo];
    }
    salvar("atlas-acertados", [...acertados]);
    salvar("atlas-revisao", agenda);
  },
  acertados: (): string[] => [...acertados],
  /** Bandeiras que vencem hoje ou já venceram */
  pendentes: (): string[] => Object.keys(agenda).filter((c) => venceu(agenda[c] as Cartao, hoje())),
  /** Em quantos dias cada bandeira volta, da mais próxima para a mais distante */
  proximas: (): { codigo: string; dias: number }[] =>
    Object.entries(agenda)
      .map(([codigo, { vence }]) => ({ codigo, dias: vence - hoje() }))
      .filter(({ dias }) => dias > 0)
      .sort((a, b) => a.dias - b.dias),
  diasAte: (codigo: string): number | null => (agenda[codigo] ? agenda[codigo].vence - hoje() : null),
};
