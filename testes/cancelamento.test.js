import assert from "node:assert/strict";
import { test } from "node:test";
import { limparMotivo, TAMANHO_DO_MOTIVO } from "../lib/reservas.js";

test("o motivo é opcional", () => {
  assert.equal(limparMotivo(null), "");
  assert.equal(limparMotivo("   "), "");
});

test("o motivo vira uma linha só e tem tamanho máximo", () => {
  assert.equal(limparMotivo("  Fiquei\n\ndoente  "), "Fiquei doente");
  assert.equal(limparMotivo("a".repeat(500)).length, TAMANHO_DO_MOTIVO);
});
