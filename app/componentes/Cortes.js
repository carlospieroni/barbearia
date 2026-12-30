import Link from "next/link";
import { cortes } from "../../dados/cortes";
import { formatarPreco } from "../../lib/formatar";
import Foto from "./Foto";

// Galeria de cortes da página inicial. O preço vem do serviço, que está no banco.
export default function Cortes({ servicos }) {
  return (
    <section className="cortes" id="cortes">
      <h2>Cortes que fazemos</h2>
      <p>Escolha pela foto: o barbeiro recebe o nome do corte junto com a reserva.</p>
      <ul>
        {cortes.map((corte) => {
          // Se o dono tirou o serviço do site, o cliente escolhe outro na próxima tela.
          const servico = servicos.find((s) => s.id === corte.servicoId);
          return (
            <li key={corte.id}>
              <Foto foto={corte.foto} />
              <h3>{corte.nome}</h3>
              <p>{corte.descricao}</p>
              <p>Combina com: {corte.combina}.</p>
              <Link
                href={servico ? `/agendar?servico=${servico.id}&corte=${corte.id}` : "/agendar"}
                aria-label={`Agendar ${corte.nome}`}
              >
                Agendar{servico && ` ${servico.nome}, ${formatarPreco(servico.precoCentavos)}`}
              </Link>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
