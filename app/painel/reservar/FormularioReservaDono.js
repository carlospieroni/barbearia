"use client";

import { useActionState } from "react";
import { reservarNoPainel } from "../acoes";

export default function FormularioReservaDono({ servico, barbeiro, data, horas, sugestao }) {
  const [estado, acao, enviando] = useActionState(reservarNoPainel, {});

  return (
    <form className="formulario" action={acao}>
      <input type="hidden" name="servico" value={servico} />
      <input type="hidden" name="barbeiro" value={barbeiro} />
      <input type="hidden" name="data" value={data} />

      <label>
        Horário
        <select name="hora" key={estado.hora} defaultValue={estado.hora ?? sugestao}>
          {horas.map((hora) => (
            <option key={hora}>{hora}</option>
          ))}
        </select>
      </label>
      <label>
        Nome do cliente
        <input name="nome" defaultValue={estado.nome} maxLength={80} required />
      </label>
      <label>
        Telefone com DDD (se tiver)
        <input type="tel" name="telefone" defaultValue={estado.telefone} maxLength={20} />
      </label>

      {estado.erro && <p role="alert">{estado.erro}</p>}

      <button className="botao" type="submit" disabled={enviando}>
        {enviando ? "Reservando..." : "Confirmar reserva"}
      </button>
    </form>
  );
}
