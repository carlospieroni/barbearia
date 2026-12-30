"use client";

import { useRouter } from "next/navigation";
import { useActionState, useEffect, useState } from "react";
import { formatarEnquantoDigita, formatarTelefone } from "../../lib/formatar";
import { reservar } from "../acoes";

// Sem hora escolhida, o formulário continua na página, mas escondido. É isso que
// guarda o nome e o telefone quando o cliente troca de horário.
export default function FormularioReserva({ pedido, hora, cliente }) {
  const [estado, acao, enviando] = useActionState(reservar, {});
  const router = useRouter();
  const [nome, setNome] = useState(cliente?.nome ?? "");
  const [telefone, setTelefone] = useState(formatarTelefone(cliente?.telefone ?? ""));

  // O horário foi ocupado: mostra os que sobraram, sem apagar o que foi digitado.
  useEffect(() => {
    if (estado.voltarPara) router.replace(estado.voltarPara, { scroll: false });
  }, [estado, router]);

  return (
    <form className="formulario" action={acao} style={hora ? undefined : { display: "none" }}>
      {Object.entries({ ...pedido, hora }).map(([campo, valor]) => (
        <input key={campo} type="hidden" name={campo} value={valor ?? ""} />
      ))}

      <label>
        Seu nome
        <input
          name="nome"
          value={nome}
          onChange={(e) => setNome(e.target.value)}
          autoComplete="name"
          maxLength={80}
          required
        />
      </label>

      <label>
        Telefone com DDD
        <input
          type="tel"
          name="telefone"
          value={telefone}
          onChange={(e) => setTelefone(formatarEnquantoDigita(e.target.value))}
          autoComplete="tel-national"
          placeholder="(11) 91234-5678"
          maxLength={20}
          required
        />
      </label>

      {/* O erro vale só para o horário que o cliente tentou reservar. */}
      {estado.erro && estado.hora === hora && <p role="alert">{estado.erro}</p>}

      <button className="botao" type="submit" disabled={enviando}>
        {enviando ? "Reservando..." : "Confirmar reserva"}
      </button>
    </form>
  );
}
