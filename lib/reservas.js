import { barbearia, regrasDaAgenda } from "../dados/barbearia.js";
import { acharCorte } from "../dados/cortes.js";
import { consultar, emTransacao } from "./banco.js";
import { buscarBloqueios } from "./bloqueios.js";
import { buscarCadastro } from "./cadastro.js";
import { limparTelefone, limparTexto } from "./formatar.js";
import { agoraNaBarbearia, dataValida, horariosDoBarbeiro } from "./horarios.js";
import { travarBarbeiros, travarCliente } from "./travas.js";

const fuso = barbearia.fusoHorario;
const CHOQUE_DE_HORARIO = "23P01"; // código do Postgres para a regra "sem_choque"
const FORMATO_DO_CODIGO = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;

// Reservas ativas e bloqueios entre duas datas, no formato que lib/horarios.js espera.
// Dentro de uma transação, passe o "consultar" dela em consultarAqui.
export async function buscarOcupados(
  primeiroDia,
  ultimoDia = primeiroDia,
  consultarAqui = consultar,
) {
  const { rows } = await consultarAqui(
    `SELECT barbeiro_id AS "barbeiroId",
            to_char(inicio AT TIME ZONE $2, 'YYYY-MM-DD') AS data,
            to_char(inicio AT TIME ZONE $2, 'HH24:MI') AS inicio,
            to_char(fim AT TIME ZONE $2, 'HH24:MI') AS fim,
            false AS bloqueio
       FROM reservas
      WHERE cancelada_em IS NULL
        AND inicio >= $1::date::timestamp AT TIME ZONE $2
        AND inicio < ($3::date + 1)::timestamp AT TIME ZONE $2`,
    [primeiroDia, fuso, ultimoDia],
  );
  const bloqueios = await buscarBloqueios(primeiroDia, ultimoDia, consultarAqui);
  return [...rows, ...bloqueios.map((b) => ({ ...b, bloqueio: true }))];
}

// O dono pode marcar quem já chegou, com mais antecedência e sem limite de reservas.
export const regrasDoDono = {
  ...regrasDaAgenda,
  antecedenciaMinimaMin: -24 * 60,
  antecedenciaMaximaDias: 180,
  maximoDeReservas: null,
};

export function conferirCliente({ nome, telefone, telefoneObrigatorio = true }) {
  const nomeLimpo = limparTexto(nome);
  if (nomeLimpo.length < 2 || nomeLimpo.length > 80) {
    return { erro: "Informe o seu nome." };
  }

  // Aceita "(11) 91234-5678" e guarda só os números.
  const numeros = limparTelefone(telefone);
  const vazioPermitido = numeros === "" && !telefoneObrigatorio;
  if (!vazioPermitido && !/^[1-9]\d{9,10}$/.test(numeros)) {
    return { erro: "Informe o telefone com DDD, por exemplo (11) 91234-5678." };
  }
  return { nome: nomeLimpo, telefone: numeros };
}

// Grava a reserva. Devolve { codigo } ou { erro }: "ocupado", se o horário não
// está livre, ou "limite", se a pessoa já tem reservas demais.
// Com qualquerBarbeiro, tenta os outros se o barbeiroId não estiver livre.
export async function criarReserva({ barbeiroId, qualquerBarbeiro = false, ...pedido }) {
  const { servicos, barbeiros } = await buscarCadastro();
  const servico = servicos.find((s) => s.id === pedido.servicoId);
  const escolhido = barbeiros.find((b) => b.id === barbeiroId);
  if (!servico || !escolhido || !dataValida(pedido.data)) return { erro: "ocupado" };

  const outros = qualquerBarbeiro ? barbeiros.filter((b) => b !== escolhido) : [];
  for (const barbeiro of [escolhido, ...outros]) {
    const resposta = await reservarCom(barbeiro, servico, pedido);
    if (resposta.erro !== "ocupado") return resposta;
  }
  return { erro: "ocupado" };
}

