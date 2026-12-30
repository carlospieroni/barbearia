// Rode com: npm test
import assert from "node:assert/strict";
import { test } from "node:test";
import { barbeiros, regrasDaAgenda as regras } from "../dados/barbearia.js";
import {
  agoraNaBarbearia,
  dataValida,
  horariosDoBarbeiro,
  horariosLivres,
  somarDias,
} from "../lib/horarios.js";

const [rafael, bruno, diego] = barbeiros;
const agora = { data: "2027-01-04", hora: "08:00" }; // segunda-feira
const terca = "2027-01-05";
const base = { data: terca, duracaoMin: 30, ocupados: [], agora, regras };

test("respeita expediente e almoço", () => {
  const horas = horariosDoBarbeiro({ ...base, barbeiro: rafael });
  assert.equal(horas[0], "09:00");
  assert.equal(horas.at(-1), "17:30");
  assert.ok(horas.includes("11:30"));
  assert.ok(!horas.includes("11:45"));
  assert.ok(!horas.includes("12:30"));
  assert.ok(horas.includes("13:00"));
});

test("só oferece se o serviço inteiro couber (exemplo do documento)", () => {
  const ocupados = [{ barbeiroId: "rafael", data: terca, inicio: "09:00", fim: "11:00" }];
  const manha = (duracaoMin) =>
    horariosDoBarbeiro({ ...base, barbeiro: rafael, duracaoMin, ocupados }).filter(
      (hora) => hora < "12:00",
    );
  assert.deepEqual(manha(60), ["11:00"]);
  assert.deepEqual(manha(30), ["11:00", "11:15", "11:30"]);
});

test("a reserva de um barbeiro não ocupa o outro", () => {
  const ocupados = [{ barbeiroId: "bruno", data: terca, inicio: "10:00", fim: "11:00" }];
  assert.ok(horariosDoBarbeiro({ ...base, barbeiro: rafael, ocupados }).includes("10:00"));
  assert.ok(!horariosDoBarbeiro({ ...base, barbeiro: bruno, ocupados }).includes("10:00"));
});

test("não oferece dia de folga", () => {
  assert.deepEqual(horariosDoBarbeiro({ ...base, barbeiro: diego }), []);
  assert.deepEqual(horariosLivres({ ...base, barbeiros, data: "2027-01-10" }), []); // domingo
});

test("exige 1 hora de antecedência", () => {
  const hoje = { data: terca, hora: "09:10" };
  const horas = horariosDoBarbeiro({ ...base, barbeiro: rafael, agora: hoje });
  assert.equal(horas[0], "10:15");
});

test("aceita até 30 dias à frente e recusa o passado", () => {
  const em = (data) =>
    horariosDoBarbeiro({ ...base, barbeiro: rafael, data, agora: { data: terca, hora: "08:00" } });
  assert.ok(em(somarDias(terca, 30)).length > 0); // quinta-feira
  assert.deepEqual(em(somarDias(terca, 31)), []); // sexta-feira
  assert.deepEqual(em("2027-01-02"), []);
});

test("qualquer barbeiro: escolhe quem tem menos reservas no dia", () => {
  const ocupados = [{ barbeiroId: "rafael", data: terca, inicio: "15:00", fim: "15:30" }];
  const horarios = horariosLivres({ ...base, barbeiros, ocupados });
  const barbeiroDas = (hora) => horarios.find((h) => h.hora === hora)?.barbeiroId;
  assert.equal(barbeiroDas("10:00"), "bruno");
  assert.equal(barbeiroDas("09:00"), "rafael"); // Bruno ainda não chegou
});

test("qualquer barbeiro: bloqueio não conta como reserva", () => {
  const ocupados = [
    { barbeiroId: "rafael", data: terca, inicio: "16:00", fim: "16:15", bloqueio: true },
    { barbeiroId: "rafael", data: terca, inicio: "17:00", fim: "17:15", bloqueio: true },
    { barbeiroId: "bruno", data: terca, inicio: "15:00", fim: "15:30", bloqueio: false },
  ];
  const horarios = horariosLivres({ ...base, barbeiros, ocupados });
  assert.equal(horarios.find((h) => h.hora === "10:00").barbeiroId, "rafael");
  assert.equal(horarios.find((h) => h.hora === "16:00").barbeiroId, "bruno");
});

test("usa o fuso da barbearia, mesmo na virada do dia", () => {
  const instante = new Date("2027-01-06T02:30:00Z");
  assert.deepEqual(agoraNaBarbearia("America/Sao_Paulo", instante), {
    data: "2027-01-05",
    hora: "23:30",
  });
});

test("reconhece datas que não existem", () => {
  assert.ok(dataValida("2027-02-28"));
  assert.ok(!dataValida("2027-02-30"));
  assert.ok(!dataValida("2027-13-01"));
  assert.ok(!dataValida("0000-01-01"));
  assert.ok(!dataValida("amanhã"));
  assert.ok(!dataValida(undefined));
});
