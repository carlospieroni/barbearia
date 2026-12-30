// Lê banco/tabelas.sql e cria as tabelas no banco. Rode com: npm run banco
import { readFile } from "node:fs/promises";
import pg from "pg";
import { barbeiros, servicos } from "../dados/barbearia.js";

if (!process.env.DATABASE_URL) {
  console.error("Falta o DATABASE_URL no arquivo .env.local.");
  process.exit(1);
}

const cliente = new pg.Client({ connectionString: process.env.DATABASE_URL });

try {
  await cliente.connect();
  await cliente.query(await readFile(new URL("./tabelas.sql", import.meta.url), "utf8"));
  await cliente.query("BEGIN");
  await copiarValoresIniciais();
  await cliente.query("COMMIT");
  console.log("Pronto: tabelas do banco criadas.");
} catch (erro) {
  console.error("Não consegui criar as tabelas:", erro.message);
  process.exitCode = 1;
} finally {
  await cliente.end();
}

// Só copia se a tabela estiver vazia, para não desfazer o que o dono mudou.
async function copiarValoresIniciais() {
  const vazia = async (tabela) =>
    (await cliente.query(`SELECT 1 FROM ${tabela} LIMIT 1`)).rowCount === 0;

  if (await vazia("servicos")) {
    for (const s of servicos) {
      await cliente.query(
        "INSERT INTO servicos (id, nome, preco_centavos, duracao_min) VALUES ($1, $2, $3, $4)",
        [s.id, s.nome, s.precoCentavos, s.duracaoMin],
      );
    }
  }
  if (await vazia("barbeiros")) {
    for (const b of barbeiros) {
      await cliente.query(
        `INSERT INTO barbeiros (id, nome, email, cor, dias, chega, sai, almoco_inicio, almoco_fim)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)`,
        [
          b.id,
          b.nome,
          b.email,
          b.cor,
          b.dias,
          b.expediente.inicio,
          b.expediente.fim,
          b.almoco?.inicio,
          b.almoco?.fim,
        ],
      );
    }
  }
}