async function reservarCom(
  barbeiro,
  servico,
  { corteId, data, hora, nome, telefone, clienteId = null, regras = regrasDaAgenda },
) {
  try {
    return await emTransacao(async (consultarAqui) => {
      // Daqui até o fim, ninguém mais reserva nem bloqueia este barbeiro.
      await travarBarbeiros(consultarAqui, [barbeiro.id]);

      // Confere todas as regras de novo: os dados que chegam podem ter sido alterados.
      const livres = horariosDoBarbeiro({
        barbeiro,
        data,
        duracaoMin: servico.duracaoMin,
        ocupados: await buscarOcupados(data, data, consultarAqui),
        agora: agoraNaBarbearia(fuso),
        regras,
      });
      if (!livres.includes(hora)) return { erro: "ocupado" };

      if (regras.maximoDeReservas) {
        await travarCliente(consultarAqui, { clienteId, telefone });
        const total = await contarFuturas(consultarAqui, { clienteId, telefone });
        if (total >= regras.maximoDeReservas) return { erro: "limite" };
      }

      const { rows } = await consultarAqui(
        `INSERT INTO reservas (barbeiro_id, servico_id, servico_nome, preco_centavos,
                               inicio, fim, cliente_nome, cliente_telefone, corte_nome,
                               cliente_id)
         VALUES ($1, $2, $3, $4,
                 $5::timestamp AT TIME ZONE $6,
                 $5::timestamp AT TIME ZONE $6 + make_interval(mins => $7),
                 $8, $9, $10, $11)
         RETURNING codigo`,
        [
          barbeiro.id,
          servico.id,
          servico.nome,
          servico.precoCentavos,
          `${data} ${hora}`,
          fuso,
          servico.duracaoMin,
          nome,
          telefone,
          acharCorte(corteId, servico.id)?.nome ?? "",
          clienteId,
        ],
      );
      return { codigo: rows[0].codigo };
    });
  } catch (erro) {
    // A trava já evita o choque. Esta é a segunda proteção, feita pelo banco.
    if (erro.code === CHOQUE_DE_HORARIO) return { erro: "ocupado" };
    throw erro;
  }
}

// Reservas ativas que ainda vão acontecer, do mesmo telefone ou da mesma conta.
async function contarFuturas(consultarAqui, { clienteId, telefone }) {
  const { rows } = await consultarAqui(
    `SELECT count(*)::int AS total
       FROM reservas
      WHERE cancelada_em IS NULL
        AND inicio > now()
        AND (cliente_telefone = $1 OR cliente_id = $2)`,
    [telefone, clienteId],
  );
  return rows[0].total;
}

export async function buscarReserva(codigo) {
  if (!FORMATO_DO_CODIGO.test(codigo)) return null;

  const { rows } = await consultar(
    `SELECT codigo,
            barbeiro_id AS "barbeiroId",
            servico_id AS "servicoId",
            servico_nome AS "servicoNome",
            corte_nome AS "corteNome",
            preco_centavos AS "precoCentavos",
            to_char(inicio AT TIME ZONE $2, 'YYYY-MM-DD') AS data,
            to_char(inicio AT TIME ZONE $2, 'HH24:MI') AS hora,
            cancelada_em IS NOT NULL AS cancelada,
            inicio >= now() + make_interval(mins => $3) AS "podeCancelar"
       FROM reservas
      WHERE codigo = $1`,
    [codigo, fuso, regrasDaAgenda.cancelamentoAteMin],
  );
  return rows[0] ?? null;
}

export const TAMANHO_DO_MOTIVO = 200;

export function limparMotivo(motivo) {
  return limparTexto(motivo).slice(0, TAMANHO_DO_MOTIVO);
}

export async function cancelarReserva(codigo, motivo) {
  if (!FORMATO_DO_CODIGO.test(codigo)) return false;

  const { rowCount } = await consultar(
    `UPDATE reservas
        SET cancelada_em = now(),
            motivo_cancelamento = $3
      WHERE codigo = $1
        AND cancelada_em IS NULL
        AND inicio >= now() + make_interval(mins => $2)`,
    [codigo, regrasDaAgenda.cancelamentoAteMin, limparMotivo(motivo)],
  );
  return rowCount === 1;
}

