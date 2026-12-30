import Link from "next/link";
import { barbearia } from "../../dados/barbearia";
import { buscarAvisosPendentes } from "../../lib/avisos";
import { buscarCadastro } from "../../lib/cadastro";
import { formatarPeriodo } from "../../lib/formatar";
import { agoraNaBarbearia, dataValida, diaDaSemana, somarDias } from "../../lib/horarios";
import { buscarBloqueios } from "../../lib/bloqueios";
import { buscarAgenda, buscarCanceladas } from "../../lib/reservas";
import { exigirDono } from "../../lib/sessao";
import Agenda from "./Agenda";
import AtualizarAoVoltar from "./AtualizarAoVoltar";
import AvisosPendentes from "./AvisosPendentes";
import Canceladas from "./Canceladas";
import DetalhesDaReserva from "./DetalhesDaReserva";
import DetalhesDoBloqueio from "./DetalhesDoBloqueio";
import Menu from "./Menu";
import ResumoDeHoje from "./ResumoDeHoje";

export const metadata = { title: `Agenda | ${barbearia.nome}`, robots: { index: false } };

// Exemplo: /painel?visao=semana&data=2027-01-05
export default async function PaginaPainel({ searchParams }) {
  await exigirDono();

  const escolhas = await searchParams;
  const { data: hoje, hora } = agoraNaBarbearia(barbearia.fusoHorario);
  const data = dataValida(escolhas.data) ? escolhas.data : hoje;
  const visao = escolhas.visao === "dia" ? "dia" : "semana";

  // A semana começa no domingo, como na Agenda do Google.
  const primeiroDia = visao === "dia" ? data : somarDias(data, -diaDaSemana(data));
  const quantidade = visao === "dia" ? 1 : 7;
  const dias = Array.from({ length: quantidade }, (_, i) => somarDias(primeiroDia, i));

  const [reservas, deHoje, bloqueios, canceladas, avisos, { todosBarbeiros }] = await Promise.all([
    buscarAgenda(dias[0], dias.at(-1)),
    buscarAgenda(hoje, hoje),
    buscarBloqueios(dias[0], dias.at(-1)),
    buscarCanceladas(dias[0], dias.at(-1)),
    buscarAvisosPendentes(),
    buscarCadastro(),
  ]);
  // Quem saiu da barbearia só aparece se ainda tiver reserva no período.
  const barbeiros = todosBarbeiros.filter(
    (b) => b.ativo || reservas.some((r) => r.barbeiroId === b.id),
  );
  const nomeDoBarbeiro = (id) => todosBarbeiros.find((b) => b.id === id)?.nome;
  const aberta = reservas.find((r) => r.codigo === escolhas.reserva);
  const bloqueioAberto = bloqueios.find((b) => b.codigo === escolhas.bloqueio);

  function endereco(mudancas) {
    return `/painel?${new URLSearchParams({ visao, data, ...mudancas })}`;
  }

  return (
    <>
      <Menu atual="/painel" />
      <AtualizarAoVoltar />
      <main className="painel">
        <h1 className="so-leitor">Agenda</h1>
        <ResumoDeHoje reservas={deHoje} hora={hora} nomeDoBarbeiro={nomeDoBarbeiro} hoje={hoje} />
        <AvisosPendentes avisos={avisos} nomeDoBarbeiro={nomeDoBarbeiro} />

        <div className="barra">
          <h2 className="periodo-aberto">{formatarPeriodo(dias[0], dias.at(-1))}</h2>
          <nav className="grupo" aria-label="Período da agenda">
            <Link href={endereco({ data: somarDias(data, -quantidade) })}>Anterior</Link>
            <Link href={endereco({ data: hoje })}>Hoje</Link>
            <Link href={endereco({ data: somarDias(data, quantidade) })}>Próximo</Link>
          </nav>
          <nav className="grupo" aria-label="Visão da agenda">
            <Link
              href={endereco({ visao: "dia" })}
              aria-current={visao === "dia" ? "true" : undefined}
            >
              Dia
            </Link>
            <Link
              href={endereco({ visao: "semana" })}
              aria-current={visao === "semana" ? "true" : undefined}
            >
              Semana
            </Link>
          </nav>
          <Link className="botao" href={`/painel/reservar?data=${data}`}>
            Nova reserva
          </Link>
          <Link className="botao-claro" href={`/painel/bloquear?data=${data}`}>
            Bloquear horário
          </Link>
        </div>

        <ul className="legenda">
          {barbeiros.map((b) => (
            <li key={b.id}>
              <span style={{ background: b.cor }} /> {b.nome}
            </li>
          ))}
          <li>
            <span className="cor-de-bloqueio" /> Bloqueado
          </li>
        </ul>

        {escolhas.aviso === "bloqueado" && (
          <p role="status" className="aviso">
            Horário bloqueado. As reservas que já existiam continuam valendo: confira a agenda e
            ligue para os clientes, se precisar.
          </p>
        )}

        {aberta && (
          <DetalhesDaReserva
            reserva={aberta}
            barbeiro={nomeDoBarbeiro(aberta.barbeiroId)}
            fechar={endereco({})}
          />
        )}

        {bloqueioAberto && (
          <DetalhesDoBloqueio
            bloqueio={bloqueioAberto}
            barbeiro={nomeDoBarbeiro(bloqueioAberto.barbeiroId)}
            fechar={endereco({})}
          />
        )}

        <Agenda
          dias={dias}
          hoje={hoje}
          agora={hora}
          umDia={visao === "dia"}
          barbeiros={barbeiros}
          reservas={reservas}
          bloqueios={bloqueios}
          endereco={endereco}
        />

        {canceladas.length > 0 && (
          <Canceladas
            titulo={`Canceladas ${visao === "dia" ? "neste dia" : "nesta semana"}`}
            reservas={canceladas}
            nomeDoBarbeiro={nomeDoBarbeiro}
          />
        )}
      </main>
    </>
  );
}
