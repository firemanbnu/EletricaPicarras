// Pontos elétricos lançados sobre a planta (tomadas, luminárias, interruptores, chuveiro, ar).
import type { Comodo } from "./geometria";

export type TipoPonto = "tomada" | "luminaria" | "interruptor" | "chuveiro" | "ar_condicionado";

export type Ponto = {
  id: string;
  tipo: TipoPonto;
  /** Célula da grade onde o ponto está. */
  x: number;
  y: number;
  /** Cômodo que contém o ponto, ou null se estiver fora de qualquer cômodo. */
  comodoId: string | null;
  /** Potência em VA. Para interruptor é 0. */
  potenciaVA: number;
  origem: "manual" | "automatico";
};

export const TIPOS_PONTO: { value: TipoPonto; label: string; potenciaPadraoVA: number }[] = [
  { value: "tomada", label: "Tomada", potenciaPadraoVA: 100 },
  { value: "luminaria", label: "Luminária", potenciaPadraoVA: 100 },
  { value: "interruptor", label: "Interruptor", potenciaPadraoVA: 0 },
  { value: "chuveiro", label: "Chuveiro", potenciaPadraoVA: 5500 },
  { value: "ar_condicionado", label: "Ar-condicionado", potenciaPadraoVA: 1500 },
];

export function rotuloTipo(tipo: TipoPonto): string {
  return TIPOS_PONTO.find((t) => t.value === tipo)?.label ?? tipo;
}

/** Cômodo que contém a célula (x, y), ou null. */
export function comodoDaCelula(x: number, y: number, comodos: Comodo[]): Comodo | null {
  return (
    comodos.find((c) => x >= c.x && x < c.x + c.w && y >= c.y && y < c.y + c.h) ?? null
  );
}

/**
 * Gera os pontos mínimos por cômodo (automático):
 * uma luminária no centro e as tomadas mínimas (9.5.2.2.1) espalhadas na borda superior.
 */
export function gerarPontosAutomaticos(
  comodos: Comodo[],
  tomadasMinimasDo: (c: Comodo) => number,
  novoId: () => string,
): Ponto[] {
  const pontos: Ponto[] = [];
  for (const c of comodos) {
    pontos.push({
      id: novoId(),
      tipo: "luminaria",
      x: c.x + Math.floor(c.w / 2),
      y: c.y + Math.floor(c.h / 2),
      comodoId: c.id,
      potenciaVA: 100,
      origem: "automatico",
    });
    const n = tomadasMinimasDo(c);
    for (let i = 0; i < n; i++) {
      pontos.push({
        id: novoId(),
        tipo: "tomada",
        x: c.x + Math.min(c.w - 1, Math.max(0, Math.round(((i + 1) * c.w) / (n + 1)) - 1)),
        y: c.y,
        comodoId: c.id,
        potenciaVA: 100,
        origem: "automatico",
      });
    }
  }
  return pontos;
}
