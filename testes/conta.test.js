import assert from "node:assert/strict";
import { test } from "node:test";
import { conferirConta } from "../lib/conta.js";
import { conferirCliente } from "../lib/reservas.js";

const certa = {
  nome: "Ana Souza",
  telefone: "(11) 91234-5678",
  email: " Ana@Example.com ",
  senha: "cadeira-azul",
  senhaDeNovo: "cadeira-azul",
  aceitou: true,
};

test("o e-mail é guardado sem espaços e em minúsculas", () => {
  const conta = conferirConta(certa);
  assert.equal(conta.email, "ana@example.com");
  assert.equal(conta.telefone, "11912345678");
});

test("recusa cadastro incompleto ou sem aceitar os termos", () => {
  const recusa = (mudancas) => assert.ok(conferirConta({ ...certa, ...mudancas }).erro);
  recusa({ email: "ana" });
  recusa({ senha: "curta", senhaDeNovo: "curta" });
  recusa({ senhaDeNovo: "outra-senha" });
  recusa({ aceitou: false });
  recusa({ telefone: "123" });
});

test("aceita telefone com +55 e tira caracteres invisíveis", () => {
  assert.equal(
    conferirCliente({ nome: "Ana", telefone: "+55 11 91234-5678" }).telefone,
    "11912345678",
  );
  assert.equal(
    conferirCliente({ nome: "Ana\u0000 Souza", telefone: "1133334444" }).nome,
    "Ana Souza",
  );
  assert.equal(
    conferirCliente({ nome: "Bia", telefone: "(55) 99123-4567" }).telefone,
    "55991234567",
  ); // DDD 55
});
