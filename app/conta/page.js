import Link from "next/link";
import { redirect } from "next/navigation";
import { capa } from "../../dados/apresentacao";
import { barbearia } from "../../dados/barbearia";
import { fotoDaReserva } from "../../dados/cortes";
import { buscarCadastro } from "../../lib/cadastro";
import { formatarData, formatarTelefone } from "../../lib/formatar";
import { buscarReservasDaConta } from "../../lib/reservas";
import { clienteAtual } from "../../lib/sessaoCliente";
import Faixa from "../componentes/Faixa";
import Foto from "../componentes/Foto";
import Topo from "../componentes/Topo";
import { sair } from "./acoes";
import FormularioApagar from "./FormularioApagar";
import ReenviarConfirmacao from "./ReenviarConfirmacao";
import "./minha-conta.css";

export const metadata = { title: `Minha conta | ${barbearia.nome}`, robots: { index: false } };

export default async function PaginaConta({ searchParams }) {
  const cliente = await clienteAtual();
  if (!cliente) redirect("/conta/entrar");

  const { aviso } = await searchParams;
  const [reservas, { todosBarbeiros }] = await Promise.all([
    buscarReservasDaConta(cliente.id),
    buscarCadastro(),
  ]);

  const proximas = reservas.filter((r) => !r.cancelada && !r.passou).reverse();
  const anteriores = reservas.filter((r) => r.cancelada || r.passou);
  const nomeDoBarbeiro = (id) => todosBarbeiros.find((b) => b.id === id)?.nome ?? "nosso barbeiro";

  return (
    <>
      <Topo semConta />
      <main>
        <Faixa titulo={`Olá, ${cliente.nome.split(" ")[0]}`} foto={capa}>
          <Link className="botao" href="/agendar">
            Agendar horário
          </Link>
        </Faixa>

        <div className="pagina-larga duas-colunas">
          <div>
            {aviso === "senha" && <p role="status">Senha trocada.</p>}
            {!cliente.emailConfirmado && <ReenviarConfirmacao email={cliente.email} />}

            <section>
              <h2>Próximas reservas</h2>
              {proximas.length === 0 ? (
                <div className="sem-reservas">
                  <p>Você não tem nenhum horário marcado.</p>
                  <Link className="botao" href="/agendar">
                    Escolher um horário
                  </Link>
                </div>
              ) : (
                <Reservas reservas={proximas} nomeDoBarbeiro={nomeDoBarbeiro} />
              )}
            </section>

            {anteriores.length > 0 && (
              <section>
                <h2>Anteriores</h2>
                <Reservas reservas={anteriores} nomeDoBarbeiro={nomeDoBarbeiro} anteriores />
              </section>
            )}
          </div>

          <section className="meus-dados">
            <h2>Meus dados</h2>
            <dl className="resumo">
              <div>
                <dt>Nome</dt>
                <dd>{cliente.nome}</dd>
              </div>
              <div>
                <dt>E-mail</dt>
                <dd className="email">{cliente.email}</dd>
              </div>
              <div>
                <dt>Telefone</dt>
                <dd>{formatarTelefone(cliente.telefone)}</dd>
              </div>
            </dl>
            <form action={sair}>
              <button className="botao-discreto" type="submit">
                Sair da conta
              </button>
            </form>
            <details className="cancelamento">
              <summary>Apagar minha conta</summary>
              <p>
                Seu cadastro é apagado e isso não pode ser desfeito. Reservas marcadas continuam
                valendo: se não for comparecer, cancele antes.
              </p>
              <FormularioApagar />
            </details>
          </section>
        </div>
      </main>
    </>
  );
}

function Reservas({ reservas, nomeDoBarbeiro, anteriores = false }) {
  return (
    <ul className={anteriores ? "reservas anteriores" : "reservas"}>
      {reservas.map((r) => (
        <li key={r.codigo}>
          <Link href={`/reserva/${r.codigo}`}>
            <Foto foto={fotoDaReserva(r)} />
            <strong>
              {formatarData(r.data)}, {r.hora}
            </strong>
            <span>
              {r.servicoNome}
              {r.corteNome && ` (${r.corteNome})`} com {nomeDoBarbeiro(r.barbeiroId)}
            </span>
            <span className="situacao">
              {r.cancelada ? "Cancelada" : r.passou ? "Já aconteceu" : "Ver ou cancelar"}
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
