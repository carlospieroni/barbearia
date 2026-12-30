// E-mails: o que acontece quando o envio falha. Nenhum e-mail sai de verdade.
import assert from "node:assert/strict";
import { beforeEach, mock, test } from "node:test";
import { barbearia } from "../dados/barbearia.js";
import { avisarReserva, buscarAvisosPendentes, reenviarAviso } from "../lib/avisos.js";
import { consultar } from "../lib/banco.js";
import { agoraNaBarbearia, somarDias } from "../lib/horarios.js";
import { criarReserva } from "../lib/reservas.js";
import { usarBancoDeTeste } from "./apoio/banco.js";

usarBancoDeTeste();
process.env.RESEND_API_KEY = "chave-de-teste";
delete process.env.EMAIL_DE_TESTE;

let enviados;
let resendFunciona;
mock.method(console, "error", () => {});
mock.method(globalThis, "fetch", async (endereco, opcoes) => {
  if (resendFunciona) {
    enviados.push({ ...JSON.parse(opcoes.body), chave: opcoes.headers["Idempotency-Key"] });
    return new Response("{}");
  }
  return new Response("fora do ar", { status: 500 });
});
beforeEach(() => {
  enviados = [];
  resendFunciona = true;
});

async function reservar() {
  const { codigo } = await criarReserva({
    servicoId: "barba",
    barbeiroId: "rafael",
    data: somarDias(agoraNaBarbearia(barbearia.fusoHorario).data, 5),
    hora: "10:00",
    nome: "Ana",
    telefone: "11912345678",
  });
  return codigo;
}

test("aviso enviado não fica pendente", async () => {
  await avisarReserva(await reservar());
  assert.equal(enviados.length, 1);
  assert.equal(enviados[0].to, "rafael@example.com");
  assert.deepEqual(await buscarAvisosPendentes(), []);
});

test("aviso que falhou aparece no painel e some depois de reenviado", async () => {
  resendFunciona = false;
  const codigo = await reservar();
  await avisarReserva(codigo);
  const [pendente] = await buscarAvisosPendentes();
  assert.deepEqual([pendente.codigo, pendente.quem], [codigo, "barbeiro"]);

  assert.equal(await reenviarAviso(codigo, "barbeiro"), false);
  assert.equal((await buscarAvisosPendentes()).length, 1);

  resendFunciona = true;
  assert.equal(await reenviarAviso(codigo, "barbeiro"), true);
  assert.deepEqual(await buscarAvisosPendentes(), []);
});

test("só reenvia o que está pendente", async () => {
  const codigo = await reservar();
  await avisarReserva(codigo);
  assert.equal(await reenviarAviso(codigo, "barbeiro"), false);
  assert.equal(enviados.length, 1);
});

test("aviso interrompido no meio aparece depois de 2 minutos", async () => {
  const codigo = await reservar();
  const gravar = (ha) =>
    consultar(
      `INSERT INTO avisos_pendentes (reserva, quem, tentado_em)
       VALUES ($1, 'barbeiro', now() - $2::interval)
       ON CONFLICT (reserva, quem) DO UPDATE SET tentado_em = EXCLUDED.tentado_em`,
      [codigo, ha],
    );
  await gravar("10 seconds");
  assert.deepEqual(await buscarAvisosPendentes(), []);
  await gravar("3 minutes");
  assert.equal((await buscarAvisosPendentes()).length, 1);
});

test("antes de rodar npm run banco, o e-mail sai mesmo sem a tabela nova", async () => {
  await consultar("ALTER TABLE avisos_pendentes RENAME TO avisos_fora");
  try {
    await avisarReserva(await reservar());
    assert.equal(enviados.length, 1);
    assert.deepEqual(await buscarAvisosPendentes(), []);
  } finally {
    await consultar("ALTER TABLE avisos_fora RENAME TO avisos_pendentes");
  }
});
