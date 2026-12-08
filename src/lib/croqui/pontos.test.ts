import { test } from "node:test";
import assert from "node:assert/strict";
import { comodoDaCelula, gerarPontosAutomaticos } from "./pontos";
import { resumoComodo, type Comodo } from "./geometria";

const sala: Comodo = { id: "s", nome: "Sala", tipo: "sala_dormitorio", x: 2, y: 2, w: 16, h: 12 };
const cozinha: Comodo = { id: "c", nome: "Cozinha", tipo: "cozinha_servico", x: 20, y: 2, w: 10, h: 8 };
const comodos = [sala, cozinha];

test("célula dentro do cômodo é reconhecida; fora, não", () => {
  assert.equal(comodoDaCelula(3, 3, comodos)?.id, "s");
  assert.equal(comodoDaCelula(20, 2, comodos)?.id, "c");
  assert.equal(comodoDaCelula(0, 0, comodos), null);
  assert.equal(comodoDaCelula(18, 3, comodos), null); // entre os dois cômodos
});

test("geração automática cria uma luminária e o número mínimo de tomadas por cômodo", () => {
  const pontos = gerarPontosAutomaticos(comodos, (c) => resumoComodo(c).tomadasMinimas, () => Math.random().toString());
  for (const c of comodos) {
    const dele = pontos.filter((p) => p.comodoId === c.id);
    assert.equal(dele.filter((p) => p.tipo === "luminaria").length, 1);
    assert.equal(dele.filter((p) => p.tipo === "tomada").length, resumoComodo(c).tomadasMinimas);
    for (const p of dele) {
      assert.ok(p.x >= c.x && p.x < c.x + c.w && p.y >= c.y && p.y < c.y + c.h, `${p.tipo} fora de ${c.nome}`);
    }
  }
});
