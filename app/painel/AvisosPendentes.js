import { formatarData } from "../../lib/formatar";
import { tentarAvisoDeNovo } from "./acoes";

export default function AvisosPendentes({ avisos, nomeDoBarbeiro }) {
  if (avisos.length === 0) return null;

  return (
    <section className="aviso avisos-pendentes">
      <h2>E-mails que não foram enviados</h2>
      <ul>
        {avisos.map((a) => (
          <li key={`${a.codigo}-${a.quem}`}>
            <p>
              <strong>
                {a.quem === "barbeiro" ? nomeDoBarbeiro(a.barbeiroId) : a.clienteNome} não recebeu o
                aviso
              </strong>
              <br />
              {a.cancelada ? "Cancelamento" : "Reserva"} de {a.clienteNome}, {formatarData(a.data)},{" "}
              {a.hora}
            </p>
            <form action={tentarAvisoDeNovo}>
              <input type="hidden" name="codigo" value={a.codigo} />
              <input type="hidden" name="quem" value={a.quem} />
              <button className="botao-claro" type="submit">
                Tentar de novo
              </button>
            </form>
          </li>
        ))}
      </ul>
    </section>
  );
}
