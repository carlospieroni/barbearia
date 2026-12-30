import assert from "node:assert/strict";
import { test } from "node:test";
import {
  formatarDiaPerto,
  formatarDias,
  formatarEnquantoDigita,
  formatarPeriodo,
} from "../lib/formatar.js";
import { horarioDeFuncionamento, proximoHorario } from "../lib/horarios.js";

const ana = {
  id: "ana",
  dias: [2, 3],
  expediente: { inicio: "09:00", fim: "12:00" },
};
const caio = {
  id: "caio",
  dias: [3],
  expediente: { inicio: "10:00", fim: "18:00" },
};
const regras = { intervaloMin: 15, antecedenciaMinimaMin: 60, antecedenciaMaximaDias: 7 };

test("o próximo horário pula o que já passou e o que está ocupado", () => {
  // 2027-01-05 é terça-feira.
  const pedido = {
    barbeiros: [ana],
    duracaoMin: 30,
    ocupados: [{ barbeiroId: "ana", data: "2027-01-05", inicio: "11:00", fim: "11:30" }],
    regras,
  };
  assert.deepEqual(proximoHorario({ ...pedido, agora: { data: "2027-01-05", hora: "09:50" } }), {
    data: "2027-01-05",
    hora: "11:30",
    barbeiroId: "ana",
  });
  assert.deepEqual(proximoHorario({ ...pedido, agora: { data: "2027-01-05", hora: "15:00" } }), {
    data: "2027-01-06",
    hora: "09:00",
    barbeiroId: "ana",
  });
});

test("sem barbeiro, não há próximo horário", () => {
  const agora = { data: "2027-01-05", hora: "09:00" };
  assert.equal(
    proximoHorario({ barbeiros: [], duracaoMin: 30, ocupados: [], agora, regras }),
    null,
  );
});

test("o funcionamento junta os expedientes do dia", () => {
  assert.deepEqual(horarioDeFuncionamento([ana, caio]), [
    { dia: 2, abre: "09:00", fecha: "12:00" },
    { dia: 3, abre: "09:00", fecha: "18:00" },
  ]);
});

test("os dias viram texto", () => {
  assert.equal(formatarDias([6, 2, 3, 4, 5]), "terça a sábado");
  assert.equal(formatarDias([1, 3, 5]), "segunda, quarta e sexta");
  assert.equal(formatarDiaPerto("2027-01-05", "2027-01-05"), "hoje");
  assert.equal(formatarDiaPerto("2027-01-06", "2027-01-05"), "amanhã");
});

test("o telefone ganha parênteses e traço enquanto é digitado", () => {
  assert.equal(formatarEnquantoDigita("11"), "11");
  assert.equal(formatarEnquantoDigita("(11) 9"), "(11) 9");
  assert.equal(formatarEnquantoDigita("1133334444"), "(11) 3333-4444");
  assert.equal(formatarEnquantoDigita("11912345678"), "(11) 91234-5678");
  assert.equal(formatarEnquantoDigita("+55 11 91234-5678"), "(11) 91234-5678");
});

test("o período da agenda vira texto", () => {
  assert.equal(formatarPeriodo("2027-01-03", "2027-01-09"), "3 a 9 de janeiro");
  assert.equal(formatarPeriodo("2026-12-27", "2027-01-02"), "27 de dezembro a 2 de janeiro");
  assert.equal(formatarPeriodo("2027-01-05", "2027-01-05"), "terça-feira, 5 de janeiro");
});
