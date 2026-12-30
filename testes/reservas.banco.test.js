// Testes que gravam em um banco descartável (testes/apoio/banco.js).
import assert from "node:assert/strict";
import { test } from "node:test";
import { barbearia } from "../dados/barbearia.js";
import { consultar } from "../lib/banco.js";
import { criarBloqueio } from "../lib/bloqueios.js";
import { agoraNaBarbearia, somarDias } from "../lib/horarios.js";
import {
  buscarAgenda,
  buscarOcupados,
  cancelarPeloDono,
  cancelarReserva,
  criarReserva,
  regrasDoDono,
} from "../lib/reservas.js";
import { usarBancoDeTeste } from "./apoio/banco.js";

usarBancoDeTeste();

const hoje = agoraNaBarbearia(barbearia.fusoHorario).data;
const dia = somarDias(hoje, 5);
const pedido = {
  servicoId: "corte-classico",
  barbeiroId: "rafael",
  data: dia,
  hora: "10:00",
  nome: "Ana",
  telefone: "11912345678",
};
const outroTelefone = (i) => `119${String(i).padStart(8, "0")}`;

test("grava a reserva e ocupa o horário", async () => {
  const { codigo } = await criarReserva(pedido);
  const [reserva] = await buscarAgenda(dia, dia);
  assert.equal(reserva.codigo, codigo);
  assert.deepEqual([reserva.inicio, reserva.fim], ["10:00", "10:30"]);
});

test("de várias tentativas no mesmo horário, só uma passa", async () => {
  const respostas = await Promise.all(
    Array.from({ length: 12 }, (_, i) => criarReserva({ ...pedido, telefone: outroTelefone(i) })),
  );
  assert.equal(respostas.filter((r) => r.codigo).length, 1);
  assert.equal(respostas.filter((r) => r.erro === "ocupado").length, 11);
});

test("o banco recusa um choque mesmo sem a conferência do site", async () => {
  await criarReserva(pedido);
  const copiar = `INSERT INTO reservas (barbeiro_id, servico_id, servico_nome, preco_centavos,
                                        inicio, fim, cliente_nome, cliente_telefone)
                  SELECT barbeiro_id, servico_id, servico_nome, preco_centavos,
                         inicio + interval '15 min', fim + interval '15 min', 'Bia', ''
                    FROM reservas`;
  await assert.rejects(consultar(copiar), { code: "23P01" });
});

test("não reserva em horário bloqueado, e o cancelamento libera o horário", async () => {
  await criarBloqueio({
    barbeiroIds: ["rafael", "bruno"],
    dias: [dia],
    inicio: "09:00",
    fim: "12:00",
    motivo: "",
  });
  assert.deepEqual(await criarReserva(pedido), { erro: "ocupado" });

  const tarde = { ...pedido, hora: "14:00" };
  const { codigo } = await criarReserva(tarde);
  assert.ok(await cancelarPeloDono(codigo));
  assert.ok((await criarReserva(tarde)).codigo);
});

test("bloqueio e reserva ao mesmo tempo: a reserva nunca entra depois do bloqueio", async () => {
  // Um bloqueio que começou antes segura o barbeiro até terminar de gravar.
  const { emTransacao } = await import("../lib/banco.js");
  const { travarBarbeiros } = await import("../lib/travas.js");
  let reserva;
  await emTransacao(async (consultarAqui) => {
    await travarBarbeiros(consultarAqui, ["rafael"]);
    reserva = criarReserva(pedido);
    await new Promise((seguir) => setTimeout(seguir, 100));
    await consultarAqui(
      `INSERT INTO bloqueios (grupo, barbeiro_id, inicio, fim)
       VALUES (gen_random_uuid(), 'rafael', $1::timestamp AT TIME ZONE $2,
               $1::timestamp AT TIME ZONE $2 + interval '10 hours')`,
      [`${dia} 09:00`, barbearia.fusoHorario],
    );
  });
  assert.deepEqual(await reserva, { erro: "ocupado" });
});

test("cada telefone pode ter 3 reservas futuras; cancelar abre espaço", async () => {
  const codigos = [];
  for (const hora of ["10:00", "11:00", "12:00"]) {
    codigos.push((await criarReserva({ ...pedido, hora })).codigo);
  }
  assert.deepEqual(await criarReserva({ ...pedido, hora: "13:00" }), { erro: "limite" });

  await cancelarReserva(codigos[0], "");
  assert.ok((await criarReserva({ ...pedido, hora: "13:00" })).codigo);
});

test("o limite vale também para pedidos simultâneos e barbeiros diferentes", async () => {
  const pedidos = ["rafael", "bruno", "diego"].flatMap((barbeiroId) =>
    ["10:00", "11:00", "12:00"].map((hora) => criarReserva({ ...pedido, barbeiroId, hora })),
  );
  const respostas = await Promise.all(pedidos);
  assert.equal(respostas.filter((r) => r.codigo).length, 3);
});

test("o limite vale para a conta, mesmo trocando o telefone", async () => {
  const { rows } = await consultar(
    `INSERT INTO clientes (nome, telefone, email, senha, termos_versao)
     VALUES ('Ana', '', 'ana@example.com', '', '') RETURNING id`,
  );
  const comConta = (i) =>
    criarReserva({
      ...pedido,
      hora: `1${i}:00`,
      telefone: outroTelefone(i),
      clienteId: rows[0].id,
    });
  for (const i of [0, 1, 2]) assert.ok((await comConta(i)).codigo);
  assert.deepEqual(await comConta(3), { erro: "limite" });
});

test("o dono não tem limite de reservas", async () => {
  for (const hora of ["10:00", "11:00", "12:00", "13:00"]) {
    assert.ok((await criarReserva({ ...pedido, hora, telefone: "", regras: regrasDoDono })).codigo);
  }
});

test("com 'qualquer barbeiro', passa para outro se o primeiro foi ocupado", async () => {
  await criarReserva(pedido);
  const { codigo } = await criarReserva({
    ...pedido,
    telefone: outroTelefone(1),
    qualquerBarbeiro: true,
  });
  const reserva = (await buscarAgenda(dia, dia)).find((r) => r.codigo === codigo);
  assert.notEqual(reserva.barbeiroId, "rafael");
});

test("quem escolheu o barbeiro não é passado para outro", async () => {
  await criarReserva(pedido);
  assert.deepEqual(await criarReserva({ ...pedido, telefone: outroTelefone(1) }), {
    erro: "ocupado",
  });
});

test("cliente cancela até 2 horas antes; o dono, a qualquer momento", async () => {
  const { codigo } = await criarReserva(pedido);
  await consultar(
    "UPDATE reservas SET inicio = now() + interval '119 min', fim = now() + interval '3 hours'",
  );
  assert.equal(await cancelarReserva(codigo, "atrasei"), false);
  assert.equal(await cancelarPeloDono(codigo), true);
});

test("buscarOcupados diz o que é reserva e o que é bloqueio", async () => {
  await criarReserva(pedido);
  await criarBloqueio({
    barbeiroIds: ["rafael"],
    dias: [dia],
    inicio: "15:00",
    fim: "16:00",
    motivo: "",
  });
  const tipos = (await buscarOcupados(dia)).map((o) => [o.inicio, o.bloqueio]);
  assert.deepEqual(tipos, [
    ["10:00", false],
    ["15:00", true],
  ]);
});
