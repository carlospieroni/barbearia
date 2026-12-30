import { randomUUID } from "node:crypto";
import { barbearia } from "../dados/barbearia.js";
import { consultar, emTransacao } from "./banco.js";
import { limparTexto } from "./formatar.js";
import { dataValida, somarDias } from "./horarios.js";
import { travarBarbeiros } from "./travas.js";

const fuso = barbearia.fusoHorario;
const MAXIMO_DE_DIAS = 60;
const FORMATO_DA_HORA = /^([01]\d|2[0-3]):[0-5]\d$/;

// Bloqueios entre duas datas, incluindo as duas.
// Dentro de uma transação, passe o "consultar" dela em consultarAqui.
export async function buscarBloqueios(primeiroDia, ultimoDia, consultarAqui = consultar) {
  const { rows } = await consultarAqui(
    `SELECT codigo,
            grupo,
            barbeiro_id AS "barbeiroId",
            motivo,
            to_char(inicio AT TIME ZONE $3, 'YYYY-MM-DD') AS data,
            to_char(inicio AT TIME ZONE $3, 'HH24:MI') AS inicio,
            to_char(fim AT TIME ZONE $3, 'HH24:MI') AS fim
       FROM bloqueios
      WHERE inicio >= $1::date::timestamp AT TIME ZONE $3
        AND inicio < ($2::date + 1)::timestamp AT TIME ZONE $3
      ORDER BY bloqueios.inicio`,
    [primeiroDia, ultimoDia, fuso],
  );
  return rows;
}

// Confere o formulário. Devolve { erro } ou { barbeiroIds, dias, inicio, fim, motivo }.
// Sem barbeiro escolhido, vale para todos. Sem horário, vale para o dia inteiro.
export function conferirBloqueio(dados, barbeiros) {
  const { barbeiroId, primeiroDia, ultimoDia, inicio, fim, motivo } = dados;
  const barbeiroIds = barbeiros.map((b) => b.id).filter((id) => !barbeiroId || id === barbeiroId);
  if (barbeiroIds.length === 0) return { erro: "Escolha um barbeiro da lista." };

  const ultimo = ultimoDia || primeiroDia;
  if (!dataValida(primeiroDia) || !dataValida(ultimo)) return { erro: "Informe o dia." };
  if (ultimo < primeiroDia) return { erro: "O último dia não pode ser antes do primeiro." };

  if (Boolean(inicio) !== Boolean(fim)) {
    return { erro: "Informe os dois horários ou deixe os dois vazios." };
  }
  if (inicio) {
    if (!FORMATO_DA_HORA.test(inicio) || !FORMATO_DA_HORA.test(fim)) {
      return { erro: "Informe os horários no formato 14:30." };
    }
    if (fim <= inicio) return { erro: "O fim precisa ser depois do início." };
  }

  const dias = [];
  for (let dia = primeiroDia; dia <= ultimo; dia = somarDias(dia, 1)) {
    dias.push(dia);
    if (dias.length > MAXIMO_DE_DIAS) {
      return { erro: `Bloqueie no máximo ${MAXIMO_DE_DIAS} dias de cada vez.` };
    }
  }

  return {
    barbeiroIds,
    dias,
    inicio: inicio || "00:00",
    fim: fim || "23:59",
    motivo: limparTexto(motivo).slice(0, 60),
  };
}

export async function criarBloqueio({ barbeiroIds, dias, inicio, fim, motivo }) {
  await emTransacao(async (consultarAqui) => {
    // Espera terminar a reserva que alguém esteja gravando com esses barbeiros.
    await travarBarbeiros(consultarAqui, barbeiroIds);
    await consultarAqui(
      `INSERT INTO bloqueios (grupo, barbeiro_id, inicio, fim, motivo)
       SELECT $1, barbeiro, (dia + $4::time) AT TIME ZONE $6, (dia + $5::time) AT TIME ZONE $6, $7
         FROM unnest($2::text[]) AS barbeiro, unnest($3::date[]) AS dia`,
      [randomUUID(), barbeiroIds, dias, inicio, fim, fuso, motivo],
    );
  });
}

// Remove um dia só ou, com tudo = true, todos os que foram criados juntos.
export async function removerBloqueio(codigo, tudo) {
  await consultar(
    `DELETE FROM bloqueios
      WHERE codigo::text = $1
         OR ($2 AND grupo = (SELECT grupo FROM bloqueios WHERE codigo::text = $1))`,
    [codigo, tudo],
  );
}
