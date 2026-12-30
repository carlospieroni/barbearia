// A ação que o formulário de agendamento chama.
import assert from "node:assert/strict";
import { beforeEach, test } from "node:test";
import { barbearia } from "../dados/barbearia.js";
import { agoraNaBarbearia, somarDias } from "../lib/horarios.js";
import { usarBancoDeTeste } from "./apoio/banco.js";
import { formulario, navegador, redirecionamentoDe } from "./apoio/next.js";

const { reservar } = await import("../app/acoes.js");

usarBancoDeTeste();
beforeEach(() => navegador.cookies.clear());

const pedido = {
  servico: "barba",
  corte: "",
  barbeiro: "bruno",
  barbeiroEscolhido: "bruno",
  data: somarDias(agoraNaBarbearia(barbearia.fusoHorario).data, 5),
  hora: "10:00",
  nome: "Ana",
  telefone: "+55 11 91234-5678",
};
const enviar = (mudancas) => reservar({}, formulario({ ...pedido, ...mudancas }));

test("horário ocupado: volta para o mesmo barbeiro e o mesmo dia", async () => {
  assert.match(await redirecionamentoDe(() => enviar()), /^\/reserva\//);
  const { voltarPara } = await enviar({ telefone: "11987654321" });
  const busca = new URL(voltarPara, "http://localhost").searchParams;
  assert.deepEqual([busca.get("barbeiro"), busca.get("data")], ["bruno", pedido.data]);
});

test("com 'qualquer barbeiro', reserva com outro que esteja livre", async () => {
  await redirecionamentoDe(() => enviar());
  const mudancas = { telefone: "11987654321", barbeiroEscolhido: "" };
  assert.match(await redirecionamentoDe(() => enviar(mudancas)), /^\/reserva\//);
});

test("o mesmo IP faz no máximo 20 tentativas por hora", async () => {
  navegador.ip = "192.0.2.50";
  for (let i = 0; i < 20; i++) await enviar({ hora: "03:00" });
  assert.match((await enviar({ hora: "03:00" })).erro, /pouco tempo/);
});
