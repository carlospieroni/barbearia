import { formatarData, formatarTelefone } from "../../lib/formatar";

export default function Canceladas({ titulo, reservas, nomeDoBarbeiro }) {
  return (
    <section className="canceladas">
      <h2>{titulo}</h2>
      <ul>
        {reservas.map((r) => (
          <li key={r.codigo}>
            <p>
              <strong>{r.clienteNome}</strong>
              {r.clienteTelefone && (
                <>
                  <br />
                  <a href={`tel:+55${r.clienteTelefone}`}>{formatarTelefone(r.clienteTelefone)}</a>
                </>
              )}
            </p>
            <p>
              {formatarData(r.data)}, {r.hora}
              <br />
              {r.servicoNome}
              {r.corteNome && ` (${r.corteNome})`} com {nomeDoBarbeiro(r.barbeiroId)}
            </p>
            <p>{r.motivo ? `Motivo: ${r.motivo}` : "Sem motivo informado"}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}
