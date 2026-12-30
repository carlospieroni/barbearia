import assert from "node:assert/strict";
import { test } from "node:test";
import { codigoConfere, criarCodigo } from "../lib/linksDaConta.js";

process.env.SESSAO_SEGREDO = "segredo-so-para-o-teste";
const conta = { id: "a1", email: "ana@example.com", senha: "resumo-antigo" };
const HORA = 60 * 60 * 1000;

test("o link de senha vale por 1 hora", () => {
  const codigo = criarCodigo("senha", conta, 0);
  assert.ok(codigoConfere("senha", conta, codigo, HORA - 1));
  assert.ok(!codigoConfere("senha", conta, codigo, HORA));
});

test("depois de trocar a senha, o link antigo não serve", () => {
  const codigo = criarCodigo("senha", conta, 0);
  assert.ok(!codigoConfere("senha", { ...conta, senha: "resumo-novo" }, codigo, 1));
});

test("link de confirmar não troca senha, e link alterado não vale", () => {
  const codigo = criarCodigo("confirmar", conta, 0);
  assert.ok(!codigoConfere("senha", conta, codigo, 1));
  assert.ok(!codigoConfere("confirmar", conta, codigo.replace(".", ".9"), 1));
  assert.ok(!codigoConfere("confirmar", conta, "", 1));
});
