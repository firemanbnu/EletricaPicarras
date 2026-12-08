// Geometria do croqui: cômodos em grade. Funções puras.
import {
  cargaMinimaIluminacaoVA,
  cargaMinimaTomadasVA,
  tomadasMinimas,
  type TipoComodo,
} from "@/lib/nbr5410/dimensionamento";

export type Comodo = {
  id: string;
  nome: string;
  tipo: TipoComodo;
  /** Posição e tamanho em células da grade (inteiros). */
  x: number;
  y: number;
  w: number;
  h: number;
};

/** Metros por célula da grade. Padrão 0,5 m. */
export const METROS_POR_CELULA = 0.5;

export function areaM2(c: Comodo, metrosPorCelula = METROS_POR_CELULA): number {
  return c.w * c.h * metrosPorCelula * metrosPorCelula;
}

export function perimetroM(c: Comodo, metrosPorCelula = METROS_POR_CELULA): number {
  return 2 * (c.w + c.h) * metrosPorCelula;
}

/** Normaliza um retângulo arrastado (pode vir com início > fim) e garante tamanho mínimo de 1 célula. */
export function retanguloDeArrasto(x0: number, y0: number, x1: number, y1: number) {
  const x = Math.min(x0, x1);
  const y = Math.min(y0, y1);
  return { x, y, w: Math.max(Math.abs(x1 - x0), 1), h: Math.max(Math.abs(y1 - y0), 1) };
}

export type ResumoComodo = {
  areaM2: number;
  perimetroM: number;
  iluminacaoVA: number;
  tomadasMinimas: number;
  tomadasVA: number;
};

/** Cargas e pontos mínimos de um cômodo, pelas regras de habitação da NBR 5410 (9.5). */
export function resumoComodo(c: Comodo, metrosPorCelula = METROS_POR_CELULA): ResumoComodo {
  const a = areaM2(c, metrosPorCelula);
  const p = perimetroM(c, metrosPorCelula);
  const pontos = tomadasMinimas(c.tipo, a, p);
  const molhado = c.tipo === "banheiro" || c.tipo === "cozinha_servico";
  return {
    areaM2: a,
    perimetroM: p,
    iluminacaoVA: cargaMinimaIluminacaoVA(a),
    tomadasMinimas: pontos,
    tomadasVA: cargaMinimaTomadasVA(pontos, molhado),
  };
}

export function resumoGeral(comodos: Comodo[], metrosPorCelula = METROS_POR_CELULA) {
  return comodos.reduce(
    (acc, c) => {
      const r = resumoComodo(c, metrosPorCelula);
      return {
        areaM2: acc.areaM2 + r.areaM2,
        iluminacaoVA: acc.iluminacaoVA + r.iluminacaoVA,
        tomadasMinimas: acc.tomadasMinimas + r.tomadasMinimas,
        tomadasVA: acc.tomadasVA + r.tomadasVA,
      };
    },
    { areaM2: 0, iluminacaoVA: 0, tomadasMinimas: 0, tomadasVA: 0 },
  );
}
