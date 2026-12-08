import { test } from "node:test";
import assert from "node:assert/strict";
import {
  cargaMinimaIluminacaoVA,
  cargaMinimaTomadasVA,
  dimensionarCircuito,
  tomadasMinimas,
  type EntradaCircuito,
} from "./dimensionamento";

const base: EntradaCircuito = {
  nome: "teste",
  uso: "forca_tomadas",
  potencia: 0,
  fases: 1,
  comNeutro: true,
  tensao: 127,
  comprimento: 10,
  isolacao: "PVC",
  metodoInstalacao: "7",
};

test("iluminação de 100 VA em 127 V: seção mínima de 1,5 mm² e disjuntor de 6 A", () => {
  const r = dimensionarCircuito({ ...base, nome: "iluminacao", uso: "iluminacao", potencia: 100 });
  assert.equal(r.disjuntorA, 6);
  assert.equal(r.secao, 1.5);
  assert.equal(r.atendeTodos, true);
});

test("chuveiro de 5500 W em 220 V bifásico, 15 m, PVC, B1: 4 mm² e disjuntor de 25 A", () => {
  const r = dimensionarCircuito({
    ...base,
    nome: "chuveiro",
    potencia: 5500,
    tensao: 220,
    fases: 2,
    comNeutro: false,
    comprimento: 15,
  });
  assert.equal(r.correnteProjeto, 25);
  assert.equal(r.disjuntorA, 25);
  assert.equal(r.secao, 4);
  assert.equal(r.capacidadeTabela, 32);
  assert.equal(r.atendeTodos, true);
});

test("temperatura ambiente de 40 °C reduz a capacidade e mantém 4 mm² para o chuveiro", () => {
  const r = dimensionarCircuito({
    ...base,
    potencia: 5500,
    tensao: 220,
    fases: 2,
    comNeutro: false,
    comprimento: 15,
    temperaturaAmbiente: 40,
  });
  assert.equal(r.fatorTemperatura, 0.87);
  assert.ok(Math.abs(r.capacidadeCorrigida - 32 * 0.87) < 1e-9);
  assert.equal(r.secao, 4);
});

test("circuito longo sobe de seção para respeitar a queda de tensão de 4%", () => {
  const curto = dimensionarCircuito({ ...base, potencia: 5500, tensao: 220, fases: 2, comNeutro: false, comprimento: 15 });
  const longo = dimensionarCircuito({ ...base, potencia: 5500, tensao: 220, fases: 2, comNeutro: false, comprimento: 60 });
  assert.ok(longo.secao > curto.secao);
  assert.ok(longo.quedaTensaoPct <= 4);
});

test("seção manual abaixo do mínimo é reprovada no critério de seção mínima", () => {
  const r = dimensionarCircuito({
    ...base,
    potencia: 5500,
    tensao: 220,
    fases: 2,
    comNeutro: false,
    comprimento: 15,
    secaoManual: 1.5,
  });
  assert.equal(r.atendeTodos, false);
  const criterio = r.criterios.find((c) => c.criterio === "Seção mínima");
  assert.equal(criterio?.atende, false);
});

test("método fora da tabela 33 é recusado", () => {
  assert.throws(() => dimensionarCircuito({ ...base, metodoInstalacao: "13", potencia: 100 }));
});

test("cargas mínimas de iluminação (9.5.2.1.2)", () => {
  assert.equal(cargaMinimaIluminacaoVA(6), 100);
  assert.equal(cargaMinimaIluminacaoVA(9.9), 100);
  assert.equal(cargaMinimaIluminacaoVA(10), 160);
  assert.equal(cargaMinimaIluminacaoVA(14), 220);
});

test("cargas mínimas de tomadas (9.5.2.2.2)", () => {
  assert.equal(cargaMinimaTomadasVA(4, true), 1900);
  assert.equal(cargaMinimaTomadasVA(3, true), 1800);
  assert.equal(cargaMinimaTomadasVA(3, false), 300);
});

test("número mínimo de tomadas por cômodo (9.5.2.2.1)", () => {
  assert.equal(tomadasMinimas("cozinha_servico", 8, 10), 3);
  assert.equal(tomadasMinimas("sala_dormitorio", 12, 16), 4);
  assert.equal(tomadasMinimas("banheiro", 4, 8), 1);
});
