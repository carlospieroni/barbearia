import Link from "next/link";
import { notFound } from "next/navigation";
import { barbearia } from "../../../../dados/barbearia";
import { buscarCadastro, cores } from "../../../../lib/cadastro";
import { exigirDono } from "../../../../lib/sessao";
import Menu from "../../Menu";
import FormularioBarbeiro from "./FormularioBarbeiro";

export const metadata = { title: `Barbeiro | ${barbearia.nome}`, robots: { index: false } };

export default async function PaginaBarbeiro({ searchParams }) {
  await exigirDono();
  const { id } = await searchParams;
  const { todosBarbeiros } = await buscarCadastro();
  const barbeiro = todosBarbeiros.find((b) => b.id === id);
  if (id && !barbeiro) notFound();

  // Para um barbeiro novo, sugere a primeira cor que ninguém usa.
  const livre = Object.keys(cores).find((cor) => !todosBarbeiros.some((b) => b.cor === cor));
  const inicial = barbeiro
    ? {
        nome: barbeiro.nome,
        email: barbeiro.email,
        cor: barbeiro.cor,
        dias: barbeiro.dias,
        chega: barbeiro.expediente.inicio,
        sai: barbeiro.expediente.fim,
        almocoInicio: barbeiro.almoco?.inicio,
        almocoFim: barbeiro.almoco?.fim,
        ativo: barbeiro.ativo,
      }
    : { cor: livre, dias: [2, 3, 4, 5, 6], ativo: true };

  return (
    <>
      <Menu atual="/painel/cadastro" />
      <main className="painel">
        <h1>{barbeiro ? "Editar barbeiro" : "Novo barbeiro"}</h1>
        <FormularioBarbeiro id={barbeiro?.id ?? ""} inicial={inicial} cores={cores} />
        <p>
          <Link href="/painel/cadastro">Voltar sem salvar</Link>
        </p>
      </main>
    </>
  );
}
