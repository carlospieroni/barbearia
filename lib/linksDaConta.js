// Links enviados por e-mail: confirmar o endereço e criar uma senha nova.
// O resumo da senha atual entra na assinatura. Por isso o link de senha
// funciona uma vez só: depois da troca, a assinatura não confere mais.
import { randomUUID } from "node:crypto";
import { barbearia } from "../dados/barbearia.js";
import { assinar, assinaturaConfere } from "./assinatura.js";
import { buscarContaPorEmail, buscarContaPorId } from "./conta.js";
import { enderecoDoSite, enviarEmail } from "./email.js";

const HORA = 60 * 60 * 1000;
const tipos = {
  confirmar: { validade: 7 * 24 * HORA, pagina: "/conta/confirmar" },
  senha: { validade: HORA, pagina: "/conta/nova-senha" },
};

export function criarCodigo(tipo, conta, agora = Date.now()) {
  const dados = `${conta.id}.${agora + tipos[tipo].validade}`;
  return `${dados}.${assinar(tipo, `${dados}.${conta.email}.${conta.senha}`)}`;
}

export function codigoConfere(tipo, conta, codigo, agora = Date.now()) {
  const [id, validade, assinatura = ""] = codigo.split(".");
  return (
    id === conta.id &&
    Number(validade) > agora &&
    assinaturaConfere(tipo, `${id}.${validade}.${conta.email}.${conta.senha}`, assinatura)
  );
}

// Devolve a conta dona do link, ou null se ele venceu, já foi usado ou é falso.
export async function contaDoCodigo(tipo, codigo) {
  const texto = String(codigo ?? "");
  if (!process.env.SESSAO_SEGREDO) return null;
  const conta = await buscarContaPorId(texto.split(".")[0]);
  return conta && codigoConfere(tipo, conta, texto) ? conta : null;
}

// Não usam o nome da conta: alguém poderia cadastrar o e-mail de outra pessoa e
// escrever uma propaganda no lugar do nome.
// Nunca lançam erro: rodam depois da resposta, quando ninguém mais espera.
export async function enviarConfirmacao(id) {
  await tentar(async () => {
    const conta = await buscarContaPorId(id);
    if (!conta || conta.emailConfirmado) return;
    await enviarLink("confirmar", conta, `Confirme seu e-mail na ${barbearia.nome}`, [
      "Olá. Para receber as suas reservas por e-mail, abra o link e confirme:",
      "O link vale por 7 dias. Se você não criou esta conta, ignore este e-mail.",
    ]);
  });
}

export async function enviarLinkDeSenha(email) {
  await tentar(async () => {
    const conta = await buscarContaPorEmail(email);
    if (!conta) return;
    await enviarLink("senha", conta, `Crie uma senha nova na ${barbearia.nome}`, [
      "Olá. Para criar uma senha nova, abra o link:",
      "O link vale por 1 hora. Se não foi você que pediu, ignore: a senha atual continua valendo.",
    ]);
  });
}

async function enviarLink(tipo, conta, assunto, [antes, depois]) {
  const busca = new URLSearchParams({ codigo: criarCodigo(tipo, conta) });
  const link = enderecoDoSite(`${tipos[tipo].pagina}?${busca}`);
  await enviarEmail({
    para: conta.email,
    assunto,
    texto: `${antes}\n\n${link}\n\n${depois}`,
    chaveUnica: randomUUID(),
  });
}

async function tentar(tarefa) {
  try {
    await tarefa();
  } catch (erro) {
    console.error("Não consegui enviar o e-mail da conta:", erro.message);
  }
}
