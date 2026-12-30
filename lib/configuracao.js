// Confere as variáveis de ambiente do site publicado. Sem isto, uma variável
// esquecida só apareceria quando um cliente ficasse sem o e-mail.
const obrigatorias = {
  DATABASE_URL: "o endereço do banco de dados",
  DONO_SENHA: "criada pelo comando npm run senha",
  SESSAO_SEGREDO: "criada pelo comando npm run senha",
  RESEND_API_KEY: "a chave do Resend, para enviar e-mails",
};

// Endereço usado nos links dos e-mails. Sem ENDERECO_DO_SITE, usa o que a Vercel
// informa sozinha, que vem sem "https://". No computador, devolve undefined.
export function enderecoPublicado(variaveis) {
  const daVercel = variaveis.VERCEL_PROJECT_PRODUCTION_URL;
  return variaveis.ENDERECO_DO_SITE || (daVercel ? `https://${daVercel}` : undefined);
}

// Devolve { erros, avisos }. Com erros o site não deve abrir; avisos só informam.
export function conferirConfiguracao(variaveis) {
  const erros = Object.entries(obrigatorias)
    .filter(([nome]) => !variaveis[nome])
    .map(([nome, explicacao]) => `Falta ${nome}: ${explicacao}.`);
  const avisos = [];

  const endereco = enderecoPublicado(variaveis);
  if (!endereco) {
    erros.push("Falta ENDERECO_DO_SITE: o endereço do site, usado nos links dos e-mails.");
  } else if (!/^https:\/\/[^/]+$/.test(endereco)) {
    erros.push("ENDERECO_DO_SITE precisa ser como https://exemplo.com, sem barra no fim.");
  }
  if (variaveis.EMAIL_DE_TESTE) {
    erros.push("Apague EMAIL_DE_TESTE: com ele, os e-mails dos clientes vão para outra pessoa.");
  }
  if (!variaveis.EMAIL_REMETENTE) {
    avisos.push("Sem EMAIL_REMETENTE, o Resend só entrega no e-mail da sua própria conta.");
  }
  return { erros, avisos };
}
