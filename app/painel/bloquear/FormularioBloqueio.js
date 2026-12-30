"use client";

import { useActionState } from "react";
import { bloquear } from "../acoes";

export default function FormularioBloqueio({ barbeiros, dia }) {
  const [estado, acao, enviando] = useActionState(bloquear, { primeiroDia: dia });

  return (
    <form className="formulario" action={acao}>
      <label>
        Quem não vai atender
        {/* O key faz a lista voltar para a escolha feita, se houver erro. */}
        <select name="barbeiro" key={estado.barbeiroId} defaultValue={estado.barbeiroId}>
          <option value="">Todos (feriado)</option>
          {barbeiros.map((b) => (
            <option key={b.id} value={b.id}>
              {b.nome}
            </option>
          ))}
        </select>
      </label>

      <div className="dois-campos">
        <label>
          Primeiro dia
          <input type="date" name="primeiroDia" defaultValue={estado.primeiroDia} required />
        </label>
        <label>
          Último dia
          <input type="date" name="ultimoDia" defaultValue={estado.ultimoDia} />
        </label>
      </div>

      <div className="dois-campos">
        <label>
          Das
          <input type="time" name="inicio" defaultValue={estado.inicio} />
        </label>
        <label>
          Até as
          <input type="time" name="fim" defaultValue={estado.fim} />
        </label>
      </div>
      <p>Para bloquear o dia inteiro, deixe os horários vazios.</p>

      <label>
        Motivo (só aparece na sua agenda)
        <input name="motivo" defaultValue={estado.motivo} maxLength={60} />
      </label>

      {estado.erro && <p role="alert">{estado.erro}</p>}

      <button className="botao" type="submit" disabled={enviando}>
        {enviando ? "Bloqueando..." : "Bloquear horário"}
      </button>
    </form>
  );
}
