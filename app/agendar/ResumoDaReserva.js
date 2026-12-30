import { formatarData, formatarPreco } from "../../lib/formatar";

export default function ResumoDaReserva({ servico, corte, barbeiro, data, hora }) {
  return (
    <dl className="resumo">
      <div>
        <dt>Serviço</dt>
        <dd>
          {servico.nome}
          {corte && ` (${corte.nome})`}
        </dd>
      </div>
      <div>
        <dt>Barbeiro</dt>
        <dd>{barbeiro?.nome ?? "Qualquer um"}</dd>
      </div>
      <div>
        <dt>Dia</dt>
        <dd>{formatarData(data)}</dd>
      </div>
      <div>
        <dt>Hora</dt>
        <dd className={hora ? undefined : "falta"}>{hora ?? "Escolha um horário"}</dd>
      </div>
      <div>
        <dt>Preço</dt>
        <dd>{formatarPreco(servico.precoCentavos)}, pagos na barbearia</dd>
      </div>
    </dl>
  );
}
