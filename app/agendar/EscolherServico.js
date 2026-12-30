import Link from "next/link";
import { ambiente, descricoes, retratos } from "../../dados/apresentacao";
import { fotos } from "../../dados/fotos";
import { formatarPreco } from "../../lib/formatar";
import Faixa from "../componentes/Faixa";
import Foto from "../componentes/Foto";

export default function EscolherServico({ servicos, barbeiro }) {
  return (
    <>
      <Faixa titulo="Agendar horário" foto={barbeiro ? retratos[barbeiro.id] : ambiente.fotos[0]}>
        <p>Escolha o serviço, o dia e a hora. Você paga na barbearia.</p>
      </Faixa>
      <div className="pagina-larga">
        <h2>Qual serviço você quer{barbeiro && ` com ${barbeiro.nome}`}?</h2>
        <ul className="cartoes-de-servico">
          {servicos.map((s) => (
            <li key={s.id}>
              <Link href={`/agendar?servico=${s.id}${barbeiro ? `&barbeiro=${barbeiro.id}` : ""}`}>
                <Foto foto={fotos[s.id]} />
                <strong>{s.nome}</strong>
                <strong>{formatarPreco(s.precoCentavos)}</strong>
                {descricoes[s.id] && <span>{descricoes[s.id]}</span>}
                <span className="duracao">{s.duracaoMin} minutos</span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </>
  );
}
