// Dados extraídos da ABNT NBR 5410:2004 (versão corrigida 2008).
// Fonte: cópia oficial fornecida pelo usuário. Ver nbr5410_parametros_dimensionamento.json.
// Não editar valores à mão sem conferir com a norma.

export type Isolacao = "PVC" | "EPR_XLPE";
export type MetodoReferencia = "A1" | "A2" | "B1" | "B2" | "C" | "D" | "E" | "F" | "G";

// Tabelas 36 (PVC 70 °C) e 37 (EPR/XLPE 90 °C): cobre, referência 30 °C (ar).
// Chave: seção (mm²) -> [A1 2c, A1 3c, A2 2c, A2 3c, B1 2c, B1 3c, B2 2c, B2 3c, C 2c, C 3c, D 2c, D 3c]
export const CAPACIDADE_COBRE: Record<Isolacao, Record<string, number[]>> = {
  PVC: {"1":[11,10,11,10,14,12,13,12,15,14,18,15],"4":[26,24,25,23,32,28,30,27,36,32,38,31],"6":[34,31,32,29,41,36,38,34,46,41,47,39],"10":[46,42,43,39,57,50,52,46,63,57,63,52],"16":[61,56,57,52,76,68,69,62,85,76,81,67],"25":[80,73,75,68,101,89,90,80,112,96,104,86],"35":[99,89,92,83,125,110,111,99,138,119,125,103],"50":[119,108,110,99,151,134,133,118,168,144,148,122],"70":[151,136,139,125,192,171,168,149,213,184,183,151],"95":[182,164,167,150,232,207,201,179,258,223,216,179],"120":[210,188,192,172,269,239,232,206,299,259,246,203],"150":[240,216,219,196,309,275,265,236,344,299,278,230],"185":[273,245,248,223,353,314,300,268,392,341,312,258],"240":[321,286,291,261,415,370,351,313,461,403,361,297],"300":[367,328,334,298,477,426,401,358,530,464,408,336],"400":[438,390,398,355,571,510,477,425,634,557,478,394],"500":[502,447,456,406,656,587,545,486,729,642,540,445],"630":[578,514,526,467,758,678,626,559,843,743,614,506],"800":[669,593,609,540,881,788,723,645,978,865,700,577],"1000":[767,679,698,618,1012,906,827,738,1125,996,792,652],"0.5":[7,7,7,7,9,8,9,8,10,9,12,10],"0.75":[9,9,9,9,11,10,11,10,13,11,15,12],"1.5":[14.5,13.5,14,13,17.5,15.5,16.5,15,19.5,17.5,22,18],"2.5":[19.5,18,18.5,17.5,24,21,23,20,27,24,29,24]},
  EPR_XLPE: {"1":[15,13,14,13,18,16,17,15,19,17,21,17],"4":[35,31,33,30,42,37,40,35,45,40,44,37],"6":[45,40,42,38,54,48,51,44,58,52,56,46],"10":[61,54,57,51,75,66,69,60,80,71,73,61],"16":[81,73,76,68,100,88,91,80,107,96,95,79],"25":[106,95,99,89,133,117,119,105,138,119,121,101],"35":[131,117,121,109,164,144,146,128,171,147,146,122],"50":[158,141,145,130,198,175,175,154,209,179,173,144],"70":[200,179,183,164,253,222,221,194,269,229,213,178],"95":[241,216,220,197,306,269,265,233,328,278,252,211],"120":[278,249,253,227,354,312,305,268,382,322,287,240],"150":[318,285,290,259,407,358,349,307,441,371,324,271],"185":[362,324,329,295,464,408,395,348,506,424,363,304],"240":[424,380,386,346,546,481,462,407,599,500,419,351],"300":[486,435,442,396,628,553,529,465,693,576,474,396],"400":[579,519,527,472,751,661,628,552,835,692,555,464],"500":[664,595,604,541,864,760,718,631,966,797,627,525],"630":[765,685,696,623,998,879,825,725,1122,923,711,596],"800":[885,792,805,721,1158,1020,952,837,1311,1074,811,679],"1000":[1014,908,923,826,1332,1173,1088,957,1515,1237,916,767],"0.5":[10,9,10,9,12,10,11,10,12,11,14,12],"0.75":[12,11,12,11,15,13,15,13,16,14,18,15],"1.5":[19,17,18.5,16.5,23,20,22,19.5,24,22,26,22],"2.5":[26,23,25,22,31,28,30,26,33,30,34,29]},
};

