"use client";

import { useActionState } from "react";
import { gravarBarbeiro } from "../../acoes";

const nomesDosDias = ["Domingo", "Segunda", "Terça", "Quarta", "Quinta", "Sexta", "Sábado"];

export default function FormularioBarbeiro({ id, inicial, cores }) {
  const [estado, acao, enviando] = useActionState(gravarBarbeiro, inicial);

  return (
    <form className="formulario" action={acao}>
      <input type="hidden" name="id" value={id} />
      <label>
        Nome
        <input name="nome" defaultValue={estado.nome} maxLength={60} required />
      </label>
      <label>
        E-mail que recebe os avisos
        <input type="email" name="email" defaultValue={estado.email} maxLength={254} required />
      </label>

      {/* O key faz as escolhas voltarem para o que foi marcado, se houver erro. */}
      <fieldset key={estado.dias.join()}>
        <legend>Dias em que atende</legend>
        {nomesDosDias.map((nome, dia) => (
          <label key={dia} className="marcar">
            <input
              type="checkbox"
              name="dias"
              value={dia}
              defaultChecked={estado.dias.includes(dia)}
            />
            {nome}
          </label>
        ))}
      </fieldset>

      <div className="dois-campos">
        <label>
          Chega às
          <input type="time" name="chega" defaultValue={estado.chega} required />
        </label>
        <label>
          Sai às
          <input type="time" name="sai" defaultValue={estado.sai} required />
        </label>
        <label>
          Almoço das
          <input type="time" name="almocoInicio" defaultValue={estado.almocoInicio} />
        </label>
        <label>
          Até as
          <input type="time" name="almocoFim" defaultValue={estado.almocoFim} />
        </label>
      </div>
      <p>Se não parar para o almoço, deixe os dois horários vazios.</p>

      <label>
        Cor na agenda
        <select name="cor" key={estado.cor} defaultValue={estado.cor}>
          {Object.entries(cores).map(([valor, nome]) => (
            <option key={valor} value={valor}>
              {nome}
            </option>
          ))}
        </select>
      </label>
      <label className="marcar">
        <input
          type="checkbox"
          name="ativo"
          value="sim"
          key={String(estado.ativo)}
          defaultChecked={estado.ativo}
        />
        Mostrar no site e aceitar reservas
      </label>

      {estado.erro && <p role="alert">{estado.erro}</p>}

      <button className="botao" type="submit" disabled={enviando}>
        {enviando ? "Salvando..." : "Salvar"}
      </button>
    </form>
  );
}
