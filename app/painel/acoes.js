"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { after } from "next/server";
import { avisarReserva, reenviarAviso } from "../../lib/avisos";
import { conferirBloqueio, criarBloqueio, removerBloqueio } from "../../lib/bloqueios";
import {
  buscarCadastro,
  conferirBarbeiro,
  conferirServico,
  salvarBarbeiro,
  salvarServico,
} from "../../lib/cadastro";
import { ipDoVisitante } from "../../lib/ip";
import { passouDoLimite } from "../../lib/limite";
import { cancelarPeloDono, conferirCliente, criarReserva, regrasDoDono } from "../../lib/reservas";
import { senhaConfere } from "../../lib/senha";
import { abrirSessao, exigirDono, fecharSessao, loginConfigurado } from "../../lib/sessao";

export async function entrar(estadoAnterior, formulario) {
  if (!loginConfigurado()) return { erro: "Crie a senha com o comando: npm run senha" };

  // Freio contra quem tenta adivinhar a senha. O limite menor é por IP, para que
  // outra pessoa errando não bloqueie o dono. O maior é para quem usa muitos IPs.
  if (
    (await passouDoLimite(`painel:${await ipDoVisitante()}`, 10)) ||
    (await passouDoLimite("painel", 300))
  ) {
    return { erro: "Muitas tentativas. Espere um minuto." };
  }

  const senha = String(formulario.get("senha") ?? "").slice(0, 200);
  if (!(await senhaConfere(senha, process.env.DONO_SENHA))) return { erro: "Senha incorreta." };

  await abrirSessao();
  redirect("/painel");
}

export async function sair() {
  await fecharSessao();
  redirect("/painel/entrar");
}

export async function cancelarNoPainel(formulario) {
  await exigirDono();
  const codigo = String(formulario.get("codigo") ?? "");
  const cancelou = await cancelarPeloDono(codigo);
  if (cancelou) after(() => avisarReserva(codigo));
  revalidatePath("/painel");
}

export async function tentarAvisoDeNovo(formulario) {
  await exigirDono();
  await reenviarAviso(String(formulario.get("codigo") ?? ""), String(formulario.get("quem") ?? ""));
  revalidatePath("/painel");
}

export async function reservarNoPainel(estadoAnterior, formulario) {
  await exigirDono();
  const campo = (nome) => String(formulario.get(nome) ?? "");
  const digitado = { nome: campo("nome"), telefone: campo("telefone"), hora: campo("hora") };

  const cliente = conferirCliente({ ...digitado, telefoneObrigatorio: false });
  if (cliente.erro) return { ...digitado, erro: cliente.erro };

  const data = campo("data");
  const { codigo } = await criarReserva({
    servicoId: campo("servico"),
    barbeiroId: campo("barbeiro"),
    data,
    hora: digitado.hora,
    nome: cliente.nome,
    telefone: cliente.telefone,
    regras: regrasDoDono,
  });
  if (!codigo) {
    revalidatePath("/painel/reservar");
    return { ...digitado, erro: "Esse horário não está mais livre. Escolha outro." };
  }

  after(() => avisarReserva(codigo));
  redirect(`/painel?${new URLSearchParams({ data, reserva: codigo })}`);
}

export async function bloquear(estadoAnterior, formulario) {
  await exigirDono();
  const campo = (nome) => String(formulario.get(nome) ?? "");
  const digitado = {
    barbeiroId: campo("barbeiro"),
    primeiroDia: campo("primeiroDia"),
    ultimoDia: campo("ultimoDia"),
    inicio: campo("inicio"),
    fim: campo("fim"),
    motivo: campo("motivo"),
  };

  const { barbeiros } = await buscarCadastro();
  const bloqueio = conferirBloqueio(digitado, barbeiros);
  if (bloqueio.erro) return { ...digitado, erro: bloqueio.erro };

  await criarBloqueio(bloqueio);
  redirect(`/painel?${new URLSearchParams({ data: digitado.primeiroDia, aviso: "bloqueado" })}`);
}

export async function desbloquear(formulario) {
  await exigirDono();
  await removerBloqueio(String(formulario.get("codigo") ?? ""), formulario.get("tudo") === "sim");
  revalidatePath("/painel");
}

const NAO_SALVOU = "Não deu para salvar. Pelo menos um precisa continuar ativo.";

export async function gravarServico(estadoAnterior, formulario) {
  await exigirDono();
  const campo = (nome) => String(formulario.get(nome) ?? "");
  const digitado = {
    nome: campo("nome"),
    preco: campo("preco"),
    duracao: campo("duracao"),
    ativo: campo("ativo") === "sim",
  };

  const servico = conferirServico(digitado);
  if (servico.erro) return { ...digitado, erro: servico.erro };
  if (!(await salvarServico(campo("id"), servico))) return { ...digitado, erro: NAO_SALVOU };
  redirect("/painel/cadastro?aviso=salvo");
}

export async function gravarBarbeiro(estadoAnterior, formulario) {
  await exigirDono();
  const campo = (nome) => String(formulario.get(nome) ?? "");
  const digitado = {
    nome: campo("nome"),
    email: campo("email"),
    cor: campo("cor"),
    dias: formulario.getAll("dias").map(Number),
    chega: campo("chega"),
    sai: campo("sai"),
    almocoInicio: campo("almocoInicio"),
    almocoFim: campo("almocoFim"),
    ativo: campo("ativo") === "sim",
  };

  const barbeiro = conferirBarbeiro(digitado);
  if (barbeiro.erro) return { ...digitado, erro: barbeiro.erro };
  if (!(await salvarBarbeiro(campo("id"), barbeiro))) return { ...digitado, erro: NAO_SALVOU };
  redirect("/painel/cadastro?aviso=salvo");
}
