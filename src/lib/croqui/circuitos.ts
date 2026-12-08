// Agrupa cômodos e pontos do croqui em circuitos e dimensiona cada um pelo motor NBR 5410.
import { dimensionarCircuito, type ResultadoCircuito } from "@/lib/nbr5410/dimensionamento";
import type { Isolacao } from "@/lib/nbr5410/tabelas";
import { resumoComodo, type Comodo } from "./geometria";
import { rotuloTipo, type Ponto } from "./pontos";

export type OpcoesPlanta = {
  tensao: number; // V, fase-neutro, para circuitos gerais
  isolacao: Isolacao;
  metodoInstalacao: string; // tabela 33
  comprimentoPadrao: number; // m, usado em cada circuito
  limiteCargaTomadasVA: number; // parâmetro de projeto para circuitos de tomadas gerais
};

export const OPCOES_PADRAO: OpcoesPlanta = {
  tensao: 127,
  isolacao: "PVC",
  metodoInstalacao: "7",
  comprimentoPadrao: 15,
  limiteCargaTomadasVA: 2200,
};

/** Chuveiro e ar-condicionado: circuito dedicado bifásico 220 V sem neutro (9.5.3.1, >10 A). */
const TENSAO_DEDICADO = 220;

export type CircuitoPlanejado = {
  nome: string;
  tipo: "iluminacao" | "tomadas_exclusivas" | "tomadas_gerais" | "dedicado";
  comodos: string[];
  potenciaVA: number;
  resultado: ResultadoCircuito;
};

export type CargasComodo = {
  iluminacaoVA: number;
  tomadasVA: number;
  tomadasPlacadas: number;
  faltamTomadas: number;
};

/** Carga do cômodo: o maior entre o mínimo normativo (9.5) e a soma dos pontos lançados. */
export function cargasDoComodo(c: Comodo, pontos: Ponto[]): CargasComodo {
  const r = resumoComodo(c);
  const doComodo = pontos.filter((p) => p.comodoId === c.id);
  const luz = doComodo.filter((p) => p.tipo === "luminaria").reduce((s, p) => s + p.potenciaVA, 0);
  const tomadas = doComodo.filter((p) => p.tipo === "tomada");
  const tom = tomadas.reduce((s, p) => s + p.potenciaVA, 0);
  return {
    iluminacaoVA: Math.max(r.iluminacaoVA, luz),
    tomadasVA: Math.max(r.tomadasVA, tom),
    tomadasPlacadas: tomadas.length,
    faltamTomadas: Math.max(0, r.tomadasMinimas - tomadas.length),
  };
}

type Grupo = {
  nome: string;
  tipo: CircuitoPlanejado["tipo"];
  comodos: string[];
  va: number;
  fases: 1 | 2;
  comNeutro: boolean;
  tensao: number;
};

/** Agrupa os cômodos e os pontos dedicados em circuitos, sem dimensionar. */
export function agruparCircuitos(comodos: Comodo[], limiteTomadasVA: number, pontos: Ponto[] = [], tensao = OPCOES_PADRAO.tensao): Grupo[] {
  const cargas = comodos.map((c) => ({ c, k: cargasDoComodo(c, pontos) }));
  const grupos: Grupo[] = [];
  const geral = (nome: string, tipo: Grupo["tipo"], va: number, nomes: string[]) =>
    grupos.push({ nome, tipo, comodos: nomes, va, fases: 1, comNeutro: true, tensao });

  const luz = cargas.filter((x) => x.k.iluminacaoVA > 0);
  if (luz.length) geral("Iluminação", "iluminacao", luz.reduce((s, x) => s + x.k.iluminacaoVA, 0), luz.map((x) => x.c.nome));

  const exclusivas = cargas.filter((x) => x.c.tipo === "cozinha_servico");
  if (exclusivas.length) {
    geral("Tomadas cozinha/serviço", "tomadas_exclusivas", exclusivas.reduce((s, x) => s + x.k.tomadasVA, 0), exclusivas.map((x) => x.c.nome));
  }

  for (const x of cargas.filter((x) => x.c.tipo === "banheiro")) {
    geral(`Tomadas ${x.c.nome}`, "tomadas_gerais", x.k.tomadasVA, [x.c.nome]);
  }

  const gerais = cargas.filter((x) => x.c.tipo !== "cozinha_servico" && x.c.tipo !== "banheiro");
  let atual: typeof gerais = [];
  let carga = 0;
  let n = 1;
  for (const x of gerais) {
    if (atual.length && carga + x.k.tomadasVA > limiteTomadasVA) {
      geral(`Tomadas gerais ${n}`, "tomadas_gerais", carga, atual.map((y) => y.c.nome));
      n++;
      atual = [];
      carga = 0;
    }
    atual.push(x);
    carga += x.k.tomadasVA;
  }
  if (atual.length) geral(`Tomadas gerais ${n}`, "tomadas_gerais", carga, atual.map((y) => y.c.nome));

  for (const p of pontos.filter((p) => (p.tipo === "chuveiro" || p.tipo === "ar_condicionado") && p.comodoId)) {
    const c = comodos.find((x) => x.id === p.comodoId);
    grupos.push({
      nome: `${rotuloTipo(p.tipo)} – ${c?.nome ?? "?"}`,
      tipo: "dedicado",
      comodos: [c?.nome ?? "?"],
      va: p.potenciaVA,
      fases: 2,
      comNeutro: false,
      tensao: TENSAO_DEDICADO,
    });
  }

  return grupos;
}

/** Monta e dimensiona todos os circuitos da planta. */
export function dimensionarPlanta(comodos: Comodo[], opcoes: OpcoesPlanta = OPCOES_PADRAO, pontos: Ponto[] = []): CircuitoPlanejado[] {
  const grupos = agruparCircuitos(comodos, opcoes.limiteCargaTomadasVA, pontos, opcoes.tensao);
  return grupos.map((g) => {
    const resultado = dimensionarCircuito({
      nome: g.nome,
      uso: g.tipo === "iluminacao" ? "iluminacao" : "forca_tomadas",
      potencia: g.va,
      fases: g.fases,
      comNeutro: g.comNeutro,
      tensao: g.tensao,
      comprimento: opcoes.comprimentoPadrao,
      isolacao: opcoes.isolacao,
      metodoInstalacao: opcoes.metodoInstalacao,
    });
    return { nome: g.nome, tipo: g.tipo, comodos: g.comodos, potenciaVA: g.va, resultado };
  });
}
