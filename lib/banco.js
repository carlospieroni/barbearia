import pg from "pg";

export const TABELA_NAO_EXISTE = "42P01"; // código do Postgres

export function bancoConfigurado() {
  return Boolean(process.env.DATABASE_URL);
}

function criarConexoes() {
  const conexoes = new pg.Pool({
    connectionString: process.env.DATABASE_URL,
    max: 5,
    connectionTimeoutMillis: 10_000, // mostra um erro em vez de esperar para sempre
  });
  // O Neon fecha conexões paradas. Sem isto, esse aviso derrubaria o site.
  conexoes.on("error", (erro) => console.error("Conexão com o banco fechada:", erro.message));
  return conexoes;
}

function conexoes() {
  // Guardar em globalThis evita abrir novas conexões a cada arquivo salvo.
  globalThis.conexoesDoBanco ??= criarConexoes();
  return globalThis.conexoesDoBanco;
}

// Os valores vão separados do texto ($1, $2...), para que nada digitado
// pelo cliente seja executado como comando.
export function consultar(texto, valores) {
  return conexoes().query(texto, valores);
}

// Faz vários comandos valerem juntos: se um falhar, nenhum é gravado.
// A tarefa recebe um "consultar" próprio, que usa sempre a mesma conexão.
export async function emTransacao(tarefa) {
  const conexao = await conexoes().connect();
  let quebrada;
  try {
    await conexao.query("BEGIN");
    const resposta = await tarefa((texto, valores) => conexao.query(texto, valores));
    await conexao.query("COMMIT");
    return resposta;
  } catch (erro) {
    await conexao.query("ROLLBACK").catch((outro) => (quebrada = outro));
    throw erro;
  } finally {
    conexao.release(quebrada); // com erro, a conexão é descartada
  }
}
