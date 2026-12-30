import Link from "next/link";
import { notFound } from "next/navigation";
import { barbearia, regrasDaAgenda } from "../../../dados/barbearia";
import { fotoDaReserva } from "../../../dados/cortes";
import { bancoConfigurado } from "../../../lib/banco";
import { buscarCadastro } from "../../../lib/cadastro";
import { formatarData, formatarPreco, formatarTelefone } from "../../../lib/formatar";
import { buscarReserva, TAMANHO_DO_MOTIVO } from "../../../lib/reservas";
import { cancelar } from "../../acoes";
import Faixa from "../../componentes/Faixa";
import Topo from "../../componentes/Topo";

export const metadata = {
  title: `Sua reserva | ${barbearia.nome}`,
  robots: { index: false },
};

// Página da reserva: endereço "/reserva/código"
// Quem tem o link pode cancelar, por isso o código é longo e aleatório.
export default async function PaginaReserva({ params }) {
  const { codigo } = await params;
  const reserva = bancoConfigurado() ? await buscarReserva(codigo) : null;
  if (!reserva) notFound();

  const { todosBarbeiros } = await buscarCadastro();
  const barbeiro = todosBarbeiros.find((b) => b.id === reserva.barbeiroId);
  const horasDePrazo = regrasDaAgenda.cancelamentoAteMin / 60;

  return (
    <>
      <Topo />
      <main>
        <Faixa
          titulo={reserva.cancelada ? "Reserva cancelada" : "Reserva confirmada"}
          foto={fotoDaReserva(reserva)}
        >
          <p className={reserva.cancelada ? "quando riscado" : "quando"}>
            {formatarData(reserva.data)}, às {reserva.hora}
          </p>
        </Faixa>

        <div className="pagina-larga duas-colunas">
          <section>
            <h2>Detalhes</h2>
            <dl className="resumo">
              <div>
                <dt>Serviço</dt>
                <dd>
                  {reserva.servicoNome}
                  {reserva.corteNome && ` (${reserva.corteNome})`}
                </dd>
              </div>
              <div>
                <dt>Barbeiro</dt>
                <dd>{barbeiro?.nome ?? "Nosso barbeiro"}</dd>
              </div>
              <div>
                <dt>Preço</dt>
                <dd>{formatarPreco(reserva.precoCentavos)}, pagos na barbearia</dd>
              </div>
              {barbearia.endereco && (
                <div>
                  <dt>Onde fica</dt>
                  <dd>{barbearia.endereco}</dd>
                </div>
              )}
            </dl>
          </section>

          <section>
            <h2>{reserva.cancelada ? "Quer marcar de novo?" : "Se precisar mudar"}</h2>
            {reserva.cancelada && (
              <Link className="botao" href="/agendar">
                Agendar outro horário
              </Link>
            )}
            {!reserva.cancelada && reserva.podeCancelar && (
              <>
                <p>
                  Guarde o endereço desta página. Por ele, você pode cancelar até {horasDePrazo}{" "}
                  horas antes.
                </p>
                {/* O formulário só aparece quando o cliente clica em "Preciso cancelar". */}
                <details className="cancelamento">
                  <summary>Preciso cancelar</summary>
                  <form className="formulario" action={cancelar}>
                    <input type="hidden" name="codigo" value={reserva.codigo} />
                    <label>
                      Motivo do cancelamento (opcional)
                      <textarea name="motivo" rows={3} maxLength={TAMANHO_DO_MOTIVO} />
                    </label>
                    <p>O barbeiro recebe o motivo junto com o aviso.</p>
                    <button className="botao" type="submit">
                      Cancelar reserva
                    </button>
                  </form>
                </details>
              </>
            )}
            {!reserva.cancelada && !reserva.podeCancelar && (
              <p>
                O prazo para cancelar por aqui terminou. Fale com a barbearia
                {barbearia.whatsapp && (
                  <>
                    {" "}
                    pelo WhatsApp:{" "}
                    <a href={`https://wa.me/55${barbearia.whatsapp}`}>
                      {formatarTelefone(barbearia.whatsapp)}
                    </a>
                  </>
                )}
                .
              </p>
            )}
          </section>
        </div>
      </main>
    </>
  );
}
