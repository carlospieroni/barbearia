import assert from "node:assert/strict";
import { test } from "node:test";
import { barbeiros } from "../dados/barbearia.js";
import * as bloqueios from "../lib/bloqueios.js";

const conferirBloqueio = (dados) => bloqueios.conferirBloqueio(dados, barbeiros);
const base = { barbeiroId: "rafael", primeiroDia: "2027-01-05" };

test("sem horário, bloqueia o dia inteiro", () => {
  const { dias, inicio, fim, barbeiroIds } = conferirBloqueio(base);
  assert.deepEqual(dias, ["2027-01-05"]);
  assert.deepEqual([inicio, fim], ["00:00", "23:59"]);
  assert.deepEqual(barbeiroIds, ["rafael"]);
});

test("sem barbeiro, vale para todos", () => {
  assert.equal(conferirBloqueio({ ...base, barbeiroId: "" }).barbeiroIds.length, 3);
});

test("férias viram um bloqueio por dia, na virada do mês também", () => {
  const { dias } = conferirBloqueio({
    ...base,
    primeiroDia: "2027-01-30",
    ultimoDia: "2027-02-02",
  });
  assert.deepEqual(dias, ["2027-01-30", "2027-01-31", "2027-02-01", "2027-02-02"]);
});

test("recusa dados incompletos ou trocados", () => {
  const recusa = (mudancas) => assert.ok(conferirBloqueio({ ...base, ...mudancas }).erro);
  recusa({ primeiroDia: "" });
  recusa({ ultimoDia: "2027-01-04" });
  recusa({ ultimoDia: "2027-12-31" });
  recusa({ inicio: "14:00" });
  recusa({ inicio: "15:00", fim: "14:00" });
  recusa({ barbeiroId: "ninguem" });
});
