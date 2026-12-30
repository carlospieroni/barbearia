import { barbearia } from "../../../dados/barbearia";
import { buscarCadastro } from "../../../lib/cadastro";
import { formatarData } from "../../../lib/formatar";
import { agoraNaBarbearia, dataValida, horariosDoBarbeiro } from "../../../lib/horarios";
import { buscarOcupados, regrasDoDono } from "../../../lib/reservas";
import { exigirDono } from "../../../lib/sessao";
import Menu from "../Menu";
import FormularioReservaDono from "./FormularioReservaDono";

export const metadata = { title: `Nova reserva | ${barbearia.nome}`, robots: { index: false } };

export default async function PaginaReservar({ searchParams }) {
  await exigirDono();

  const escolhas = await searchParams;
  const { servicos, barbeiros } = await buscarCadastro();
  const agora = agoraNaBarbearia(barbearia.fusoHorario);
  const servico = servicos.find((s) => s.id === escolhas.servico) ?? servicos[0];
  const barbeiro = barbeiros.find((b) => b.id === escolhas.barbeiro) ?? barbeiros[0];
  const data = dataValida(escolhas.data) ? escolhas.data : agora.data;

  const horas = horariosDoBarbeiro({
    barbeiro,
    data,
    duracaoMin: servico.duracaoMin,
    ocupados: await buscarOcupados(data),
    agora,
    regras: regrasDoDono,
  });
  // Já deixa marcado o próximo horário. Os que passaram continuam na lista, para
  // registrar quem já chegou.
  const sugestao = data === agora.data ? horas.find((h) => h >= agora.hora) : horas[0];
  const escolha = `${servico.id}-${barbeiro.id}-${data}`;

  return (
    <>
      <Menu atual="/painel/reservar" />
      <main className="painel">
        <h1>Nova reserva</h1>

        <div className="lado-a-lado">
          <section>
            <form className="formulario" key={escolha}>
              <label>
                Serviço
                <select name="servico" defaultValue={servico.id}>
                  {servicos.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.nome} ({s.duracaoMin} min)
                    </option>
                  ))}
                </select>
              </label>
              <label>
                Barbeiro
                <select name="barbeiro" defaultValue={barbeiro.id}>
                  {barbeiros.map((b) => (
                    <option key={b.id} value={b.id}>
                      {b.nome}
                    </option>
                  ))}
                </select>
              </label>
              <label>
                Dia
                <input type="date" name="data" defaultValue={data} min={agora.data} required />
              </label>
              <button className="botao" type="submit">
                Ver horários livres
              </button>
            </form>
          </section>

          <section className="quadro">
            <h2>
              {servico.nome} com {barbeiro.nome}
            </h2>
            <p className="data-por-extenso">{formatarData(data)}</p>
            {horas.length > 0 ? (
              <FormularioReservaDono
                key={escolha}
                servico={servico.id}
                barbeiro={barbeiro.id}
                data={data}
                horas={horas}
                sugestao={sugestao ?? horas.at(-1)}
              />
            ) : (
              <p>Não há horário livre. Escolha outro dia ou outro barbeiro.</p>
            )}
          </section>
        </div>
      </main>
    </>
  );
}
