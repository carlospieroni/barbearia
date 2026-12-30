// Freio contra tentativas repetidas, por exemplo de adivinhar uma senha.
// A contagem fica no banco, para valer em todos os servidores do site.
import { createHash } from "node:crypto";
import { bancoConfigurado, consultar, TABELA_NAO_EXISTE } from "./banco.js";

const naMemoria = new Map();

// Conta mais uma tentativa e diz se ela passou do limite dentro do prazo.
export async function passouDoLimite(chave, limite, segundos = 60) {
  // Guarda só um resumo, porque a chave pode ter o e-mail ou o IP da pessoa.
  const resumo = createHash("sha256")
    .update(`${process.env.SESSAO_SEGREDO}:${chave}`)
    .digest("hex");
  return (await contar(resumo, segundos)) > limite;
}

async function contar(chave, segundos) {
  if (!bancoConfigurado()) return contarNaMemoria(chave, segundos);
  try {
    // Um comando só, para duas tentativas simultâneas não contarem como uma.
    const { rows } = await consultar(
      `INSERT INTO tentativas AS t (chave, total, vence_em)
       VALUES ($1, 1, now() + make_interval(secs => $2))
       ON CONFLICT (chave) DO UPDATE
          SET total = CASE WHEN t.vence_em <= now() THEN 1 ELSE t.total + 1 END,
              vence_em = CASE WHEN t.vence_em <= now() THEN EXCLUDED.vence_em ELSE t.vence_em END
       RETURNING total`,
      [chave, segundos],
    );
    // Na primeira tentativa de cada um, aproveita para apagar as vencidas.
    if (rows[0].total === 1) await consultar("DELETE FROM tentativas WHERE vence_em <= now()");
    return rows[0].total;
  } catch (erro) {
    if (erro.code !== TABELA_NAO_EXISTE) throw erro;
    console.warn("Falta a tabela de tentativas. Rode: npm run banco");
    return contarNaMemoria(chave, segundos);
  }
}

// Usada enquanto a tabela não existe. Vale para cada servidor separadamente.
function contarNaMemoria(chave, segundos, agora = Date.now()) {
  for (const [outra, { ate }] of naMemoria) {
    if (ate <= agora) naMemoria.delete(outra);
  }
  const contagem = naMemoria.get(chave) ?? { total: 0, ate: agora + segundos * 1000 };
  contagem.total += 1;
  naMemoria.set(chave, contagem);
  return contagem.total;
}