export const COLUNAS_CAPACIDADE = ["A1", "A2", "B1", "B2", "C", "D"] as const;

// Tabela 40: fatores de correção de temperatura (referência 30 °C).
export const FATOR_TEMPERATURA: Record<Isolacao, Record<number, number>> = {
  PVC: { 10: 1.22, 15: 1.17, 20: 1.12, 25: 1.06, 30: 1.0, 35: 0.94, 40: 0.87, 45: 0.79, 50: 0.71, 55: 0.61, 60: 0.5 },
  EPR_XLPE: { 10: 1.15, 15: 1.12, 20: 1.08, 25: 1.04, 30: 1.0, 35: 0.96, 40: 0.91, 45: 0.87, 50: 0.82, 55: 0.76, 60: 0.71, 65: 0.65, 70: 0.58, 75: 0.5, 80: 0.41 },
};

export const TEMPERATURA_MAXIMA_SERVICO: Record<Isolacao, number> = { PVC: 70, EPR_XLPE: 90 };

// Tabela 42: fatores de agrupamento (feixe/conduto fechado e camada única), por número de circuitos 1..20+.
// Índice 0 = 1 circuito; índice 19 = 20 ou mais.
export const FATOR_AGRUPAMENTO_FEIXE: number[] = [1.0, 0.8, 0.7, 0.65, 0.6, 0.57, 0.54, 0.52, 0.5, 0.5, 0.5, 0.45, 0.45, 0.45, 0.45, 0.41, 0.41, 0.41, 0.41, 0.38];
export const FATOR_AGRUPAMENTO_PAREDE: number[] = [1.0, 0.85, 0.79, 0.75, 0.73, 0.72, 0.72, 0.71, 0.7, 0.7, 0.7, 0.7, 0.7, 0.7, 0.7, 0.7, 0.7, 0.7, 0.7, 0.7];
export const FATOR_AGRUPAMENTO_TETO: number[] = [0.95, 0.81, 0.72, 0.68, 0.66, 0.64, 0.63, 0.62, 0.61, 0.61, 0.61, 0.61, 0.61, 0.61, 0.61, 0.61, 0.61, 0.61, 0.61, 0.61];

// Tabela 46: número de condutores carregados por tipo de circuito.
export const CONDUTORES_CARREGADOS = {
  monofasico_fase_neutro: 2,
  bifasico_sem_neutro: 2,
  bifasico_com_neutro: 3,
  trifasico_sem_neutro: 3,
  trifasico_com_neutro: 3,
} as const;

// Tabela 47: seção mínima (mm²) do condutor de fase, cobre.
export const SECAO_MINIMA = {
  iluminacao: 1.5,
  forca_tomadas: 2.5,
  sinalizacao_controle: 0.5,
} as const;

// Seções nominais normalizadas (mm²) disponíveis para escolha.
export const SECOES_NORMALIZADAS: number[] = [1.5, 2.5, 4, 6, 10, 16, 25, 35, 50, 70, 95, 120, 150, 185, 240, 300, 400];

// Disjuntores padronizados (A) usados na escolha da proteção.
export const DISJUNTORES_A: number[] = [6, 10, 16, 20, 25, 32, 40, 50, 63];

