"use client";

import { useActionState } from "react";
import { apagar } from "./acoes";

export default function FormularioApagar() {
  const [estado, acao, enviando] = useActionState(apagar, {});

  return (
    <form className="formulario" action={acao}>
      <label>
        Confirme com a sua senha
        <input type="password" name="senha" autoComplete="current-password" required />
      </label>
      {estado.erro && <p role="alert">{estado.erro}</p>}
      <button className="botao" type="submit" disabled={enviando}>
        Apagar conta
      </button>
    </form>
  );
}
