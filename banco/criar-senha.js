// Cria ou troca a senha do dono. Rode com: npm run senha
// Grava só o resumo da senha no .env.local, sem mexer nas outras linhas.
import { randomBytes } from "node:crypto";
import { readFile, writeFile } from "node:fs/promises";
import { resumirSenha } from "../lib/senha.js";

const ARQUIVO = new URL("../.env.local", import.meta.url);
const TAMANHO_MINIMO = 10;

// Lê o que for digitado sem mostrar na tela.
function perguntarSenha(pergunta) {
  return new Promise((resolver) => {
    const { stdin, stdout } = process;
    let senha = "";
    stdout.write(pergunta);
    stdin.setRawMode(true);
    stdin.setEncoding("utf8");
    stdin.resume();

    function aoDigitar(texto) {
      for (const tecla of texto) {
        if (tecla === "\u0003") process.exit(1); // Ctrl+C
        if (tecla === "\r" || tecla === "\n") {
          stdin.off("data", aoDigitar);
          stdin.setRawMode(false);
          stdin.pause();
          stdout.write("\n");
          return resolver(senha);
        }
        if (tecla === "\u007f" || tecla === "\b") senha = senha.slice(0, -1);
        else senha += tecla;
      }
    }
    stdin.on("data", aoDigitar);
  });
}

if (!process.stdin.isTTY) {
  console.error("Rode este comando direto no terminal.");
  process.exit(1);
}

const senha = await perguntarSenha("Nova senha do dono (não aparece enquanto digita): ");
if (senha.length < TAMANHO_MINIMO) {
  console.error(`A senha precisa ter pelo menos ${TAMANHO_MINIMO} caracteres. Rode de novo.`);
  process.exit(1);
}
if ((await perguntarSenha("Digite a senha de novo: ")) !== senha) {
  console.error("As senhas são diferentes. Rode de novo.");
  process.exit(1);
}

const atual = await readFile(ARQUIVO, "utf8").catch(() => "");
// O segredo assina os logins dos clientes. Mantém o que já existe, para trocar a
// senha do dono não tirar todo mundo da conta.
const segredo =
  /^SESSAO_SEGREDO="?([^"\r\n]+)"?/m.exec(atual)?.[1] ?? randomBytes(32).toString("hex");
const outrasLinhas = atual
  .split(/\r?\n/)
  .filter((linha) => !/^(DONO_SENHA|SESSAO_SEGREDO)=/.test(linha))
  .join("\n")
  .trimEnd();

await writeFile(
  ARQUIVO,
  `${outrasLinhas}
DONO_SENHA="${await resumirSenha(senha)}"
SESSAO_SEGREDO="${segredo}"
`,
);
console.log("Pronto: senha gravada. Entre em http://localhost:3000/painel");
