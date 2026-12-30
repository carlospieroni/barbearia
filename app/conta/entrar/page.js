import Link from "next/link";
import { redirect } from "next/navigation";
import { barbearia } from "../../../dados/barbearia";
import { clienteAtual } from "../../../lib/sessaoCliente";
import TelaDaConta from "../componentes/TelaDaConta";
import FormularioEntrar from "./FormularioEntrar";

export const metadata = { title: `Entrar | ${barbearia.nome}` };

export default async function PaginaEntrarCliente({ searchParams }) {
  if (await clienteAtual()) redirect("/conta");
  const voltar = String((await searchParams).voltar ?? "");

  return (
    <TelaDaConta titulo="Entrar" texto="Veja as suas reservas e marque o próximo horário.">
      <FormularioEntrar voltar={voltar} />
      <p className="outro-caminho">
        <Link href="/conta/esqueci">Esqueci minha senha</Link>
        <br />
        Ainda não tem conta?{" "}
        <Link href={`/conta/criar?${new URLSearchParams({ voltar })}`}>Criar conta</Link>
      </p>
    </TelaDaConta>
  );
}
