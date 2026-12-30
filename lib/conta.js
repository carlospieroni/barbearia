import { consultar } from "./banco.js";
import { limparTexto } from "./formatar.js";
import { conferirCliente } from "./reservas.js";
import { resumirSenha, senhaConfere } from "./senha.js";

export const SENHA_MINIMA = 8;
// Mude a data quando mudar o texto de app/termos/page.js.
export const VERSAO_DOS_TERMOS = "2026-12-29";

const JA_EXISTE = "23505"; // código do Postgres para valor repetido
const FORMATO_DO_ID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;
const CAMPOS =
  'id, nome, email, telefone, senha, email_confirmado_em IS NOT NULL AS "emailConfirmado"';

export function limparEmail(email) {
  return limparTexto(email).toLowerCase();
}

// Devolve o texto do erro, ou null se a senha serve.
export function conferirSenhaNova(senha, senhaDeNovo) {
  if (senha.length < SENHA_MINIMA || senha.length > 200) {
    return `A senha precisa ter pelo menos ${SENHA_MINIMA} caracteres.`;
  }
  return senha === senhaDeNovo ? null : "As duas senhas estão diferentes.";
}

export function conferirConta({ nome, telefone, email, senha, senhaDeNovo, aceitou }) {
  const cliente = conferirCliente({ nome, telefone });
  if (cliente.erro) return cliente;

  const emailLimpo = limparEmail(email);
  if (emailLimpo.length > 254 || !/^[^\s@<>,;]+@[^\s@<>,;]+\.[^\s@<>,;]+$/.test(emailLimpo)) {
    return { erro: "Informe um e-mail válido, por exemplo nome@exemplo.com." };
  }
  const erroNaSenha = conferirSenhaNova(senha, senhaDeNovo);
  if (erroNaSenha) return { erro: erroNaSenha };
  if (!aceitou) return { erro: "Para criar a conta, aceite os termos de uso." };

  return { ...cliente, email: emailLimpo, senha };
}

export async function criarConta({ nome, telefone, email, senha }) {
  try {
    const { rows } = await consultar(
      `INSERT INTO clientes (nome, telefone, email, senha, termos_versao)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING id`,
      [nome, telefone, email, await resumirSenha(senha), VERSAO_DOS_TERMOS],
    );
    return rows[0].id;
  } catch (erro) {
    if (erro.code === JA_EXISTE) return null;
    throw erro;
  }
}

// Devolve o id se o e-mail e a senha estiverem certos, ou null.
export async function conferirLogin(email, senha) {
  const conta = await buscarContaPorEmail(email);
  // Faz a conta mesmo sem cadastro: assim o tempo da resposta não revela
  // quais e-mails têm conta.
  const guardada = conta?.senha ?? `${"0".repeat(32)}:${"0".repeat(128)}`;
  const certa = await senhaConfere(senha, guardada);
  return certa && conta ? conta.id : null;
}

// Estas duas devolvem também o resumo da senha: não mande o resultado para a tela.
export async function buscarContaPorEmail(email) {
  const { rows } = await consultar(`SELECT ${CAMPOS} FROM clientes WHERE email = $1`, [
    limparEmail(email),
  ]);
  return rows[0] ?? null;
}

export async function buscarContaPorId(id) {
  if (!FORMATO_DO_ID.test(id)) return null;
  const { rows } = await consultar(`SELECT ${CAMPOS} FROM clientes WHERE id = $1`, [id]);
  return rows[0] ?? null;
}

// Devolve true só na primeira vez.
export async function confirmarEmail(id) {
  const { rowCount } = await consultar(
    "UPDATE clientes SET email_confirmado_em = now() WHERE id = $1 AND email_confirmado_em IS NULL",
    [id],
  );
  return rowCount === 1;
}

// Quem abriu o link de senha recebeu o e-mail, então ele também fica confirmado.
// senhaAntiga impede que o mesmo link seja usado duas vezes ao mesmo tempo.
export async function trocarSenha(id, senhaAntiga, senha) {
  const { rowCount } = await consultar(
    `UPDATE clientes
        SET senha = $3, email_confirmado_em = COALESCE(email_confirmado_em, now())
      WHERE id = $1 AND senha = $2`,
    [id, senhaAntiga, await resumirSenha(senha)],
  );
  return rowCount === 1;
}

// As reservas continuam na agenda da barbearia, mas sem ligação com a conta.
export async function apagarConta(id) {
  await consultar("DELETE FROM clientes WHERE id = $1", [id]);
}
