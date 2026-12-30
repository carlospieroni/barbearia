import { redirect } from "next/navigation";
import { barbearia } from "../../../dados/barbearia";
import { donoEntrou } from "../../../lib/sessao";
import TelaDaConta from "../../conta/componentes/TelaDaConta";
import FormularioEntrar from "./FormularioEntrar";

export const metadata = { title: `Entrar | ${barbearia.nome}`, robots: { index: false } };

export default async function PaginaEntrar() {
  if (await donoEntrou()) redirect("/painel");

  return (
    <TelaDaConta titulo="Área da barbearia" texto="Agenda, reservas, preços e barbeiros.">
      <FormularioEntrar />
    </TelaDaConta>
  );
}
