// Dimensionamento de condutores e proteção de circuitos terminais — ABNT NBR 5410:2004.
// Funções puras, sem dependência de interface. Os dados vêm de ./tabelas.
//
// Premissas (documentadas no resultado, para conferência do profissional):
// - Cobre apenas; alumínio e métodos E/F/G (tabelas 38 e 39) ainda não implementados.
// - Queda de tensão calculada sem a reatância (usa só resistência e cos φ).
// - Resistividade do cobre corrigida para a temperatura máxima de serviço do isolamento.
// - I2 do disjuntor assumido ≤ 1,45·In (confirmar na ficha do fabricante); com isso a
//   condição I2 ≤ 1,45·Iz fica atendida quando In ≤ Iz.
// - Pendentes: DR (5.1), condutor PE (6.4.3), curto-circuito (5.3.5.5), harmônicos (6.2.5.6.1).

import {
  CAPACIDADE_COBRE,
  COLUNAS_CAPACIDADE,
  CONDUTORES_CARREGADOS,
  DISJUNTORES_A,
  FATOR_AGRUPAMENTO_PAREDE,
  FATOR_AGRUPAMENTO_FEIXE,
  FATOR_AGRUPAMENTO_TETO,
  FATOR_TEMPERATURA,
  METODO_INSTALACAO,
  SECAO_MINIMA,
  SECOES_NORMALIZADAS,
  TEMPERATURA_MAXIMA_SERVICO,
  type Isolacao,
  type MetodoReferencia,
} from "./tabelas";

export type UsoCircuito = "iluminacao" | "forca_tomadas";
export type FormaAgrupamento = "feixe" | "parede" | "teto";

export type EntradaCircuito = {
  nome: string;
  uso: UsoCircuito;
  /** Soma das potências dos pontos do circuito, em VA (ou W, com fatorPotencia). */
  potencia: number;
  /** Fator de potência da carga. Padrão 1 (carga resistiva). */
  fatorPotencia?: number;
  /** Fator de demanda aplicado à potência. Padrão 1. */
  fatorDemanda?: number;
  /** Número de fases do circuito: 1, 2 ou 3. */
  fases: 1 | 2 | 3;
  /** Há condutor neutro no circuito? */
  comNeutro: boolean;
  /** Tensão nominal do circuito em V (fase-neutro para monofásico com neutro; fase-fase nos demais). */
  tensao: number;
  /** Comprimento do circuito, em metros, do quadro até o último ponto. */
  comprimento: number;
  isolacao: Isolacao;
  /** Código do método de instalação da tabela 33 (ex.: "7" embutido em alvenaria). */
  metodoInstalacao: string;
  /** Temperatura ambiente em °C. Padrão 30. */
  temperaturaAmbiente?: number;
  /** Quantidade de circuitos agrupados no mesmo eletroduto/bandeja. Padrão 1. */
  circuitosAgrupados?: number;
  formaAgrupamento?: FormaAgrupamento;
  /** Seção escolhida manualmente (mm²). Se informada, o sistema só verifica. */
  secaoManual?: number;
  /** Disjuntor escolhido manualmente (A). Se informado, substitui o cálculo. */
  disjuntorManualA?: number;
  /** Limite de queda de tensão nos circuitos terminais, em %. Padrão 4 (6.2.7.2). */
  limiteQuedaPct?: number;
  /** Queda já existente a montante (alimentador e ramal), em %. Opcional. */
  quedaMontantePct?: number;
};

export type Criterio = {
  criterio: string;
  norma: string;
  valor: string;
  limite: string;
  atende: boolean;
};

export type ResultadoCircuito = {
  nome: string;
  correnteProjeto: number; // Ib, A
  disjuntorA: number; // In, A
  metodoReferencia: MetodoReferencia;
  condutoresCarregados: number;
  fatorTemperatura: number;
  fatorAgrupamento: number;
  fatorTotal: number;
  secaoMinima: number; // mm²
  secao: number; // mm² adotada
  capacidadeTabela: number; // Iz base (tabela), A
  capacidadeCorrigida: number; // Iz = tabela × fatores, A
  quedaTensaoPct: number; // queda no circuito terminal, %
  quedaTotalPct: number | null; // se quedaMontantePct foi informada
  criterios: Criterio[];
  atendeTodos: boolean;
  pendencias: string[];
};

const RESISTIVIDADE_COBRE_20C = 0.01724; // Ω·mm²/m

function resistividade(isolacao: Isolacao): number {
  const theta = TEMPERATURA_MAXIMA_SERVICO[isolacao];
  return RESISTIVIDADE_COBRE_20C * (1 + 0.00393 * (theta - 20));
}

function indiceReferencia(ref: MetodoReferencia): number {
  const idx = (COLUNAS_CAPACIDADE as readonly string[]).indexOf(ref);
  if (idx < 0) {
    throw new Error(
      `Método de referência ${ref} (tabelas 38/39) ainda não implementado. Use métodos A1 a D.`,
    );
  }
  return idx;
}

