import Link from "next/link";
import { retratos } from "../../../dados/apresentacao";
import { barbearia } from "../../../dados/barbearia";
import { fotos } from "../../../dados/fotos";
import { buscarCadastro } from "../../../lib/cadastro";
import { formatarDias, formatarPreco } from "../../../lib/formatar";
import { exigirDono } from "../../../lib/sessao";
import Foto from "../../componentes/Foto";
import Menu from "../Menu";

export const metadata = {
  title: `Serviços e barbeiros | ${barbearia.nome}`,
  robots: { index: false },
};

export default async function PaginaCadastro({ searchParams }) {
  await exigirDono();
  const { aviso } = await searchParams;
  const { todosServicos, todosBarbeiros, doBanco } = await buscarCadastro();

  return (
    <>
      <Menu atual="/painel/cadastro" />
      <main className="painel cadastro">
        <h1>Serviços e barbeiros</h1>
        {aviso === "salvo" && (
          <p role="status" className="aviso">
            Salvo. As reservas já marcadas não mudam.
          </p>
        )}
        {!doBanco && <p role="alert">Para poder editar, rode no terminal: npm run banco</p>}

        <div className="duas-listas">
          <section>
            <h2>Serviços</h2>
            <ul className="lista">
              {todosServicos.map((s) => (
                <li key={s.id} data-fora={!s.ativo || undefined}>
                  <Foto foto={fotos[s.id]} />
                  <p>
                    <strong>{s.nome}</strong>
                    <br />
                    {formatarPreco(s.precoCentavos)}, {s.duracaoMin} minutos
                    {!s.ativo && ". Fora do site"}
                  </p>
                  {doBanco && (
                    <Link
                      href={`/painel/cadastro/servico?id=${s.id}`}
                      aria-label={`Editar ${s.nome}`}
                    >
                      Editar
                    </Link>
                  )}
                </li>
              ))}
            </ul>
            {doBanco && (
              <Link className="botao" href="/painel/cadastro/servico">
                Novo serviço
              </Link>
            )}
          </section>

          <section>
            <h2>Barbeiros</h2>
            <ul className="lista">
              {todosBarbeiros.map((b) => (
                <li key={b.id} data-fora={!b.ativo || undefined}>
                  <Foto foto={retratos[b.id]} />
                  <p>
                    <strong>{b.nome}</strong>{" "}
                    <span className="cor" style={{ background: b.cor }} title="Cor na agenda" />
                    <br />
                    {formatarDias(b.dias)}, das {b.expediente.inicio} às {b.expediente.fim}
                    {!b.ativo && ". Fora do site"}
                    <br />
                    {b.email}
                  </p>
                  {doBanco && (
                    <Link
                      href={`/painel/cadastro/barbeiro?id=${b.id}`}
                      aria-label={`Editar ${b.nome}`}
                    >
                      Editar
                    </Link>
                  )}
                </li>
              ))}
            </ul>
            {doBanco && (
              <Link className="botao" href="/painel/cadastro/barbeiro">
                Novo barbeiro
              </Link>
            )}
          </section>
        </div>
      </main>
    </>
  );
}
