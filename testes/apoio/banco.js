// Banco descartável para os testes: um Postgres que roda dentro do Node e some
// no fim. Nunca usa o DATABASE_URL, para não tocar nas reservas de verdade.
// Com TESTE_DATABASE_URL, usa um Postgres vazio de verdade no lugar dele.
import { readFile } from "node:fs/promises";
import { after, before, beforeEach } from "node:test";
import pg from "pg";
import { barbeiros, servicos } from "../../dados/barbearia.js";
import { consultar } from "../../lib/banco.js";

const tabelas = await readFile(new URL("../../banco/tabelas.sql", import.meta.url), "utf8");

// Dá ao PGlite as mesmas funções do pg.Pool que lib/banco.js usa. Ele só tem
// uma conexão, então cada transação espera a anterior terminar.
async function criarPGlite() {
  const { PGlite } = await import("@electric-sql/pglite");
  const { btree_gist } = await import("@electric-sql/pglite/contrib/btree_gist");
  const banco = await PGlite.create({ extensions: { btree_gist } });
  let fila = Promise.resolve();

  async function connect() {
    const anterior = fila;
    let liberar;
    fila = new Promise((resolver) => (liberar = resolver));
    await anterior;
    return { query: (texto, valores) => banco.query(texto, valores), release: () => liberar() };
  }
  async function query(texto, valores) {
    const conexao = await connect();
    try {
      return await conexao.query(texto, valores);
    } finally {
      conexao.release();
    }
  }
  return { connect, query, criarTabelas: () => banco.exec(tabelas), end: () => banco.close() };
}

function criarPostgres(endereco) {
  const conexoes = new pg.Pool({ connectionString: endereco, max: 20 });
  conexoes.criarTabelas = () => conexoes.query(tabelas);
  return conexoes;
}

// Chame no começo do arquivo de teste. Cada teste começa com o cadastro
// inicial e sem reservas.
export function usarBancoDeTeste() {
  before(async () => {
    const endereco = process.env.TESTE_DATABASE_URL;
    process.env.DATABASE_URL = "banco-de-teste"; // só para bancoConfigurado()
    globalThis.conexoesDoBanco = endereco ? criarPostgres(endereco) : await criarPGlite();
    await globalThis.conexoesDoBanco.criarTabelas();
  });

  beforeEach(async () => {
    await consultar(
      "TRUNCATE reservas, bloqueios, servicos, barbeiros, clientes, tentativas, avisos_pendentes",
    );
    for (const s of servicos) {
      await consultar(
        "INSERT INTO servicos (id, nome, preco_centavos, duracao_min) VALUES ($1, $2, $3, $4)",
        [s.id, s.nome, s.precoCentavos, s.duracaoMin],
      );
    }
    for (const b of barbeiros) {
      await consultar(
        `INSERT INTO barbeiros (id, nome, email, cor, dias, chega, sai)
         VALUES ($1, $2, $3, $4, $5, $6, $7)`,
        // Todos os dias da semana, para os testes não dependerem do dia de hoje.
        [b.id, b.nome, b.email, b.cor, [0, 1, 2, 3, 4, 5, 6], "09:00", "18:00"],
      );
    }
  });

  after(() => globalThis.conexoesDoBanco.end());
}
