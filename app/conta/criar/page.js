import Link from "next/link";
import { redirect } from "next/navigation";
import { barbearia } from "../../../dados/barbearia";
import { SENHA_MINIMA } from "../../../lib/conta";
import { clienteAtual } from "../../../lib/sessaoCliente";
import TelaDaConta from "../componentes/TelaDaConta";
import FormularioCriar from "./FormularioCriar";

export const metadata = { title: `Criar conta | ${barbearia.nome}` };

export default async function PaginaCriar({ searchParams }) {
  if (await clienteAtual()) redirect("/conta");
  const voltar = String((await searchParams).voltar ?? "");

  return (
    <TelaDaConta
      titulo="Criar conta"
      vantagens={[
        "A reserva chega no seu e-mail, com convite para a sua agenda",
        "Suas reservas ficam todas em um só lugar",
        "Nome e telefone já preenchidos na próxima vez",
      ]}
    >
      <FormularioCriar voltar={voltar} senhaMinima={SENHA_MINIMA} />
      <p className="outro-caminho">
        Já tem conta? <Link href={`/conta/entrar?${new URLSearchParams({ voltar })}`}>Entrar</Link>
      </p>
    </TelaDaConta>
  );
}
