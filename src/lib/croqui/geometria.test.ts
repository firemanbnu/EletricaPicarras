import { test } from "node:test";
import assert from "node:assert/strict";
import { areaM2, perimetroM, resumoComodo, retanguloDeArrasto, type Comodo } from "./geometria";

const sala: Comodo = { id: "1", nome: "Sala", tipo: "sala_dormitorio", x: 0, y: 0, w: 8, h: 6 };

test("área e perímetro em metros a partir das células (0,5 m)", () => {
  assert.equal(areaM2(sala), 4 * 3); // 8×0,5 = 4 m; 6×0,5 = 3 m
  assert.equal(perimetroM(sala), 14);
});

test("arrasto invertido vira retângulo normalizado com mínimo de 1 célula", () => {
  assert.deepEqual(retanguloDeArrasto(5, 4, 1, 1), { x: 1, y: 1, w: 4, h: 3 });
  assert.deepEqual(retanguloDeArrasto(2, 2, 2, 2), { x: 2, y: 2, w: 1, h: 1 });
});

test("resumo da sala de 12 m²: iluminação e tomadas mínimas", () => {
  const r = resumoComodo(sala);
  assert.equal(r.iluminacaoVA, 160); // 12 m² → 100 VA + 60 VA por 4 m² inteiros acima de 6 m²
  assert.equal(r.tomadasMinimas, 3); // perímetro 14 m → ceil(14/5)=3
  assert.equal(r.tomadasVA, 300);
});

test("banheiro com 3 tomadas mínimas usa 600 VA por ponto", () => {
  const banheiro: Comodo = { id: "2", nome: "Banheiro", tipo: "banheiro", x: 0, y: 0, w: 6, h: 6 };
  const r = resumoComodo(banheiro);
  assert.equal(r.tomadasMinimas, 1);
  assert.equal(r.tomadasVA, 600);
});
