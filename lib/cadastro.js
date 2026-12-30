// Serviços e barbeiros: lê, confere e grava no banco.
// O arquivo dados/barbearia.js só tem os valores iniciais.
import * as iniciais from "../dados/barbearia.js";
import { bancoConfigurado, consultar, TABELA_NAO_EXISTE } from "./banco.js";
import { limparTexto } from "./formatar.js";
import { paraMinutos } from "./horarios.js";

const FORMATO_DA_HORA = /^([01]\d|2[0-3]):[0-5]\d$/;

// Cores escuras o bastante para o texto branco da agenda.
export const cores = {
  "#1d4ed8": "Azul",
  "#047857": "Verde",
  "#b45309": "Laranja",
  "#7e22ce": "Roxo",
  "#be123c": "Vermelho",
  "#475569": "Cinza",
};

// Devolve os ativos em "servicos" e "barbeiros", e todos em "todosServicos" e
// "todosBarbeiros", para mostrar também reservas de quem já saiu.
export async function buscarCadastro() {
  const { servicos, barbeiros, doBanco } = await lerTudo();
  return {
    servicos: servicos.filter((s) => s.ativo),
    barbeiros: barbeiros.filter((b) => b.ativo),
    todosServicos: servicos,
    todosBarbeiros: barbeiros,
    doBanco,
  };
}

async function lerTudo() {
  if (!bancoConfigurado()) return lerDoArquivo();
  try {
    const [servicos, barbeiros] = await Promise.all([
      consultar(
        `SELECT id, nome, preco_centavos AS "precoCentavos", duracao_min AS "duracaoMin", ativo
           FROM servicos ORDER BY criado_em, id`,
      ),
      consultar(
        `SELECT id, nome, email, cor, dias, ativo,
                json_build_object('inicio', chega, 'fim', sai) AS expediente,
                CASE WHEN almoco_inicio IS NOT NULL
                     THEN json_build_object('inicio', almoco_inicio, 'fim', almoco_fim)
                END AS almoco
           FROM barbeiros ORDER BY criado_em, id`,
      ),
    ]);
    return { servicos: servicos.rows, barbeiros: barbeiros.rows, doBanco: true };
  } catch (erro) {
    // Enquanto ninguém roda "npm run banco", o site usa os valores iniciais.
    if (erro.code === TABELA_NAO_EXISTE) return lerDoArquivo();
    throw erro;
  }
}

function lerDoArquivo() {
  const ativar = (item) => ({ ...item, ativo: true });
  return {
    servicos: iniciais.servicos.map(ativar),
    barbeiros: iniciais.barbeiros.map(ativar),
    doBanco: false,
  };
}

// "45", "45,5" e "R$ 45,50" viram centavos. Devolve null se não entender.
export function paraCentavos(texto) {
  const partes = /^(?:R\$)?\s*(\d{1,5})(?:[.,](\d{1,2}))?$/.exec(String(texto).trim());
  if (!partes) return null;
  return Number(partes[1]) * 100 + Number((partes[2] ?? "").padEnd(2, "0"));
}

export function conferirServico({ nome, preco, duracao, ativo }) {
  const nomeLimpo = limparTexto(nome);
  if (nomeLimpo.length < 2 || nomeLimpo.length > 60) return { erro: "Informe o nome do serviço." };

  const precoCentavos = paraCentavos(preco);
  if (precoCentavos === null) return { erro: "Informe o preço, por exemplo 45,00." };

  const duracaoMin = Number(duracao);
  if (!Number.isInteger(duracaoMin) || duracaoMin < 5 || duracaoMin > 480) {
    return { erro: "A duração precisa ficar entre 5 e 480 minutos." };
  }
  return { nome: nomeLimpo, precoCentavos, duracaoMin, ativo };
}

export function conferirBarbeiro(dados) {
  const { chega, sai, almocoInicio, almocoFim, cor, ativo } = dados;

  const nome = limparTexto(dados.nome);
  if (nome.length < 2 || nome.length > 60) return { erro: "Informe o nome do barbeiro." };

  const email = String(dados.email ?? "").trim();
  if (email.length > 254 || !/^[^\s@<>,;]+@[^\s@<>,;]+\.[^\s@<>,;]+$/.test(email)) {
    return { erro: "Informe um e-mail válido. É nele que chegam os avisos." };
  }
  if (!Object.hasOwn(cores, cor)) return { erro: "Escolha uma cor da lista." };

  const dias = [...new Set(dados.dias.map(Number))].sort();
  if (dias.length === 0 || dias.some((d) => !Number.isInteger(d) || d < 0 || d > 6)) {
    return { erro: "Escolha pelo menos um dia da semana." };
  }

  if (!FORMATO_DA_HORA.test(chega) || !FORMATO_DA_HORA.test(sai)) {
    return { erro: "Informe a hora em que o barbeiro chega e a hora em que sai." };
  }
  if (paraMinutos(sai) <= paraMinutos(chega))
    return { erro: "A saída precisa ser depois da chegada." };

  if (Boolean(almocoInicio) !== Boolean(almocoFim)) {
    return { erro: "Informe o começo e o fim do almoço ou deixe os dois vazios." };
  }
  if (almocoInicio) {
    if (!FORMATO_DA_HORA.test(almocoInicio) || !FORMATO_DA_HORA.test(almocoFim)) {
      return { erro: "Informe o almoço no formato 12:00." };
    }
    if (!(chega <= almocoInicio && almocoInicio < almocoFim && almocoFim <= sai)) {
      return { erro: "O almoço precisa ficar dentro do expediente." };
    }
  }

  return {
    nome,
    email,
    cor,
    dias,
    chega,
    sai,
    almocoInicio: almocoInicio || null,
    almocoFim: almocoFim || null,
    ativo,
  };
}

// Sem id, cria um novo. Devolve false se o id não existe ou se a mudança
// desligaria o último serviço ativo.
export async function salvarServico(id, { nome, precoCentavos, duracaoMin, ativo }) {
  const valores = [nome, precoCentavos, duracaoMin, ativo];
  const { rowCount } = id
    ? await consultar(
        `UPDATE servicos
            SET nome = $1, preco_centavos = $2, duracao_min = $3, ativo = $4
          WHERE id = $5
            AND ($4 OR EXISTS (SELECT 1 FROM servicos WHERE ativo AND id <> $5))`,
        [...valores, id],
      )
    : await consultar(
        "INSERT INTO servicos (nome, preco_centavos, duracao_min, ativo) VALUES ($1, $2, $3, $4)",
        valores,
      );
  return rowCount === 1;
}

export async function salvarBarbeiro(id, barbeiro) {
  const { nome, email, cor, dias, chega, sai, almocoInicio, almocoFim, ativo } = barbeiro;
  const valores = [nome, email, cor, dias, chega, sai, almocoInicio, almocoFim, ativo];
  const { rowCount } = id
    ? await consultar(
        `UPDATE barbeiros
            SET nome = $1, email = $2, cor = $3, dias = $4, chega = $5, sai = $6,
                almoco_inicio = $7, almoco_fim = $8, ativo = $9
          WHERE id = $10
            AND ($9 OR EXISTS (SELECT 1 FROM barbeiros WHERE ativo AND id <> $10))`,
        [...valores, id],
      )
    : await consultar(
        `INSERT INTO barbeiros (nome, email, cor, dias, chega, sai, almoco_inicio, almoco_fim, ativo)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)`,
        valores,
      );
  return rowCount === 1;
}
