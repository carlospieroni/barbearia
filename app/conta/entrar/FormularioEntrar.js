"use client";

import { useActionState } from "react";
import { entrar } from "../acoes";

export default function FormularioEntrar({ voltar }) {
  const [estado, acao, enviando] = useActionState(entrar, {});

  return (
    <form className="formulario" action={acao}>
      <input type="hidden" name="voltar" value={voltar} />
      <label>
        E-mail
        <input
          type="email"
          name="email"
          defaultValue={estado.email}
          autoComplete="email"
          maxLength={254}
          required
        />
      </label>
      <label>
        Senha
        <input
          type="password"
          name="senha"
          autoComplete="current-password"
          maxLength={200}
          required
        />
      </label>
      {estado.erro && <p role="alert">{estado.erro}</p>}
      <button className="botao" type="submit" disabled={enviando}>
        {enviando ? "Entrando..." : "Entrar"}
      </button>
    </form>
  );
}
