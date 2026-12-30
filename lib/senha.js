// Transforma a senha em um resumo que não pode ser desfeito, e confere depois.
// Assim a senha do dono nunca fica escrita em lugar nenhum.
import { randomBytes, scrypt, timingSafeEqual } from "node:crypto";
import { promisify } from "node:util";

const calcular = promisify(scrypt);

export async function resumirSenha(senha) {
  const sal = randomBytes(16).toString("hex");
  const resumo = await calcular(senha, sal, 64);
  return `${sal}:${resumo.toString("hex")}`;
}

export async function senhaConfere(senha, guardado) {
  const [sal, resumo] = guardado.split(":");
  const esperado = Buffer.from(resumo ?? "", "hex");
  const recebido = await calcular(senha, sal, 64);
  return esperado.length === recebido.length && timingSafeEqual(esperado, recebido);
}
