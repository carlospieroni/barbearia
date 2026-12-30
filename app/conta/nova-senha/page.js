import { barbearia } from "../../../dados/barbearia";
import { SENHA_MINIMA } from "../../../lib/conta";
import TelaDaConta from "../componentes/TelaDaConta";
import FormularioNovaSenha from "./FormularioNovaSenha";

export const metadata = { title: `Nova senha | ${barbearia.nome}`, robots: { index: false } };

export default async function PaginaNovaSenha({ searchParams }) {
  const { codigo } = await searchParams;

  return (
    <TelaDaConta titulo="Criar senha nova">
      <FormularioNovaSenha codigo={String(codigo ?? "")} senhaMinima={SENHA_MINIMA} />
    </TelaDaConta>
  );
}
