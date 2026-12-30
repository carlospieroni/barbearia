import Link from "next/link";
import { retratos } from "../../dados/apresentacao";
import { formatarDiaPerto, formatarDias, formatarHora } from "../../lib/formatar";
import Foto from "./Foto";

export default function Equipe({ barbeiros, proximos, hoje }) {
  return (
    <section className="equipe" id="barbeiros">
      <h2>Escolha o seu barbeiro</h2>
      <ul>
        {barbeiros.map((barbeiro) => {
          const vaga = proximos.find((p) => p.barbeiroId === barbeiro.id);
          return (
            <li key={barbeiro.id}>
              <Foto foto={retratos[barbeiro.id]} />
              <h3>{barbeiro.nome}</h3>
              <p>
                {formatarDias(barbeiro.dias)}, das {formatarHora(barbeiro.expediente.inicio)} às{" "}
                {formatarHora(barbeiro.expediente.fim)}
              </p>
              {vaga && (
                <p>
                  Próxima vaga: {formatarDiaPerto(vaga.data, hoje)} às {vaga.hora}
                </p>
              )}
              <Link href={`/agendar?barbeiro=${barbeiro.id}`}>Agendar com {barbeiro.nome}</Link>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
