import Link from "next/link";
import { barbearia, regrasDaAgenda } from "../../dados/barbearia";
import { acharCorte } from "../../dados/cortes";
import { fotos } from "../../dados/fotos";
import { bancoConfigurado } from "../../lib/banco";
import { formatarData, formatarPreco } from "../../lib/formatar";
import { agoraNaBarbearia, dataValida, horariosLivres, somarDias } from "../../lib/horarios";
import { buscarOcupados } from "../../lib/reservas";
import { clienteAtual } from "../../lib/sessaoCliente";
import Faixa from "../componentes/Faixa";
import Barbeiros from "./Barbeiros";
import Calendario from "./Calendario";
import FormularioReserva from "./FormularioReserva";
import Horarios from "./Horarios";
import ResumoDaReserva from "./ResumoDaReserva";

export default async function EscolherHorario({ servico, barbeiros, escolhas }) {
  const barbeiro = barbeiros.find((b) => b.id === escolhas.barbeiro);
  const corte = acharCorte(escolhas.corte, servico.id);
  const agora = agoraNaBarbearia(barbearia.fusoHorario);
  const ultimoDia = somarDias(agora.data, regrasDaAgenda.antecedenciaMaximaDias);

  // Sem o banco ligado, a tela funciona, mas não sabe o que já foi reservado.
  const temBanco = bancoConfigurado();
  const ocupados = temBanco ? await buscarOcupados(agora.data, ultimoDia) : [];

  // Horários livres de cada dia que aceita reserva.
  const dias = [];
  for (let dia = agora.data; dia <= ultimoDia; dia = somarDias(dia, 1)) {
    const horarios = horariosLivres({
      barbeiros: barbeiro ? [barbeiro] : barbeiros,
      data: dia,
      duracaoMin: servico.duracaoMin,
      ocupados,
      agora,
      regras: regrasDaAgenda,
    });
    dias.push({ dia, horarios });
  }

  // Sem escolha, já abre no primeiro dia com vaga.
  const diaAberto =
    (dataValida(escolhas.data) && dias.find((d) => d.dia === escolhas.data)) ||
    dias.find((d) => d.horarios.length > 0) ||
    dias[0];
  const { dia: data, horarios } = diaAberto;

  const cliente = await clienteAtual();
  const escolhido = horarios.find((h) => h.hora === escolhas.hora);
  const barbeiroEscolhido = barbeiros.find((b) => b.id === escolhido?.barbeiroId);

  function endereco(mudancas) {
    const busca = {
      servico: servico.id,
      corte: corte?.id ?? "",
      barbeiro: barbeiro?.id ?? "",
      data,
      ...mudancas,
    };
    return `/agendar?${new URLSearchParams(busca)}`;
  }

  return (
    <>
      <Faixa titulo={corte?.nome ?? servico.nome} foto={corte?.foto ?? fotos[servico.id]}>
        <p>
          {corte && `${servico.nome}, `}
          {formatarPreco(servico.precoCentavos)}, {servico.duracaoMin} minutos
        </p>
        <Link href={`/agendar${barbeiro ? `?barbeiro=${barbeiro.id}` : ""}`}>Trocar serviço</Link>
      </Faixa>

      <div className="pagina-larga duas-colunas agendamento">
        <div>
          <section>
            <h2>Com quem?</h2>
            <Barbeiros barbeiros={barbeiros} escolhido={barbeiro} endereco={endereco} />
          </section>

          <section>
            <h2>Que dia?</h2>
            <Calendario dias={dias} data={data} endereco={endereco} />
          </section>

          <section>
            <h2>Que horas?</h2>
            <p className="data-aberta">{formatarData(data)}</p>
            {escolhas.aviso === "ocupado" && (
              <p role="alert">Esse horário acabou de ser reservado. Escolha outro.</p>
            )}
            {horarios.length === 0 && (
              <p>Não há horário livre nesse dia. Escolha outro dia ou outro barbeiro.</p>
            )}
            <Horarios horarios={horarios} escolhido={escolhido} endereco={endereco} />
          </section>
        </div>

        <section id="dados" className="dados">
          <h2>Sua reserva</h2>
          <ResumoDaReserva
            servico={servico}
            corte={corte}
            barbeiro={barbeiroEscolhido ?? barbeiro}
            data={data}
            hora={escolhido?.hora}
          />
          {escolhido && !temBanco && (
            <p>O banco de dados ainda não está ligado, então não dá para reservar.</p>
          )}
          {escolhido && temBanco && cliente && (
            <p>
              {cliente.emailConfirmado
                ? `A confirmação vai para ${cliente.email}.`
                : `Para receber a confirmação, abra o link que enviamos para ${cliente.email}. Você já pode reservar.`}
            </p>
          )}
          {escolhido && temBanco && !cliente && (
            <p>
              <Link
                href={`/conta/entrar?${new URLSearchParams({ voltar: endereco({ hora: escolhido.hora }) })}`}
              >
                Entre na sua conta
              </Link>{" "}
              para receber a confirmação por e-mail, ou reserve sem conta.
            </p>
          )}
          {temBanco && (
            <FormularioReserva
              pedido={{
                servico: servico.id,
                corte: corte?.id,
                barbeiro: escolhido?.barbeiroId,
                barbeiroEscolhido: barbeiro?.id,
                data,
              }}
              hora={escolhido?.hora}
              cliente={cliente}
            />
          )}
        </section>
      </div>
    </>
  );
}
