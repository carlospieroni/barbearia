"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { after } from "next/server";
import { regrasDaAgenda } from "../dados/barbearia";
import { avisarReserva } from "../lib/avisos";
import { ipDoVisitante } from "../lib/ip";
import { passouDoLimite } from "../lib/limite";
import { clienteAtual } from "../lib/sessaoCliente";
import { cancelarReserva, conferirCliente, criarReserva } from "../lib/reservas";

const UMA_HORA = 60 * 60;

export async function reservar(estadoAnterior, formulario) {
  const campo = (nome) => String(formulario.get(nome) ?? "");
  const hora = campo("hora");
  const cliente = conferirCliente({ nome: campo("nome"), telefone: campo("telefone") });
  if (cliente.erro) return { hora, erro: cliente.erro };

  // Vazio quando o cliente escolheu "Qualquer barbeiro".
  const barbeiroEscolhido = campo("barbeiroEscolhido");
  const pedido = { servico: campo("servico"), corte: campo("corte"), data: campo("data") };

  let resposta;
  try {
    if (await passouDoLimite(`reservar:${await ipDoVisitante()}`, 20, UMA_HORA)) {
      return { hora, erro: "Muitas reservas em pouco tempo. Tente de novo mais tarde." };
    }
    resposta = await criarReserva({
      servicoId: pedido.servico,
      corteId: pedido.corte,
      barbeiroId: campo("barbeiro"),
      qualquerBarbeiro: !barbeiroEscolhido,
      data: pedido.data,
      hora,
      nome: cliente.nome,
      telefone: cliente.telefone,
      clienteId: (await clienteAtual())?.id,
    });
  } catch (erro) {
    console.error("Erro ao gravar a reserva:", erro);
    return { hora, erro: "Não conseguimos gravar a reserva. Tente de novo." };
  }

  if (resposta.erro === "limite") {
    return {
      hora,
      erro: `Você já tem ${regrasDaAgenda.maximoDeReservas} reservas marcadas. Cancele uma ou fale com a barbearia.`,
    };
  }
  // Aqui quem muda de página é o formulário: com redirect, ele começaria de novo
  // e o cliente teria que digitar tudo outra vez.
  if (resposta.erro) {
    const busca = new URLSearchParams({ ...pedido, barbeiro: barbeiroEscolhido, aviso: "ocupado" });
    return { voltarPara: `/agendar?${busca}` };
  }
  // "after" envia o e-mail depois da resposta, para o cliente não esperar.
  after(() => avisarReserva(resposta.codigo));
  // O redirect fica fora do try porque ele funciona lançando um erro especial.
  redirect(`/reserva/${resposta.codigo}`);
}

export async function cancelar(formulario) {
  const codigo = String(formulario.get("codigo") ?? "");
  const cancelou = await cancelarReserva(codigo, formulario.get("motivo"));
  if (cancelou) after(() => avisarReserva(codigo));
  revalidatePath(`/reserva/${codigo}`);
}
