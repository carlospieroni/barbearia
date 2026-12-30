import Link from "next/link";
import { notFound } from "next/navigation";
import { barbearia } from "../../../../dados/barbearia";
import { buscarCadastro } from "../../../../lib/cadastro";
import { exigirDono } from "../../../../lib/sessao";
import Menu from "../../Menu";
import FormularioServico from "./FormularioServico";

export const metadata = { title: `Serviço | ${barbearia.nome}`, robots: { index: false } };

export default async function PaginaServico({ searchParams }) {
  await exigirDono();
  const { id } = await searchParams;
  const { todosServicos } = await buscarCadastro();
  const servico = todosServicos.find((s) => s.id === id);
  if (id && !servico) notFound();

  const inicial = servico
    ? {
        nome: servico.nome,
        preco: (servico.precoCentavos / 100).toFixed(2).replace(".", ","),
        duracao: servico.duracaoMin,
        ativo: servico.ativo,
      }
    : { ativo: true };

  return (
    <>
      <Menu atual="/painel/cadastro" />
      <main className="painel">
        <h1>{servico ? "Editar serviço" : "Novo serviço"}</h1>
        <FormularioServico id={servico?.id ?? ""} inicial={inicial} />
        <p>
          <Link href="/painel/cadastro">Voltar sem salvar</Link>
        </p>
      </main>
    </>
  );
}
