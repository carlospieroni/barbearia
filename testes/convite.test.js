import assert from "node:assert/strict";
import { test } from "node:test";
import { montarConvite } from "../lib/convite.js";

const dados = {
  uid: "abc@site-da-barbearia",
  cancelado: false,
  inicio: "20270105T180000Z",
  fim: "20270105T183000Z",
  agora: "20270104T120000Z",
  titulo: "Barba - Ana, a cliente; nova",
  descricao: "Linha 1\nLinha 2",
  organizador: "site@example.com",
  convidado: "rafael@example.com",
};

test("convite novo e cancelamento usam o mesmo uid", () => {
  const novo = montarConvite(dados);
  const cancelado = montarConvite({ ...dados, cancelado: true });
  assert.match(novo, /METHOD:REQUEST\r\n/);
  assert.match(novo, /SEQUENCE:0\r\n/);
  assert.match(cancelado, /METHOD:CANCEL\r\n/);
  assert.match(cancelado, /SEQUENCE:1\r\n/);
  assert.match(cancelado, /STATUS:CANCELLED\r\n/);
  for (const convite of [novo, cancelado]) assert.match(convite, /UID:abc@site-da-barbearia\r\n/);
});

test("protege os caracteres especiais", () => {
  const convite = montarConvite(dados);
  assert.ok(convite.includes("SUMMARY:Barba - Ana\\, a cliente\\; nova\r\n"));
  assert.ok(convite.includes("DESCRIPTION:Linha 1\\nLinha 2\r\n"));
});

test("nenhuma linha passa de 75 bytes", () => {
  const titulo = "ção ".repeat(60);
  const convite = montarConvite({ ...dados, titulo });
  for (const linha of convite.split("\r\n")) assert.ok(Buffer.byteLength(linha) <= 75);
  assert.ok(convite.replaceAll("\r\n ", "").includes(titulo));
});
