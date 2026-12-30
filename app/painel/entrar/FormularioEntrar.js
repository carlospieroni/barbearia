"use client";

import { useActionState } from "react";
import { entrar } from "../acoes";

export default function FormularioEntrar() {
  const [estado, acao, enviando] = useActionState(entrar, {});

  return (
    <form className="formulario" action={acao}>
      <label>
        Senha
        <input type="password" name="senha" autoComplete="current-password" required />
      </label>
      {estado.erro && <p role="alert">{estado.erro}</p>}
      <button className="botao" type="submit" disabled={enviando}>
        {enviando ? "Entrando..." : "Entrar"}
      </button>
    </form>
  );
}
