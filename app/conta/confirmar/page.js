import Link from "next/link";
import { barbearia } from "../../../dados/barbearia";
import TelaDaConta from "../componentes/TelaDaConta";
import FormularioConfirmar from "./FormularioConfirmar";

export const metadata = { title: `Confirmar e-mail | ${barbearia.nome}`, robots: { index: false } };

// Pede um clique em vez de confirmar ao abrir, porque alguns programas de
// e-mail abrem os links sozinhos para procurar vírus.
export default async function PaginaConfirmar({ searchParams }) {
  const { codigo, pronto } = await searchParams;

  return (
    <TelaDaConta
      titulo={pronto ? "E-mail confirmado" : "Confirmar e-mail"}
      texto={
        pronto
          ? "As suas reservas agora chegam por e-mail."
          : "Falta só um clique para as reservas chegarem no seu e-mail."
      }
    >
      {pronto ? (
        <p>
          <Link className="botao" href="/conta">
            Ver minha conta
          </Link>
        </p>
      ) : (
        <FormularioConfirmar codigo={String(codigo ?? "")} />
      )}
    </TelaDaConta>
  );
}
