"use client";

import { useActionState } from "react";
import { reenviarConfirmacao } from "./acoes";

export default function ReenviarConfirmacao({ email }) {
  const [estado, acao, enviando] = useActionState(reenviarConfirmacao, {});

  return (
    <form className="lembrete" action={acao}>
      <p>
        <strong>Confirme o seu e-mail.</strong> Enviamos um link para {email}. Depois disso, as suas
        reservas chegam por e-mail.
      </p>
      {estado.mensagem && <p role="status">{estado.mensagem}</p>}
      <button className="botao-discreto" type="submit" disabled={enviando}>
        Enviar o link de novo
      </button>
    </form>
  );
}
