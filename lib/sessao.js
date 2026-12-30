// Login do dono. Depois de entrar, o navegador guarda um cookie com a data de
// validade e uma assinatura. Sem o segredo, ninguém consegue criar a assinatura.
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { assinar, assinaturaConfere } from "./assinatura.js";

const COOKIE = "sessao_dono";
const VALIDADE_EM_SEGUNDOS = 7 * 24 * 60 * 60;

export function loginConfigurado() {
  return Boolean(process.env.DONO_SENHA && process.env.SESSAO_SEGREDO);
}

// O resumo da senha entra na conta: trocar a senha encerra as sessões abertas.
function comSenha(validade) {
  return `${validade}.${process.env.DONO_SENHA}`;
}

export async function abrirSessao() {
  const validade = String(Date.now() + VALIDADE_EM_SEGUNDOS * 1000);
  (await cookies()).set(COOKIE, `${validade}.${assinar("dono", comSenha(validade))}`, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    maxAge: VALIDADE_EM_SEGUNDOS,
    path: "/",
  });
}

export async function fecharSessao() {
  (await cookies()).delete(COOKIE);
}

export async function donoEntrou() {
  // Lê o cookie antes de tudo: é isso que faz o Next.js montar a página a cada
  // visita. Senão, um site montado sem as variáveis ficaria preso no login.
  const cookie = (await cookies()).get(COOKIE)?.value ?? "";
  if (!loginConfigurado()) return false;

  const [validade = "", assinatura = ""] = cookie.split(".");
  return Number(validade) > Date.now() && assinaturaConfere("dono", comSenha(validade), assinatura);
}

// Chame no começo de TODA página e ação do painel.
export async function exigirDono() {
  if (!(await donoEntrou())) redirect("/painel/entrar");
}
