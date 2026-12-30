import Link from "next/link";
import { formatarPreco, formatarTelefone } from "../../lib/formatar";

export default function ResumoDeHoje({ reservas, hora, nomeDoBarbeiro, hoje }) {
  const faltam = reservas.filter((r) => r.fim > hora);
  const [proxima] = faltam.filter((r) => r.inicio >= hora);
  const total = reservas.reduce((soma, r) => soma + r.precoCentavos, 0);

  return (
    <section className="resumo-de-hoje" aria-label="Resumo de hoje">
      <div className="proximo-cliente">
        <h2>Próximo cliente de hoje</h2>
        {proxima ? (
          <>
            <p className="destaque">
              {proxima.inicio}, {proxima.clienteNome}
            </p>
            <p>
              {proxima.servicoNome}
              {proxima.corteNome && ` (${proxima.corteNome})`} com{" "}
              {nomeDoBarbeiro(proxima.barbeiroId)}
              {proxima.clienteTelefone && (
                <>
                  .{" "}
                  <a href={`tel:+55${proxima.clienteTelefone}`}>
                    {formatarTelefone(proxima.clienteTelefone)}
                  </a>
                </>
              )}
            </p>
          </>
        ) : (
          <p className="destaque">Ninguém mais hoje</p>
        )}
      </div>
      <div>
        <h2>Reservas de hoje</h2>
        <p className="destaque">{reservas.length}</p>
        {reservas.length > 0 && (
          <p>{faltam.length > 0 ? `${faltam.length} por terminar` : "Todas já terminaram"}</p>
        )}
      </div>
      <div>
        <h2>Valor das reservas de hoje</h2>
        <p className="destaque">{formatarPreco(total)}</p>
        <p>
          <Link href={`/painel?visao=dia&data=${hoje}`}>Ver o dia</Link>
        </p>
      </div>
    </section>
  );
}
