import assert from "node:assert/strict";
import { test } from "node:test";
import { barbeiros, regrasDaAgenda as regras } from "../dados/barbearia.js";
import { conferirBarbeiro, conferirServico, paraCentavos } from "../lib/cadastro.js";
import { horariosDoBarbeiro } from "../lib/horarios.js";

test("o preço digitado vira centavos", () => {
  assert.equal(paraCentavos("45"), 4500);
  assert.equal(paraCentavos("45,5"), 4550);
  assert.equal(paraCentavos("R$ 45,90"), 4590);
  assert.equal(paraCentavos("19.99"), 1999);
  for (const errado of ["", "abc", "-5", "1.200,00", "45,999"]) {
    assert.equal(paraCentavos(errado), null);
  }
});

test("recusa serviço incompleto", () => {
  const certo = { nome: "Sobrancelha", preco: "20", duracao: "15", ativo: true };
  assert.equal(conferirServico(certo).precoCentavos, 2000);
  assert.ok(conferirServico({ ...certo, nome: " " }).erro);
  assert.ok(conferirServico({ ...certo, duracao: "" }).erro);
  assert.ok(conferirServico({ ...certo, duracao: "7.5" }).erro);
});

const barbeiro = {
  nome: "Ana",
  email: "ana@example.com",
  cor: "#7e22ce",
  dias: ["6", "2"],
  chega: "09:00",
  sai: "18:00",
  almocoInicio: "12:00",
  almocoFim: "13:00",
  ativo: true,
};

test("confere o cadastro do barbeiro", () => {
  assert.deepEqual(conferirBarbeiro(barbeiro).dias, [2, 6]);
  const recusa = (mudancas) => assert.ok(conferirBarbeiro({ ...barbeiro, ...mudancas }).erro);
  recusa({ email: "ana" });
  recusa({ cor: "red" });
  recusa({ dias: [] });
  recusa({ dias: ["7"] });
  recusa({ sai: "08:00" });
  recusa({ almocoFim: "" });
  recusa({ almocoInicio: "08:00" });
});

test("sem almoço, o meio-dia fica livre", () => {
  assert.equal(
    conferirBarbeiro({ ...barbeiro, almocoInicio: "", almocoFim: "" }).almocoInicio,
    null,
  );
  const horas = horariosDoBarbeiro({
    barbeiro: { ...barbeiros[0], almoco: null },
    data: "2027-01-05",
    duracaoMin: 30,
    ocupados: [],
    agora: { data: "2027-01-04", hora: "08:00" },
    regras,
  });
  assert.ok(horas.includes("12:00"));
});