// Tabela 33: método de instalação -> método de referência (cabos isolados / multipolares).
export const METODO_INSTALACAO: Record<string, { referencia: MetodoReferencia; descricao: string }> = {
  "1": { referencia: "A1", descricao: "Condutores isolados em eletroduto circular embutido em parede termicamente isolante" },
  "2": { referencia: "A2", descricao: "Cabo multipolar em eletroduto circular embutido em parede termicamente isolante" },
  "3": { referencia: "B1", descricao: "Condutores isolados em eletroduto aparente sobre parede" },
  "4": { referencia: "B2", descricao: "Cabo multipolar em eletroduto aparente sobre parede" },
  "5": { referencia: "B1", descricao: "Condutores isolados em eletroduto aparente de seção não circular sobre parede" },
  "6": { referencia: "B2", descricao: "Cabo multipolar em eletroduto aparente de seção não circular sobre parede" },
  "7": { referencia: "B1", descricao: "Condutores isolados em eletroduto circular embutido em alvenaria" },
  "8": { referencia: "B2", descricao: "Cabo multipolar em eletroduto circular embutido em alvenaria" },
  "11": { referencia: "C", descricao: "Cabos unipolares ou multipolar sobre parede" },
  "11A": { referencia: "C", descricao: "Cabos unipolares ou multipolar fixado diretamente no teto" },
  "11B": { referencia: "C", descricao: "Cabos unipolares ou multipolar afastado do teto" },
  "12": { referencia: "C", descricao: "Cabos em bandeja não perfurada, perfilado ou prateleira" },
};

