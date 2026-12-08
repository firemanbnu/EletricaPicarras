import { test } from "node:test";
import assert from "node:assert/strict";
import { agruparCircuitos, dimensionarPlanta, OPCOES_PADRAO } from "./circuitos";
import type { Comodo } from "./geometria";

const c = (id: string, nome: string, tipo: Comodo["tipo"], w: number, h: number): Comodo => ({
  id, nome, tipo, x: 0, y: 0, w, h,
});

const planta: Comodo[] = [
  c("1", "Sala", "sala_dormitorio", 16, 12),   // 8 m × 6 m = 48 m²
  c("2", "Quarto", "sala_dormitorio", 10, 10), // 5 m × 5 m = 25 m²
  c("3", "Cozinha", "cozinha_servico", 10, 8),
  c("4", "Banheiro", "banheiro", 6, 6),
];

test("iluminação em circuito próprio; cozinha/serviço exclusiva; banheiro separado", () => {
  const grupos = agruparCircuitos(planta, OPCOES_PADRAO.limiteCargaTomadasVA);
  const tipos = grupos.map((g) => g.tipo);
  assert.ok(tipos.includes("iluminacao"));
  assert.ok(tipos.filter((t) => t === "tomadas_exclusivas").length === 1);
  assert.ok(grupos.some((g) => g.nome === "Tomadas Banheiro"));
});

test("nenhum circuito de tomadas gerais passa do limite de carga", () => {
  const muitos: Comodo[] = Array.from({ length: 12 }, (_, i) => c(String(i), `Dorm ${i}`, "sala_dormitorio", 12, 12));
  const grupos = agruparCircuitos(muitos, 2200);
  for (const g of grupos.filter((x) => x.tipo === "tomadas_gerais" && x.nome.startsWith("Tomadas gerais"))) {
    assert.ok(g.va <= 2200, `${g.nome} com ${g.va} VA`);
  }
});

test("cada circuito da planta é dimensionado e traz critérios", () => {
  const circuitos = dimensionarPlanta(planta);
  assert.ok(circuitos.length >= 3);
  for (const ct of circuitos) {
    assert.ok(ct.resultado.criterios.length >= 4, ct.nome);
    assert.ok(ct.resultado.secao >= 1.5, ct.nome);
  }
  const iluminacao = circuitos.find((x) => x.tipo === "iluminacao")!;
  // Sala 48 m² → 700 VA; quarto 25 m² → 340 VA; cozinha 20 m² → 280 VA; banheiro 9 m² → 100 VA
  assert.equal(iluminacao.potenciaVA, 1420);
});

test("chuveiro lançado vira circuito dedicado 220 V bifásico com disjuntor de 25 A", () => {
  const sala = planta[0];
  const pontos = [{ id: "p", tipo: "chuveiro" as const, x: 3, y: 3, comodoId: sala.id, potenciaVA: 5500, origem: "manual" as const }];
  const circuitos = dimensionarPlanta(planta, OPCOES_PADRAO, pontos);
  const ch = circuitos.find((x) => x.tipo === "dedicado")!;
  assert.match(ch.nome, /Chuveiro – Sala/);
  assert.equal(ch.resultado.disjuntorA, 25);
  assert.equal(ch.resultado.secao, 4);
});
