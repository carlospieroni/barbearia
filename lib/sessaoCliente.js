// Login do cliente. Funciona como o do dono (lib/sessao.js), mas o cookie
// também leva o id da conta.
import { cookies } from "next/headers";
import { assinar, assinaturaConfere } from "./assinatura.js";
import { bancoConfigurado } from "./banco.js";
import { buscarContaPorId } from "./conta.js";

const COOKIE = "sessao_cliente";
const VALIDADE_EM_SEGUNDOS = 30 * 24 * 60 * 60;

export function contasLigadas() {
  return Boolean(process.env.SESSAO_SEGREDO) && bancoConfigurado();
}

// O resumo da senha entra na assinatura: trocar a senha encerra os outros logins.
export async function abrirSessaoCliente(id) {
  const { senha } = await buscarContaPorId(id);
  const dados = `${id}.${Date.now() + VALIDADE_EM_SEGUNDOS * 1000}`;
  (await cookies()).set(COOKIE, `${dados}.${assinar("cliente", `${dados}.${senha}`)}`, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    maxAge: VALIDADE_EM_SEGUNDOS,
    path: "/",
  });
}

export async function fecharSessaoCliente() {
  (await cookies()).delete(COOKIE);
}

// Devolve { id, nome, email, telefone, emailConfirmado }, ou null se ninguém entrou.
export async function clienteAtual() {
  // Antes de tudo, pelo mesmo motivo de donoEntrou, em lib/sessao.js.
  const cookie = (await cookies()).get(COOKIE)?.value ?? "";
  if (!contasLigadas()) return null;

  const [id = "", validade = "", assinatura = ""] = cookie.split(".");
  if (!(Number(validade) > Date.now())) return null;

  const conta = await buscarContaPorId(id);
  if (!conta) return null;
  const { senha, ...cliente } = conta;
  return assinaturaConfere("cliente", `${id}.${validade}.${senha}`, assinatura) ? cliente : null;
}
