import { barbearia } from "../dados/barbearia.js";
import { enderecoPublicado } from "./configuracao.js";

// onboarding@resend.dev é o remetente de teste do Resend.
export function remetente() {
  return process.env.EMAIL_REMETENTE || "onboarding@resend.dev";
}

// Nos testes, todos os e-mails vão para o EMAIL_DE_TESTE.
export function destinoReal(email) {
  return process.env.EMAIL_DE_TESTE || email;
}

export function enderecoDoSite(caminho) {
  return `${enderecoPublicado(process.env) ?? "http://localhost:3000"}${caminho}`;
}

export async function enviarEmail({ para, assunto, texto, anexos, chaveUnica }) {
  if (!process.env.RESEND_API_KEY) {
    throw new Error("falta o RESEND_API_KEY no .env.local.");
  }

  const resposta = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
      "Content-Type": "application/json",
      // Se o mesmo e-mail for pedido duas vezes, o Resend envia só um.
      "Idempotency-Key": chaveUnica,
    },
    body: JSON.stringify({
      from: `${barbearia.nome} <${remetente()}>`,
      to: destinoReal(para),
      subject: assunto,
      text: texto,
      attachments: anexos,
    }),
    signal: AbortSignal.timeout(10_000),
  });
  if (!resposta.ok) {
    throw new Error(`Resend respondeu ${resposta.status}: ${await resposta.text()}`);
  }
}
