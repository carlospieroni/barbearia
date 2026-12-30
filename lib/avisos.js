import { barbearia } from "../dados/barbearia.js";
import { consultar, TABELA_NAO_EXISTE } from "./banco.js";
import { buscarCadastro } from "./cadastro.js";
import { montarConvite } from "./convite.js";
import { destinoReal, enderecoDoSite, enviarEmail, remetente } from "./email.js";
import { formatarData, formatarPreco, formatarTelefone } from "./formatar.js";
import { buscarParaAviso } from "./reservas.js";

// Nunca lança erro: se um e-mail falhar, a reserva do cliente continua valendo
// e o outro e-mail ainda é enviado. O que falhou aparece no painel do dono.
export async function avisarReserva(codigo, opcoes) {
  try {
    await enviarAvisos(codigo, opcoes);
  } catch (erro) {
    console.error("Não consegui preparar os avisos:", erro.message);
  }
}

export async function reenviarAviso(codigo, quem) {
  const pendentes = await buscarAvisosPendentes();
  if (!pendentes.some((a) => a.codigo === codigo && a.quem === quem)) return false;
  const respostas = await enviarAvisos(codigo, { para: [quem], tentativa: `-${Date.now()}` });
  return respostas.length > 0 && respostas.every(Boolean);
}

// Avisos que não saíram, das reservas de ontem em diante.
export async function buscarAvisosPendentes() {
  try {
    const { rows } = await consultar(
      `SELECT codigo, quem,
              cliente_nome AS "clienteNome",
              cancelada_em IS NOT NULL AS cancelada,
              barbeiro_id AS "barbeiroId",
              to_char(inicio AT TIME ZONE $1, 'YYYY-MM-DD') AS data,
              to_char(inicio AT TIME ZONE $1, 'HH24:MI') AS hora
         FROM avisos_pendentes
         JOIN reservas ON codigo = reserva
        WHERE inicio > now() - interval '1 day'
          -- Sem resposta depois de 2 minutos: o envio foi interrompido.
          AND (falhou OR tentado_em < now() - interval '2 minutes')
        ORDER BY reservas.inicio, quem`,
      [barbearia.fusoHorario],
    );
    return rows;
  } catch (erro) {
    if (erro.code === TABELA_NAO_EXISTE) return [];
    throw erro;
  }
}

async function enviarAvisos(codigo, { para = ["barbeiro", "cliente"], tentativa = "" } = {}) {
  const reserva = await buscarParaAviso(codigo);
  const { todosBarbeiros } = await buscarCadastro();
  const barbeiro = todosBarbeiros.find((b) => b.id === reserva?.barbeiroId);
  if (!barbeiro) return [];

  const avisos = [];
  if (para.includes("barbeiro")) {
    avisos.push(avisar("barbeiro", codigo, reserva, avisoDoBarbeiro(reserva, barbeiro), tentativa));
  }
  // Só recebe quem reservou com conta e já confirmou o e-mail.
  if (para.includes("cliente") && reserva.clienteEmail) {
    const aviso = avisoDoCliente(codigo, reserva, barbeiro);
    avisos.push(avisar("cliente", codigo, reserva, aviso, tentativa));
  }
  return Promise.all(avisos);
}

// Anota antes de enviar e apaga depois: assim, se o servidor parar no meio, o
// dono também fica sabendo.
async function anotar(codigo, quem, falhou) {
  await mexerNosPendentes(
    `INSERT INTO avisos_pendentes (reserva, quem, falhou) VALUES ($1, $2, $3)
     ON CONFLICT (reserva, quem) DO UPDATE SET falhou = $3, tentado_em = now()`,
    [codigo, quem, falhou],
  );
}

async function apagarAnotacao(codigo, quem) {
  await mexerNosPendentes("DELETE FROM avisos_pendentes WHERE reserva = $1 AND quem = $2", [
    codigo,
    quem,
  ]);
}

// Um problema na anotação não pode impedir o e-mail.
async function mexerNosPendentes(texto, valores) {
  try {
    await consultar(texto, valores);
  } catch (erro) {
    if (erro.code !== TABELA_NAO_EXISTE) {
      console.error("Não consegui anotar o aviso:", erro.message);
    }
  }
}

function avisoDoBarbeiro(reserva, barbeiro) {
  const linhas = [
    `Barbeiro: ${barbeiro.nome}`,
    `Serviço: ${reserva.servicoNome} (${formatarPreco(reserva.precoCentavos)})`,
    `Cliente: ${reserva.clienteNome}`,
    `Telefone: ${formatarTelefone(reserva.clienteTelefone) || "não informado"}`,
  ];
  if (reserva.corteNome) linhas.splice(2, 0, `Corte escolhido: ${reserva.corteNome}`);
  if (reserva.motivoCancelamento) linhas.push(`Motivo: ${reserva.motivoCancelamento}`);

  return {
    email: barbeiro.email,
    situacao: reserva.cancelada ? "Reserva cancelada" : "Nova reserva",
    titulo: `${reserva.servicoNome} - ${reserva.clienteNome}`,
    linhas,
  };
}

function avisoDoCliente(codigo, reserva, barbeiro) {
  const linhas = [
    `Serviço: ${reserva.servicoNome} (${formatarPreco(reserva.precoCentavos)}, pagos na barbearia)`,
    `Barbeiro: ${barbeiro.nome}`,
  ];
  if (reserva.corteNome) linhas.splice(1, 0, `Corte escolhido: ${reserva.corteNome}`);
  if (!reserva.cancelada) {
    linhas.push(`Para ver ou cancelar: ${enderecoDoSite(`/reserva/${codigo}`)}`);
  }

  return {
    email: reserva.clienteEmail,
    situacao: reserva.cancelada ? "Sua reserva foi cancelada" : "Sua reserva está confirmada",
    titulo: `${reserva.servicoNome} na ${barbearia.nome}`,
    linhas,
  };
}

async function avisar(quem, codigo, reserva, { email, situacao, titulo, linhas }, tentativa) {
  await anotar(codigo, quem, false);
  try {
    const detalhes = linhas.join("\n");
    const convite = montarConvite({
      // Cada pessoa tem o seu convite, com um código próprio.
      uid: `${codigo}${quem === "cliente" ? "-cliente" : ""}@site-da-barbearia`,
      cancelado: reserva.cancelada,
      inicio: reserva.inicioUtc,
      fim: reserva.fimUtc,
      agora: reserva.agoraUtc,
      titulo,
      descricao: detalhes,
      organizador: remetente(),
      convidado: destinoReal(email),
    });

    await enviarEmail({
      para: email,
      assunto: `${situacao}: ${titulo}, ${formatarData(reserva.data)}, ${reserva.hora}`,
      texto: `${situacao}\n\n${formatarData(reserva.data)}, às ${reserva.hora}\n${detalhes}`,
      anexos: [
        {
          filename: "convite.ics",
          content: Buffer.from(convite).toString("base64"),
          content_type: `text/calendar; charset=utf-8; method=${reserva.cancelada ? "CANCEL" : "REQUEST"}`,
        },
      ],
      chaveUnica: `${codigo}-${quem}-${reserva.cancelada ? "cancelada" : "nova"}${tentativa}`,
    });
    await apagarAnotacao(codigo, quem);
    return true;
  } catch (erro) {
    console.error(`Não consegui avisar o ${quem}:`, erro.message);
    await anotar(codigo, quem, true);
    return false;
  }
}
