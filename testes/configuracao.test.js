import assert from "node:assert/strict";
import { test } from "node:test";
import { conferirConfiguracao, enderecoPublicado } from "../lib/configuracao.js";

const completa = {
  DATABASE_URL: "postgresql://exemplo",
  DONO_SENHA: "sal:resumo",
  SESSAO_SEGREDO: "segredo-so-para-o-teste",
  RESEND_API_KEY: "chave-de-teste",
  EMAIL_REMETENTE: "agenda@exemplo.com",
  ENDERECO_DO_SITE: "https://exemplo.com",
};

test("configuração completa não tem erros nem avisos", () => {
  assert.deepEqual(conferirConfiguracao(completa), { erros: [], avisos: [] });
});

test("cada variável obrigatória que falta aparece pelo nome", () => {
  const obrigatorias = [
    "DATABASE_URL",
    "DONO_SENHA",
    "SESSAO_SEGREDO",
    "RESEND_API_KEY",
    "ENDERECO_DO_SITE",
  ];
  for (const nome of obrigatorias) {
    const { erros } = conferirConfiguracao({ ...completa, [nome]: "" });
    assert.equal(erros.length, 1, nome);
    assert.match(erros[0], new RegExp(nome));
  }
});

test("o endereço do site precisa ser https, sem barra no fim", () => {
  for (const endereco of ["http://localhost:3000", "exemplo.com", "https://exemplo.com/"]) {
    const { erros } = conferirConfiguracao({ ...completa, ENDERECO_DO_SITE: endereco });
    assert.equal(erros.length, 1, endereco);
    assert.match(erros[0], /ENDERECO_DO_SITE/);
  }
});

test("sem ENDERECO_DO_SITE, vale o endereço que a Vercel informa", () => {
  const naVercel = {
    ...completa,
    ENDERECO_DO_SITE: "",
    VERCEL_PROJECT_PRODUCTION_URL: "barbearia.vercel.app",
  };
  assert.deepEqual(conferirConfiguracao(naVercel).erros, []);
  assert.equal(enderecoPublicado(naVercel), "https://barbearia.vercel.app");
  assert.equal(
    enderecoPublicado({ ...naVercel, ENDERECO_DO_SITE: "https://exemplo.com" }),
    "https://exemplo.com",
  );
});

test("EMAIL_DE_TESTE é recusado no site publicado", () => {
  const { erros } = conferirConfiguracao({ ...completa, EMAIL_DE_TESTE: "eu@exemplo.com" });
  assert.equal(erros.length, 1);
  assert.match(erros[0], /EMAIL_DE_TESTE/);
});

test("sem EMAIL_REMETENTE o site abre, mas avisa", () => {
  const { erros, avisos } = conferirConfiguracao({ ...completa, EMAIL_REMETENTE: "" });
  assert.deepEqual(erros, []);
  assert.match(avisos[0], /EMAIL_REMETENTE/);
});
