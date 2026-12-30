"use server";

import { redirect } from "next/navigation";
import { after } from "next/server";
import { avisarReserva } from "../../lib/avisos";
import {
  apagarConta,
  conferirConta,
  conferirLogin,
  conferirSenhaNova,
  confirmarEmail,
  criarConta,
  limparEmail,
  trocarSenha,
} from "../../lib/conta";
import { ipDoVisitante } from "../../lib/ip";
import { passouDoLimite } from "../../lib/limite";
import { contaDoCodigo, enviarConfirmacao, enviarLinkDeSenha } from "../../lib/linksDaConta";
import { buscarReservasDaConta } from "../../lib/reservas";
import {
  abrirSessaoCliente,
  clienteAtual,
  contasLigadas,
  fecharSessaoCliente,
} from "../../lib/sessaoCliente";

const DESLIGADO = "As contas ainda não estão ligadas neste site.";
const LINK_VENCIDO = "Este link venceu ou já foi usado. Peça outro.";
const ESPERE = "Muitas tentativas. Espere um minuto.";

// Depois de entrar, volta só para o agendamento ou para a conta. Aceitar
// qualquer endereço deixaria um link falso levar o cliente para outro site.
function destino(formulario) {
  const voltar = String(formulario.get("voltar") ?? "");
  return voltar.startsWith("/agendar?") ? voltar : "/conta";
}

export async function criar(estadoAnterior, formulario) {
  const campo = (nome) => String(formulario.get(nome) ?? "");
  const digitado = { nome: campo("nome"), telefone: campo("telefone"), email: campo("email") };
  if (!contasLigadas()) return { ...digitado, erro: DESLIGADO };

  const conta = conferirConta({
    ...digitado,
    senha: campo("senha"),
    senhaDeNovo: campo("senhaDeNovo"),
    aceitou: campo("termos") === "sim",
  });
  if (conta.erro) return { ...digitado, erro: conta.erro };
  if (await passouDoLimite(`criar:${await ipDoVisitante()}`, 10))
    return { ...digitado, erro: ESPERE };

  const id = await criarConta(conta);
  if (!id) return { ...digitado, erro: "Já existe uma conta com este e-mail. Entre com a senha." };

  after(() => enviarConfirmacao(id));
  await abrirSessaoCliente(id);
  redirect(destino(formulario));
}

export async function entrar(estadoAnterior, formulario) {
  const email = String(formulario.get("email") ?? "").slice(0, 254);
  const senha = String(formulario.get("senha") ?? "").slice(0, 200);
  if (!contasLigadas()) return { email, erro: DESLIGADO };

  // O limite menor junta o IP e o e-mail: assim, quem erra a senha de outra
  // pessoa não impede o dono da conta de entrar. Os maiores são para quem testa
  // muitos e-mails ou usa muitos IPs.
  const ip = await ipDoVisitante();
  const conta = limparEmail(email);
  if (
    (await passouDoLimite(`entrar:${ip}:${conta}`, 5)) ||
    (await passouDoLimite(`entrar-ip:${ip}`, 30)) ||
    (await passouDoLimite(`entrar-conta:${conta}`, 100))
  ) {
    return { email, erro: ESPERE };
  }

  const id = await conferirLogin(email, senha);
  if (!id) return { email, erro: "E-mail ou senha incorretos." };

  await abrirSessaoCliente(id);
  redirect(destino(formulario));
}

export async function sair() {
  await fecharSessaoCliente();
  redirect("/");
}

export async function apagar(estadoAnterior, formulario) {
  const cliente = await clienteAtual();
  if (!cliente) redirect("/conta/entrar");
  if (await passouDoLimite(`apagar:${cliente.id}`, 5)) return { erro: ESPERE };

  const senha = String(formulario.get("senha") ?? "").slice(0, 200);
  if ((await conferirLogin(cliente.email, senha)) !== cliente.id) {
    return { erro: "Senha incorreta." };
  }
  await apagarConta(cliente.id);
  await fecharSessaoCliente();
  redirect("/");
}

export async function reenviarConfirmacao() {
  const cliente = await clienteAtual();
  if (!cliente) redirect("/conta/entrar");
  if (await passouDoLimite(`confirmar:${cliente.id}`, 2)) return { mensagem: ESPERE };

  after(() => enviarConfirmacao(cliente.id));
  return { mensagem: "Enviamos o link de novo. Veja também a caixa de spam." };
}

export async function confirmar(estadoAnterior, formulario) {
  const conta = await contaDoCodigo("confirmar", formulario.get("codigo"));
  if (!conta) return { erro: LINK_VENCIDO };

  if (await confirmarEmail(conta.id)) {
    // Envia agora o e-mail das reservas feitas antes da confirmação.
    after(async () => {
      const reservas = await buscarReservasDaConta(conta.id);
      for (const reserva of reservas.filter((r) => !r.cancelada && !r.passou)) {
        await avisarReserva(reserva.codigo, { para: ["cliente"] });
      }
    });
  }
  redirect("/conta/confirmar?pronto=sim");
}

export async function pedirSenhaNova(estadoAnterior, formulario) {
  const email = limparEmail(formulario.get("email")).slice(0, 254);
  if (!contasLigadas()) return { email, erro: DESLIGADO };
  if (
    (await passouDoLimite(`senha:${email}`, 2)) ||
    (await passouDoLimite(`senha-ip:${await ipDoVisitante()}`, 10))
  ) {
    return { email, erro: ESPERE };
  }
  // A resposta é a mesma com ou sem conta, para não revelar quem tem cadastro.
  after(() => enviarLinkDeSenha(email));
  return { enviado: true };
}

export async function gravarSenhaNova(estadoAnterior, formulario) {
  const senha = String(formulario.get("senha") ?? "");
  const erro = conferirSenhaNova(senha, String(formulario.get("senhaDeNovo") ?? ""));
  if (erro) return { erro };

  const conta = await contaDoCodigo("senha", formulario.get("codigo"));
  if (!conta || !(await trocarSenha(conta.id, conta.senha, senha))) return { erro: LINK_VENCIDO };

  await abrirSessaoCliente(conta.id);
  redirect("/conta?aviso=senha");
}
