import assert from "node:assert/strict";
import { test } from "node:test";
import { servicos } from "../dados/barbearia.js";
import { acharCorte, cortes } from "../dados/cortes.js";

test("cada corte tem um id próprio e um serviço que existe", () => {
  assert.equal(new Set(cortes.map((c) => c.id)).size, cortes.length);
  for (const corte of cortes) {
    assert.ok(
      servicos.some((s) => s.id === corte.servicoId),
      corte.nome,
    );
  }
});

test("o corte só vale com o serviço dele", () => {
  assert.equal(acharCorte("mullet-moderno", "corte-classico").nome, "Mullet moderno");
  assert.equal(acharCorte("mullet-moderno", "barba"), undefined);
  assert.equal(acharCorte("inventado", "corte-classico"), undefined);
});
