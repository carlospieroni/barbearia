"use client";

import Link from "next/link";
import { useActionState } from "react";
import { confirmar } from "../acoes";

export default function FormularioConfirmar({ codigo }) {
  const [estado, acao, enviando] = useActionState(confirmar, {});

  return (
    <form className="formulario" action={acao}>
      <input type="hidden" name="codigo" value={codigo} />
      {estado.erro && (
        <p role="alert">
          {estado.erro} <Link href="/conta">Ir para a minha conta</Link>
        </p>
      )}
      <button className="botao" type="submit" disabled={enviando}>
        Confirmar meu e-mail
      </button>
    </form>
  );
}