export function metodoDeInstalacao(codigo: string): MetodoReferencia {
  const m = METODO_INSTALACAO[codigo];
  if (!m) throw new Error(`Método de instalação ${codigo} não cadastrado (tabela 33).`);
  return m.referencia;
}

export function condutoresCarregados(fases: 1 | 2 | 3, comNeutro: boolean): number {
  if (fases === 1) return CONDUTORES_CARREGADOS.monofasico_fase_neutro;
  if (fases === 2) return comNeutro ? CONDUTORES_CARREGADOS.bifasico_com_neutro : CONDUTORES_CARREGADOS.bifasico_sem_neutro;
  return comNeutro ? CONDUTORES_CARREGADOS.trifasico_com_neutro : CONDUTORES_CARREGADOS.trifasico_sem_neutro;
}

export function capacidadeTabela(isolacao: Isolacao, ref: MetodoReferencia, carregados: number, secao: number): number {
  const linha = CAPACIDADE_COBRE[isolacao][String(secao)];
  if (!linha) throw new Error(`Seção ${secao} mm² não existe na tabela de capacidade.`);
  const col = indiceReferencia(ref) * 2 + (carregados >= 3 ? 1 : 0);
  return linha[col];
}

export function fatorTemperatura(isolacao: Isolacao, temperaturaAmbiente: number): number {
  const tab = FATOR_TEMPERATURA[isolacao];
  const t = Math.ceil(temperaturaAmbiente / 5) * 5; // arredonda para cima: lado conservador
  const f = tab[t];
  if (f === undefined) {
    throw new Error(`Temperatura ${temperaturaAmbiente} °C fora da tabela 40 para ${isolacao}.`);
  }
  return f;
}

export function fatorAgrupamento(forma: FormaAgrupamento, circuitos: number): number {
  const tab =
    forma === "feixe" ? FATOR_AGRUPAMENTO_FEIXE : forma === "parede" ? FATOR_AGRUPAMENTO_PAREDE : FATOR_AGRUPAMENTO_TETO;
  const idx = Math.min(Math.max(circuitos, 1), tab.length) - 1;
  return tab[idx];
}

export function correnteProjeto(potencia: number, tensao: number, fases: 1 | 2 | 3, fp: number, fd: number): number {
  const p = potencia * fd;
  if (fases === 3) return p / (Math.sqrt(3) * tensao * fp);
  return p / (tensao * fp);
}

export function disjuntorPara(ib: number): number {
  const d = DISJUNTORES_A.find((x) => x >= ib);
  if (d === undefined) throw new Error(`Corrente de projeto ${ib.toFixed(1)} A acima do maior disjuntor cadastrado.`);
  return d;
}

export function quedaTensaoPct(
  secao: number,
  comprimento: number,
  corrente: number,
  fases: 1 | 2 | 3,
  fp: number,
  tensao: number,
  isolacao: Isolacao,
): number {
  const rho = resistividade(isolacao);
  const k = fases === 3 ? Math.sqrt(3) : 2;
  const dv = (k * rho * comprimento * corrente * fp) / secao;
  return (dv / tensao) * 100;
}

export function secaoMinimaPara(uso: UsoCircuito): number {
  return uso === "iluminacao" ? SECAO_MINIMA.iluminacao : SECAO_MINIMA.forca_tomadas;
}

