// Quem pode fazer o quê: login do dono, contas e limite de tentativas.
import assert from "node:assert/strict";
import { beforeEach, mock, test } from "node:test";
import { usarBancoDeTeste } from "./apoio/banco.js";
import { formulario, navegador, redirecionamentoDe } from "./apoio/next.js";

process.env.SESSAO_SEGREDO = "segredo-so-para-o-teste";
const { resumirSenha } = await import("../lib/senha.js");
process.env.DONO_SENHA = await resumirSenha("senha-do-dono-de-teste");

const painel = await import("../app/painel/acoes.js");
const conta = await import("../app/conta/acoes.js");
const { donoEntrou } = await import("../lib/sessao.js");
const { clienteAtual } = await import("../lib/sessaoCliente.js");
const { buscarContaPorEmail } = await import("../lib/conta.js");
const { passouDoLimite } = await import("../lib/limite.js");
const { consultar } = await import("../lib/banco.js");

usarBancoDeTeste();
beforeEach(() => {
  navegador.cookies.clear();
  navegador.depois.length = 0;
  navegador.ip = "203.0.113.1";
});

const entrarNoPainel = (senha) => painel.entrar({}, formulario({ senha }));
const novaConta = {
  nome: "Ana Souza",
  telefone: "+55 (11) 91234-5678",
  email: "ana@example.com",
  senha: "cadeira-azul",
  senhaDeNovo: "cadeira-azul",
  termos: "sim",
};
const criarConta = () => redirecionamentoDe(() => conta.criar({}, formulario(novaConta)));

test("sem login, toda ação do painel manda para a tela de entrar", async () => {
  // Percorre todas as ações do arquivo, para uma nova não ficar sem proteção.
  for (const [nome, acao] of Object.entries(painel)) {
    if (nome === "entrar") continue;
    const destino = await redirecionamentoDe(() =>
      // As ações com useActionState recebem o estado antes do formulário.
      acao.length === 2 ? acao({}, formulario({})) : acao(formulario({})),
    );
    assert.equal(destino, "/painel/entrar", nome);
  }
});

test("a senha certa abre o painel, e um cookie alterado não", async () => {
  assert.equal((await entrarNoPainel("errada")).erro, "Senha incorreta.");
  assert.equal(await donoEntrou(), false);

  assert.equal(await redirecionamentoDe(() => entrarNoPainel("senha-do-dono-de-teste")), "/painel");
  assert.equal(await donoEntrou(), true);

  const cookie = navegador.cookies.get("sessao_dono");
  navegador.cookies.set("sessao_dono", `9${cookie}`);
  assert.equal(await donoEntrou(), false);
});

test("lê o cookie mesmo sem as variáveis, para a página nunca ficar fixa", async () => {
  const { SESSAO_SEGREDO } = process.env;
  delete process.env.SESSAO_SEGREDO;
  try {
    for (const conferir of [donoEntrou, clienteAtual]) {
      const antes = navegador.leiturasDeCookie;
      await conferir();
      assert.equal(navegador.leiturasDeCookie, antes + 1);
    }
  } finally {
    process.env.SESSAO_SEGREDO = SESSAO_SEGREDO;
  }
});

test("quem erra a senha muitas vezes não bloqueia o dono em outro endereço", async () => {
  for (let i = 0; i < 10; i++) await entrarNoPainel("errada");
  assert.match((await entrarNoPainel("senha-do-dono-de-teste")).erro, /Muitas tentativas/);

  navegador.ip = "198.51.100.7";
  assert.equal(await redirecionamentoDe(() => entrarNoPainel("senha-do-dono-de-teste")), "/painel");
});

test("o limite fica no banco e vence depois do prazo", async () => {
  assert.equal(await passouDoLimite("teste", 1), false);
  assert.equal(await passouDoLimite("teste", 1), true);
  const { rows } = await consultar("SELECT chave FROM tentativas");
  assert.ok(!rows[0].chave.includes("teste")); // guarda só um resumo do IP ou e-mail

  await consultar("UPDATE tentativas SET vence_em = now()");
  assert.equal(await passouDoLimite("teste", 1), false);
});

test("sem a tabela nova, o limite continua valendo na memória", async () => {
  mock.method(console, "warn", () => {});
  await consultar("ALTER TABLE tentativas RENAME TO tentativas_fora");
  try {
    assert.equal(await passouDoLimite("antes-do-comando", 1), false);
    assert.equal(await passouDoLimite("antes-do-comando", 1), true);
  } finally {
    await consultar("ALTER TABLE tentativas_fora RENAME TO tentativas");
  }
});

test("cria a conta, entra, e a senha trocada encerra o login antigo", async () => {
  assert.equal(await criarConta(), "/conta");
  const cliente = await clienteAtual();
  assert.equal(cliente.telefone, "11912345678");
  assert.equal(cliente.senha, undefined);

  const { criarCodigo } = await import("../lib/linksDaConta.js");
  const codigo = criarCodigo("senha", await buscarContaPorEmail("ana@example.com"));
  const antigo = navegador.cookies.get("sessao_cliente");
  const trocar = () =>
    conta.gravarSenhaNova(
      {},
      formulario({ codigo, senha: "mesa-verde", senhaDeNovo: "mesa-verde" }),
    );
  assert.equal(await redirecionamentoDe(trocar), "/conta?aviso=senha");
  assert.match((await trocar()).erro, /já foi usado/);

  navegador.cookies.set("sessao_cliente", antigo);
  assert.equal(await clienteAtual(), null);
});

test("abrir o link de confirmar duas vezes envia as reservas uma vez só", async () => {
  await criarConta();
  navegador.depois.length = 0;
  const { criarCodigo } = await import("../lib/linksDaConta.js");
  const codigo = criarCodigo("confirmar", await buscarContaPorEmail("ana@example.com"));
  for (let i = 0; i < 2; i++) {
    const destino = await redirecionamentoDe(() => conta.confirmar({}, formulario({ codigo })));
    assert.equal(destino, "/conta/confirmar?pronto=sim");
  }
  assert.equal(navegador.depois.length, 1);
});