// Dados para os e-mails do barbeiro e do cliente. O convite de agenda usa horários em UTC.
export async function buscarParaAviso(codigo) {
  const formatoUtc = `'YYYYMMDD"T"HH24MISS"Z"'`;
  const { rows } = await consultar(
    `SELECT barbeiro_id AS "barbeiroId",
            servico_nome AS "servicoNome",
            corte_nome AS "corteNome",
            preco_centavos AS "precoCentavos",
            cliente_nome AS "clienteNome",
            cliente_telefone AS "clienteTelefone",
            cancelada_em IS NOT NULL AS cancelada,
            motivo_cancelamento AS "motivoCancelamento",
            CASE WHEN clientes.email_confirmado_em IS NOT NULL
                 THEN clientes.email
            END AS "clienteEmail",
            to_char(inicio AT TIME ZONE $2, 'YYYY-MM-DD') AS data,
            to_char(inicio AT TIME ZONE $2, 'HH24:MI') AS hora,
            to_char(inicio AT TIME ZONE 'UTC', ${formatoUtc}) AS "inicioUtc",
            to_char(fim AT TIME ZONE 'UTC', ${formatoUtc}) AS "fimUtc",
            to_char(now() AT TIME ZONE 'UTC', ${formatoUtc}) AS "agoraUtc"
       FROM reservas
       LEFT JOIN clientes ON clientes.id = reservas.cliente_id
      WHERE codigo = $1`,
    [codigo, fuso],
  );
  return rows[0] ?? null;
}

export async function buscarReservasDaConta(clienteId) {
  const { rows } = await consultar(
    `SELECT codigo,
            barbeiro_id AS "barbeiroId",
            servico_id AS "servicoId",
            servico_nome AS "servicoNome",
            corte_nome AS "corteNome",
            to_char(inicio AT TIME ZONE $2, 'YYYY-MM-DD') AS data,
            to_char(inicio AT TIME ZONE $2, 'HH24:MI') AS hora,
            cancelada_em IS NOT NULL AS cancelada,
            fim < now() AS passou
       FROM reservas
      WHERE cliente_id = $1
      ORDER BY reservas.inicio DESC
      LIMIT 50`,
    [clienteId, fuso],
  );
  return rows;
}

export async function buscarAgenda(primeiroDia, ultimoDia) {
  const { rows } = await consultar(
    `SELECT codigo,
            barbeiro_id AS "barbeiroId",
            servico_nome AS "servicoNome",
            corte_nome AS "corteNome",
            preco_centavos AS "precoCentavos",
            cliente_nome AS "clienteNome",
            cliente_telefone AS "clienteTelefone",
            EXISTS (SELECT 1 FROM clientes
                     WHERE id = cliente_id AND email_confirmado_em IS NOT NULL) AS "temEmail",
            to_char(inicio AT TIME ZONE $3, 'YYYY-MM-DD') AS data,
            to_char(inicio AT TIME ZONE $3, 'HH24:MI') AS inicio,
            to_char(fim AT TIME ZONE $3, 'HH24:MI') AS fim
       FROM reservas
      WHERE cancelada_em IS NULL
        AND inicio >= $1::date::timestamp AT TIME ZONE $3
        AND inicio < ($2::date + 1)::timestamp AT TIME ZONE $3
      ORDER BY reservas.inicio`,
    [primeiroDia, ultimoDia, fuso],
  );
  return rows;
}

// Reservas canceladas que seriam entre duas datas, incluindo as duas.
export async function buscarCanceladas(primeiroDia, ultimoDia) {
  const { rows } = await consultar(
    `SELECT codigo,
            barbeiro_id AS "barbeiroId",
            servico_nome AS "servicoNome",
            corte_nome AS "corteNome",
            cliente_nome AS "clienteNome",
            cliente_telefone AS "clienteTelefone",
            motivo_cancelamento AS motivo,
            to_char(inicio AT TIME ZONE $3, 'YYYY-MM-DD') AS data,
            to_char(inicio AT TIME ZONE $3, 'HH24:MI') AS hora
       FROM reservas
      WHERE cancelada_em IS NOT NULL
        AND inicio >= $1::date::timestamp AT TIME ZONE $3
        AND inicio < ($2::date + 1)::timestamp AT TIME ZONE $3
      ORDER BY reservas.inicio, cancelada_em`,
    [primeiroDia, ultimoDia, fuso],
  );
  return rows;
}

// O dono pode cancelar a qualquer momento, sem o prazo de 2 horas.
export async function cancelarPeloDono(codigo) {
  if (!FORMATO_DO_CODIGO.test(codigo)) return false;

  const { rowCount } = await consultar(
    "UPDATE reservas SET cancelada_em = now() WHERE codigo = $1 AND cancelada_em IS NULL",
    [codigo],
  );
  return rowCount === 1;
}