/** Dimensiona um circuito terminal e devolve a memória de cálculo com cada critério. */
export function dimensionarCircuito(e: EntradaCircuito): ResultadoCircuito {
  const fp = e.fatorPotencia ?? 1;
  const fd = e.fatorDemanda ?? 1;
  const tAmb = e.temperaturaAmbiente ?? 30;
  const n = e.circuitosAgrupados ?? 1;
  const forma = e.formaAgrupamento ?? "feixe";
  const limite = e.limiteQuedaPct ?? 4;

  const ref = metodoDeInstalacao(e.metodoInstalacao);
  const carregados = condutoresCarregados(e.fases, e.comNeutro);
  const ib = correnteProjeto(e.potencia, e.tensao, e.fases, fp, fd);
  const In = e.disjuntorManualA ?? disjuntorPara(ib);
  const fT = fatorTemperatura(e.isolacao, tAmb);
  const fA = fatorAgrupamento(forma, n);
  const fTotal = fT * fA;
  const secMin = secaoMinimaPara(e.uso);

  const criterios: Criterio[] = [];
  const pendencias = [
    "Dispositivo DR (NBR 5410 cap. 5.1): não verificado nesta versão.",
    "Condutor de proteção PE (6.4.3): seção não calculada nesta versão.",
    "Curto-circuito (5.3.5.5): não verificado nesta versão.",
  ];

  function avaliar(secao: number) {
    const cap = capacidadeTabela(e.isolacao, ref, carregados, secao);
    const izc = cap * fTotal;
    const dv = quedaTensaoPct(secao, e.comprimento, ib, e.fases, fp, e.tensao, e.isolacao);
    return { cap, izc, dv };
  }

  let secao: number;
  if (e.secaoManual !== undefined) {
    secao = e.secaoManual;
  } else {
    const candidatas = SECOES_NORMALIZADAS.filter((s) => s >= secMin);
    const escolhida = candidatas.find((s) => {
      const { izc, dv } = avaliar(s);
      return izc >= In && dv <= limite;
    });
    if (escolhida === undefined) {
      throw new Error(`Nenhuma seção normalizada atende ${e.nome} com disjuntor ${In} A e queda de ${limite}%.`);
    }
    secao = escolhida;
  }

  const { cap, izc, dv } = avaliar(secao);
  const quedaTotal = e.quedaMontantePct !== undefined ? dv + e.quedaMontantePct : null;

  criterios.push({
    criterio: "Corrente de projeto ≤ disjuntor",
    norma: "5.3.4.1 a",
    valor: `Ib = ${ib.toFixed(2)} A; In = ${In} A`,
    limite: "Ib ≤ In",
    atende: ib <= In,
  });
  criterios.push({
    criterio: "Disjuntor ≤ capacidade corrigida do condutor",
    norma: "5.3.4.1 a",
    valor: `In = ${In} A; Iz = ${izc.toFixed(2)} A`,
    limite: "In ≤ Iz",
    atende: In <= izc,
  });
  criterios.push({
    criterio: "Proteção contra sobrecarga (I2 ≤ 1,45·Iz, com I2 ≤ 1,45·In)",
    norma: "5.3.4.1 b",
    valor: `I2 ≤ ${(1.45 * In).toFixed(1)} A; 1,45·Iz = ${(1.45 * izc).toFixed(1)} A`,
    limite: "I2 ≤ 1,45·Iz",
    atende: 1.45 * In <= 1.45 * izc,
  });
  criterios.push({
    criterio: "Seção mínima",
    norma: "6.2.6.1.1 / tabela 47",
    valor: `${secao} mm²`,
    limite: `≥ ${secMin} mm²`,
    atende: secao >= secMin,
  });
  criterios.push({
    criterio: "Queda de tensão no circuito terminal",
    norma: "6.2.7.2",
    valor: `${dv.toFixed(2)} %`,
    limite: `≤ ${limite} %`,
    atende: dv <= limite,
  });
  if (quedaTotal !== null) {
    criterios.push({
      criterio: "Queda de tensão total desde o ponto de entrega",
      norma: "6.2.7.1 c",
      valor: `${quedaTotal.toFixed(2)} %`,
      limite: "≤ 5 %",
      atende: quedaTotal <= 5,
    });
  }

  return {
    nome: e.nome,
    correnteProjeto: ib,
    disjuntorA: In,
    metodoReferencia: ref,
    condutoresCarregados: carregados,
    fatorTemperatura: fT,
    fatorAgrupamento: fA,
    fatorTotal: fTotal,
    secaoMinima: secMin,
    secao,
    capacidadeTabela: cap,
    capacidadeCorrigida: izc,
    quedaTensaoPct: dv,
    quedaTotalPct: quedaTotal,
    criterios,
    atendeTodos: criterios.every((c) => c.atende),
    pendencias,
  };
}

// ---- Cargas mínimas de habitação (9.5) ----

/** Carga mínima de iluminação, em VA (9.5.2.1.2). */
export function cargaMinimaIluminacaoVA(areaM2: number): number {
  if (areaM2 <= 6) return 100;
  const incrementos = Math.floor((areaM2 - 6) / 4);
  return 100 + 60 * incrementos;
}

/** Carga mínima de um conjunto de tomadas, em VA (9.5.2.2.2). */
export function cargaMinimaTomadasVA(pontos: number, molhado: boolean): number {
  if (pontos <= 0) return 0;
  if (molhado) {
    const ate3 = Math.min(pontos, 3);
    const excedentes = Math.max(pontos - 3, 0);
    return ate3 * 600 + excedentes * 100;
  }
  return pontos * 100;
}

export type TipoComodo = "banheiro" | "cozinha_servico" | "sala_dormitorio" | "varanda" | "outro";

/** Número mínimo de tomadas por cômodo (9.5.2.2.1). */
export function tomadasMinimas(tipo: TipoComodo, areaM2: number, perimetroM: number): number {
  switch (tipo) {
    case "banheiro":
      return 1;
    case "cozinha_servico":
      return Math.max(Math.ceil(perimetroM / 3.5), 2);
    case "sala_dormitorio":
      return Math.max(Math.ceil(perimetroM / 5), 1);
    case "varanda":
      return 1;
    case "outro":
      if (areaM2 <= 6) return 1;
      return Math.max(Math.ceil(perimetroM / 5), 1);
  }
}
