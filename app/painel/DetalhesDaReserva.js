import Link from "next/link";
import { formatarData, formatarPreco, formatarTelefone } from "../../lib/formatar";
import { cancelarNoPainel } from "./acoes";

export default function DetalhesDaReserva({ reserva, barbeiro, fechar }) {
  return (
    <section className="detalhes">
      <h2>{reserva.clienteNome}</h2>
      <dl className="resumo">
        <div>
          <dt>Quando</dt>
          <dd>
            {formatarData(reserva.data)}, das {reserva.inicio} às {reserva.fim}
          </dd>
        </div>
        <div>
          <dt>Serviço</dt>
          <dd>
            {reserva.servicoNome}
            {reserva.corteNome && ` (${reserva.corteNome})`}
          </dd>
        </div>
        <div>
          <dt>Barbeiro</dt>
          <dd>{barbeiro}</dd>
        </div>
        <div>
          <dt>Preço</dt>
          <dd>{formatarPreco(reserva.precoCentavos)}</dd>
        </div>
        <div>
          <dt>Telefone</dt>
          <dd>
            {reserva.clienteTelefone ? (
              <a href={`tel:+55${reserva.clienteTelefone}`}>
                {formatarTelefone(reserva.clienteTelefone)}
              </a>
            ) : (
              "Não informado"
            )}
          </dd>
        </div>
      </dl>
      <p>
        {reserva.temEmail
          ? "Se você cancelar, o cliente recebe um aviso por e-mail."
          : "O cliente não recebe aviso do cancelamento. Ligue para ele."}
      </p>
      <div className="barra">
        <Link className="botao-claro" href={fechar} scroll={false}>
          Fechar
        </Link>
      </div>
      {/* Dois cliques, porque não dá para desfazer. O key fecha a pergunta ao
                abrir outra reserva. */}
      <details className="cancelamento" key={reserva.codigo}>
        <summary>Cancelar reserva</summary>
        <form action={cancelarNoPainel}>
          <input type="hidden" name="codigo" value={reserva.codigo} />
          <p>O horário volta a ficar livre no site, e não dá para desfazer.</p>
          <button className="perigo" type="submit">
            Sim, cancelar a reserva
          </button>
        </form>
      </details>
    </section>
  );
}