export const PARAMETROS_FONTE = {
  "fonte_base": "ABNT NBR 5410:2004 (versão corrigida 17.03.2008), cópia oficial fornecida pelo usuário",
  "status": "Parâmetros lidos da norma. Pendentes de leitura: DR (5.1), condutor PE (6.4.3), curto-circuito (5.3.5.5, integral de Joule) e fator de demanda.",
  "metodos_referencia_tabela33": {
    "1": {
      "descricao": "Condutores isolados em eletroduto circular embutido em parede termicamente isolante",
      "referencia": "A1"
    },
    "2": {
      "descricao": "Cabo multipolar em eletroduto circular embutido em parede termicamente isolante",
      "referencia": "A2"
    },
    "3": {
      "descricao": "Condutores isolados em eletroduto aparente sobre parede ou espaçado <0,3 D",
      "referencia": "B1"
    },
    "4": {
      "descricao": "Cabo multipolar em eletroduto aparente sobre parede ou espaçado <0,3 D",
      "referencia": "B2"
    },
    "5": {
      "descricao": "Condutores isolados em eletroduto aparente de seção não circular sobre parede",
      "referencia": "B1"
    },
    "6": {
      "descricao": "Cabo multipolar em eletroduto aparente de seção não circular sobre parede",
      "referencia": "B2"
    },
    "7": {
      "descricao": "Condutores isolados em eletroduto circular embutido em alvenaria",
      "referencia": "B1",
      "observacao": "método mais usual em residências (uso como referência)"
    },
    "8": {
      "descricao": "Cabo multipolar em eletroduto circular embutido em alvenaria",
      "referencia": "B2"
    },
    "11": {
      "descricao": "Cabos unipolares ou multipolar sobre parede ou espaçado <0,3 D",
      "referencia": "C"
    },
    "12": {
      "descricao": "Cabos em bandeja não perfurada, perfilado ou prateleira",
      "referencia": "C"
    },
    "13": {
      "descricao": "Cabos em bandeja perfurada, horizontal ou vertical",
      "referencia": "E (multipolar) / F (unipolares)"
    },
    "14": {
      "descricao": "Cabos sobre suportes horizontais, eletrocalha ou tela",
      "referencia": "E (multipolar) / F (unipolares)"
    },
    "15": {
      "descricao": "Cabos afastados da parede >0,3 D",
      "referencia": "E (multipolar) / F (unipolares)"
    },
    "16": {
      "descricao": "Cabos em leito",
      "referencia": "E (multipolar) / F (unipolares)"
    },
    "17": {
      "descricao": "Cabos suspensos por cabo de suporte",
      "referencia": "E (multipolar) / F (unipolares)"
    },
    "18": {
      "descricao": "Condutores nus ou isolados sobre isoladores",
      "referencia": "G"
    },
    "21": {
      "descricao": "Cabos em espaço de construção",
      "referencia": "B2 se 1,5 De <= V < 5 De; B1 se 5 De <= V < 50 De"
    },
    "11A": {
      "descricao": "Cabos unipolares ou multipolar fixado diretamente no teto",
      "referencia": "C"
    },
    "11B": {
      "descricao": "Cabos unipolares ou multipolar afastado do teto >0,3 D",
      "referencia": "C"
    }
  },
  "temperatura_capacidade": {
    "referencia_ar_C": 30,
    "referencia_solo_C": 20,
    "temperatura_maxima_servico_continuo_C": {
      "PVC_ate_300mm2": 70,
      "EPR_XLPE": 90
    },
    "fatores_tabela40": {
      "temperatura_C": [
        10,
        15,
        20,
        25,
        30,
        35,
        40,
        45,
        50,
        55,
        60,
        65,
        70,
        75,
        80
      ],
      "PVC": [
        1.22,
        1.17,
        1.12,
        1.06,
        1,
        0.94,
        0.87,
        0.79,
        0.71,
        0.61,
        0.5,
        null,
        null,
        null,
        null
      ],
      "EPR_XLPE": [
        1.15,
        1.12,
        1.08,
        1.04,
        1,
        0.96,
        0.91,
        0.87,
        0.82,
        0.76,
        0.71,
        0.65,
        0.58,
        0.5,
        0.41
      ]
    },
    "nota_30C": "Valor 1,00 em 30 °C é a referência das tabelas 36 a 39 (lido na tabela 40 como base)."
  },
  "agrupamento_tabela42": {
    "colunas_circuitos": [
      1,
      2,
      3,
      4,
      5,
      6,
      7,
      8,
      "9-11",
      "12-15",
      "16-19",
      ">=20"
    ],
    "ref1_feixe_ou_conduto_fechado": [
      1,
      0.8,
      0.7,
      0.65,
      0.6,
      0.57,
      0.54,
      0.52,
      0.5,
      0.45,
      0.41,
      0.38
    ],
    "ref2_camada_unica_parede_piso_bandeja_nao_perfurada": [
      1,
      0.85,
      0.79,
      0.75,
      0.73,
      0.72,
      0.72,
      0.71,
      0.7,
      0.7,
      0.7,
      0.7
    ],
    "ref3_camada_unica_no_teto": [
      0.95,
      0.81,
      0.72,
      0.68,
      0.66,
      0.64,
      0.63,
      0.62,
      0.61,
      0.61,
      0.61,
      0.61
    ],
    "ref4_camada_unica_bandeja_perfurada": [
      1,
      0.88,
      0.82,
      0.77,
      0.75,
      0.73,
      0.73,
      0.72,
      0.72,
      0.72,
      0.72,
      0.72
    ],
    "ref5_camada_unica_sobre_leito": [
      1,
      0.87,
      0.82,
      0.8,
      0.8,
      0.79,
      0.79,
      0.78,
      0.78,
      0.78,
      0.78,
      0.78
    ],
    "observacao": "Sempre usar a linha da tabela 42 que corresponde à forma de agrupamento. Para mais de uma camada usar a tabela 43. Para cabos enterrados, tabelas 44 e 45."
  },
  "numero_condutores_carregados_tabela46": {
    "monofasico_2_condutores": 2,
    "monofasico_3_condutores": 2,
    "duas_fases_sem_neutro": 2,
    "duas_fases_com_neutro": 3,
    "trifasico_sem_neutro": 3,
    "trifasico_com_neutro": "3 ou 4 (fator 0,86 quando o neutro conta como carregado, ver 6.2.5.6.1)"
  },
  "secao_minima_tabela47_cobre": {
    "iluminacao_mm2": 1.5,
    "forca_e_tomadas_de_uso_geral_mm2": 2.5,
    "sinalizacao_e_controle_mm2": 0.5,
    "observacao": "Tomadas de corrente são consideradas circuitos de força (nota 2 da tabela 47)."
  },
  "neutro": {
    "monofasico": "mesma seção da fase (6.2.6.2.2)",
    "duas_fases_com_neutro": "não menor que a seção das fases (6.2.6.2.4)",
    "trifasico_com_neutro_acima_25mm2": "pode ser reduzido pela tabela 48, com condições do 6.2.6.2.6"
  },
  "queda_de_tensao_6_2_7": {
    "limite_terminal_pct": 4,
    "limite_total_pct_ponto_entrega_distribuicao_secundaria": 5,
    "limite_total_pct_transformador_MT_BT_propriedade_consumidora_ou_distribuidora": 7,
    "limite_total_pct_gerador_proprio": 7,
    "acrescimo_linhas_longas": "0,005% por metro acima de 100 m, limitado a 0,5% (nota 3)",
    "corrente_de_calculo": "corrente de projeto do circuito, incluindo harmônicos (6.2.7.4)",
    "observacao_residencial_CELESC": "Ponto de entrega em rede secundária: 5% desde o ponto de entrega e no máximo 4% nos circuitos terminais."
  },
  "protecao_sobrecarga_5_3_4": {
    "condicao_a": "IB <= In <= Iz",
    "condicao_b": "I2 <= 1,45 * Iz",
    "IB": "corrente de projeto do circuito",
    "Iz": "capacidade de condução de corrente corrigida pelos fatores de temperatura e agrupamento (6.2.5)",
    "In": "corrente nominal do dispositivo de proteção",
    "I2": "corrente convencional de atuação (disjuntor) ou de fusão (fusível)"
  },
  "criterios_6_2_6_1_2": [
    "capacidade de condução >= corrente de projeto, com fatores de correção aplicáveis (6.2.5)",
    "proteção contra sobrecargas (5.3.4 e 6.3.4.2)",
    "proteção contra curtos-circuitos e solicitações térmicas (5.3.5 e 6.3.4.3)",
    "proteção contra choques por seccionamento automático, quando TN ou IT",
    "limites de queda de tensão (6.2.7)",
    "seções mínimas (6.2.6.1.1)"
  ],
  "cargas_residenciais_9_5": {
    "iluminacao_9_5_2_1_2": {
      "ate_6m2": "mínimo 100 VA",
      "acima_6m2": "100 VA para os primeiros 6 m2 + 60 VA a cada 4 m2 inteiros adicionais"
    },
    "tomadas_9_5_2_2": {
      "banheiros_cozinhas_copas_areas_servico_lavanderias": "mínimo 600 VA por ponto até 3 pontos, e 100 VA por ponto para os excedentes (cada ambiente separadamente)",
      "demais_comodos": "mínimo 100 VA por ponto"
    },
    "quantidade_de_tomadas_9_5_2_2_1": {
      "banheiro": "pelo menos 1 tomada próxima ao lavatório",
      "cozinha_copa_area_servico_lavanderia": "1 tomada para cada 3,5 m de perímetro ou fração; no mínimo 2 acima da bancada da pia",
      "varanda": "pelo menos 1",
      "salas_e_dormitorios": "1 tomada para cada 5 m de perímetro ou fração",
      "demais_comodos_ate_2_25m2": "1 tomada",
      "demais_comodos_2_25_a_6m2": "1 tomada",
      "demais_comodos_acima_6m2": "1 tomada para cada 5 m de perímetro ou fração"
    },
    "circuitos_9_5_3": {
      "equipamento_acima_10A": "circuito independente (9.5.3.1)",
      "tomadas_cozinhas_copas_areas_servico_lavanderias": "circuitos exclusivos (9.5.3.2)",
      "circuito_comum_iluminacao_e_tomadas": "permitido em habitação se IB <= 16 A e com as demais condições de 9.5.3.3",
      "dispositivo_multipolar": "todo circuito terminal protegido por dispositivo que seccione todos os condutores de fase (9.5.4)"
    }
  },
  "divisao_de_circuitos_4_2_5": {
    "circuitos_terminais_distintos": "iluminação e tomadas devem ter circuitos terminais distintos (4.2.5.5)",
    "carga_distribuida_entre_fases": "buscar o maior equilíbrio possível (4.2.5.6)",
    "tomada_uso_especifico_4_2_1_2_3": "potência igual à do equipamento, ou corrente de projeto x tensão, e a até 1,5 m do equipamento"
  },
  "fator_agrupamento_simplificado_6_2_5_5_5": {
    "formula": "F = 1 / raiz(n)",
    "condicao": "somente para grupos de condutores semelhantes, com seções dentro de três seções normalizadas sucessivas e mesma temperatura máxima para serviço contínuo, quando não é viável cálculo caso a caso (ABNT NBR 11301)"
  },
  "agrupamento_ignorar_6_2_5_5_2": "Condutores com corrente de projeto <= 30% da capacidade de condução já corrigida podem ser desconsiderados no fator do restante do grupo."
};
