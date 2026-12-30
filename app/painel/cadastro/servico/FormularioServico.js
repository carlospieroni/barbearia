"use client";

import { useActionState } from "react";
import { gravarServico } from "../../acoes";

export default function FormularioServico({ id, inicial }) {
  const [estado, acao, enviando] = useActionState(gravarServico, inicial);

  return (
    <form className="formulario" action={acao}>
      <input type="hidden" name="id" value={id} />
      <label>
        Nome
        <input name="nome" defaultValue={estado.nome} maxLength={60} required />
      </label>
      <div className="dois-campos">
        <label>
          Preço em reais
          <input name="preco" inputMode="decimal" defaultValue={estado.preco} required />
        </label>
        <label>
          Duração em minutos
          <input
            type="number"
            name="duracao"
            min={5}
            max={480}
            defaultValue={estado.duracao}
            required
          />
        </label>
      </div>
      <label className="marcar">
        {/* O key faz a caixa voltar para a escolha feita, se houver erro. */}
        <input
          type="checkbox"
          name="ativo"
          value="sim"
          key={String(estado.ativo)}
          defaultChecked={estado.ativo}
        />
        Mostrar no site
      </label>

      {estado.erro && <p role="alert">{estado.erro}</p>}

      <button className="botao" type="submit" disabled={enviando}>
        {enviando ? "Salvando..." : "Salvar"}
      </button>
    </form>
  );
}
