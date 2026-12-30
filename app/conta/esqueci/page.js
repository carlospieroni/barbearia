import Link from "next/link";
import { barbearia } from "../../../dados/barbearia";
import TelaDaConta from "../componentes/TelaDaConta";
import FormularioEsqueci from "./FormularioEsqueci";

export const metadata = { title: `Esqueci minha senha | ${barbearia.nome}` };

export default function PaginaEsqueci() {
  return (
    <TelaDaConta
      titulo="Esqueci minha senha"
      texto="Enviamos um link para o seu e-mail, e você cria uma senha nova."
    >
      <FormularioEsqueci />
      <p className="outro-caminho">
        <Link href="/conta/entrar">Voltar para entrar</Link>
      </p>
    </TelaDaConta>
  );
}
