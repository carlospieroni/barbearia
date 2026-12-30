import Link from "next/link";
import { barbearia } from "../../../dados/barbearia";
import { buscarCadastro } from "../../../lib/cadastro";
import { buscarBloqueios } from "../../../lib/bloqueios";
import { formatarDiaCurto } from "../../../lib/formatar";
import { agoraNaBarbearia, dataValida, somarDias } from "../../../lib/horarios";
import { exigirDono } from "../../../lib/sessao";
import Menu from "../Menu";
import FormularioBloqueio from "./FormularioBloqueio";

export const metadata = { title: `Bloquear horário | ${barbearia.nome}`, robots: { index: false } };

// Junta os dias criados juntos, para as férias de alguém ocuparem uma linha só.
function juntar(bloqueios) {
  const grupos = new Map();
  for (const b of bloqueios) {
    const grupo = grupos.get(b.grupo) ?? { ...b, ultimo: b.data, barbeiroIds: new Set() };
    grupo.ultimo = b.data > grupo.ultimo ? b.data : grupo.ultimo;
    grupo.barbeiroIds.add(b.barbeiroId);
    grupos.set(b.grupo, grupo);
  }
  return [...grupos.values()].sort((a, b) => a.data.localeCompare(b.data));
}

export default async function PaginaBloquear({ searchParams }) {
  await exigirDono();
  const { data } = await searchParams;
  const hoje = agoraNaBarbearia(barbearia.fusoHorario).data;
  const [{ barbeiros, todosBarbeiros }, bloqueios] = await Promise.all([
    buscarCadastro(),
    buscarBloqueios(hoje, somarDias(hoje, 90)),
  ]);
  const proximos = juntar(bloqueios);

  return (
    <>
      <Menu atual="/painel/bloquear" />
      <main className="painel">
        <h1>Bloquear horário</h1>
        <p>Os clientes não conseguem reservar nos horários bloqueados.</p>
        <div className="lado-a-lado">
          <section>
            <FormularioBloqueio
              barbeiros={barbeiros.map(({ id, nome }) => ({ id, nome }))}
              dia={dataValida(data) ? data : hoje}
            />
          </section>
          <section className="quadro">
            <h2>Próximos bloqueios</h2>
            {proximos.length === 0 && <p>Nenhum nos próximos 90 dias.</p>}
            <ul className="lista">
              {proximos.map((b) => (
                <li key={b.grupo}>
                  <p>
                    <strong>{b.motivo || "Bloqueado"}</strong>
                    <br />
                    {formatarDiaCurto(b.data)}
                    {b.ultimo !== b.data && ` a ${formatarDiaCurto(b.ultimo)}`}
                    {b.inicio !== "00:00" && `, das ${b.inicio} às ${b.fim}`}
                    <br />
                    {[...b.barbeiroIds]
                      .map((id) => todosBarbeiros.find((barbeiro) => barbeiro.id === id)?.nome)
                      .join(", ")}
                  </p>
                  <Link
                    href={`/painel?${new URLSearchParams({ data: b.data, bloqueio: b.codigo })}`}
                  >
                    Ver ou remover
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        </div>
      </main>
    </>
  );
}
