"use client";

import { useActionState } from "react";
import { pedirSenhaNova } from "../acoes";

export default function FormularioEsqueci() {
  const [estado, acao, enviando] = useActionState(pedirSenhaNova, {});

  if (estado.enviado) {
    return (
      <p role="status">
        Se houver uma conta com esse e-mail, o link para criar uma senha nova chega em instantes.
        Ele vale por 1 hora. Veja também a caixa de spam.
      </p>
    );
  }
  return (
    <form className="formulario" action={acao}>
      <label>
        E-mail da sua conta
        <input
          type="email"
          name="email"
          defaultValue={estado.email}
          autoComplete="email"
          maxLength={254}
          required
        />
      </label>
      {estado.erro && <p role="alert">{estado.erro}</p>}
      <button className="botao" type="submit" disabled={enviando}>
        Receber o link
      </button>
    </form>
  );
}
