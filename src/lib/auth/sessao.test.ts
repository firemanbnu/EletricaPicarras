import { test } from "node:test";
import assert from "node:assert/strict";
import { criarToken, tokenValido } from "./sessao";

const SEGREDO = "x".repeat(40);

test("token recém-criado é válido", async () => {
  const t = await criarToken(SEGREDO);
  assert.ok(t);
  assert.equal(await tokenValido(t, SEGREDO), true);
});

test("token com segredo diferente é rejeitado", async () => {
  const t = await criarToken(SEGREDO);
  assert.equal(await tokenValido(t, "y".repeat(40)), false);
});

test("token expirado é rejeitado", async () => {
  const t = await criarToken(SEGREDO, Date.now() - 8 * 24 * 3600 * 1000);
  assert.equal(await tokenValido(t, SEGREDO), false);
});

test("token adulterado é rejeitado", async () => {
  const t = (await criarToken(SEGREDO)) as string;
  const [exp, sig] = t.split(".");
  const trocado = `${Number(exp) + 999999}.${sig}`;
  assert.equal(await tokenValido(trocado, SEGREDO), false);
});

test("sem segredo curto ou sem token, nada passa", async () => {
  assert.equal(await criarToken("curto"), null);
  assert.equal(await tokenValido(undefined, SEGREDO), false);
  assert.equal(await tokenValido("abc", undefined), false);
});
