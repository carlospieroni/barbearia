// Assina textos com o segredo do site. Quem não tem o segredo não consegue
// criar nem alterar um cookie de login ou um link enviado por e-mail.
import { createHmac, timingSafeEqual } from "node:crypto";

// "uso" separa as assinaturas: a de um link não serve como login.
export function assinar(uso, texto) {
  return createHmac("sha256", process.env.SESSAO_SEGREDO).update(`${uso}:${texto}`).digest("hex");
}

export function assinaturaConfere(uso, texto, assinatura) {
  const recebida = Buffer.from(assinatura);
  const esperada = Buffer.from(assinar(uso, texto));
  return recebida.length === esperada.length && timingSafeEqual(recebida, esperada);
}
