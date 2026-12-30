import Link from "next/link";
import { connection } from "next/server";
import { ambiente, capa, descricoes, retratos } from "../dados/apresentacao";
import { barbearia, regrasDaAgenda } from "../dados/barbearia";
import { cortes } from "../dados/cortes";
import { fotos } from "../dados/fotos";
import { bancoConfigurado } from "../lib/banco";
import { buscarCadastro } from "../lib/cadastro";
import { formatarDiaPerto, formatarPreco } from "../lib/formatar";
import { agoraNaBarbearia, proximoHorario, somarDias } from "../lib/horarios";
import { buscarOcupados } from "../lib/reservas";
import Contato from "./componentes/Contato";
import Cortes from "./componentes/Cortes";
import Equipe from "./componentes/Equipe";
import Foto from "./componentes/Foto";
import FotoDoServico from "./componentes/FotoDoServico";
import Perguntas from "./componentes/Perguntas";
import "./inicio.css";

// Primeiro horário livre de cada barbeiro, para o serviço mais curto.
async function buscarProximos(barbeiros, servicos, agora) {
  const ultimoDia = somarDias(agora.data, regrasDaAgenda.antecedenciaMaximaDias);
  const ocupados = bancoConfigurado() ? await buscarOcupados(agora.data, ultimoDia) : [];
  const duracaoMin = Math.min(...servicos.map((s) => s.duracaoMin));

  return barbeiros
    .map((b) =>
      proximoHorario({ barbeiros: [b], duracaoMin, ocupados, agora, regras: regrasDaAgenda }),
    )
    .filter(Boolean)
    .sort((a, b) => `${a.data} ${a.hora}`.localeCompare(`${b.data} ${b.hora}`));
}

export default async function PaginaInicial() {
  await connection(); // lê o banco a cada visita, para mostrar preços e vagas atuais
  const { servicos, barbeiros } = await buscarCadastro();
  const agora = agoraNaBarbearia(barbearia.fusoHorario);

  // Se a busca de vagas falhar, a página abre sem elas.
  const proximos = await buscarProximos(barbeiros, servicos, agora).catch((erro) => {
    console.error("Não deu para buscar os próximos horários:", erro.message);
    return [];
  });
  const primeiro = proximos[0];

  const creditos = [
    capa,
    ...servicos.map((s) => fotos[s.id]),
    ...cortes.map((corte) => corte.foto),
    ...ambiente.fotos,
    ...barbeiros.map((b) => retratos[b.id]),
  ].filter(Boolean);

  return (
    <>
      <header className="capa">
        <Foto foto={capa} urgente />
        <nav aria-label="Partes da página">
          <a href="#precos">Preços</a>
          <a href="#cortes">Cortes</a>
          <a href="#barbeiros">Barbeiros</a>
          <a href="#contato">Onde fica</a>
          <Link href="/conta" prefetch={false}>
            Minha conta
          </Link>
        </nav>
        <div className="capa-texto">
          <h1>{barbearia.nome}</h1>
          <p>{barbearia.chamada}</p>
          <Link className="botao" href="/agendar">
            Agendar horário
          </Link>
          {primeiro && (
            <p className="capa-vaga">
              Próximo horário livre: {formatarDiaPerto(primeiro.data, agora.data)} às{" "}
              {primeiro.hora}
            </p>
          )}
        </div>
      </header>

      <main>
        <section className="precos" id="precos">
          <div className="precos-lado">
            <h2>Serviços e preços</h2>
            <p>Escolha um serviço para ver os horários livres.</p>
            <FotoDoServico servicoId={barbearia.servicoEmDestaque} />
          </div>
          <ul>
            {servicos.map((servico) => (
              <li key={servico.id}>
                <Link className="servico" href={`/agendar?servico=${servico.id}`}>
                  <FotoDoServico servicoId={servico.id} />
                  <span className="servico-texto">
                    <strong>{servico.nome}</strong>
                    {descricoes[servico.id] && <span>{descricoes[servico.id]}</span>}
                    <span className="servico-duracao">{servico.duracaoMin} minutos</span>
                  </span>
                  <span className="servico-preco">
                    {formatarPreco(servico.precoCentavos)}
                    <span className="servico-acao">Agendar</span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>

        <Cortes servicos={servicos} />

        <section className="ambiente">
          <Foto foto={ambiente.fotos[0]} />
          <div className="ambiente-texto">
            <h2>{ambiente.titulo}</h2>
            <p>{ambiente.texto}</p>
          </div>
          {ambiente.fotos.slice(1).map((foto) => (
            <Foto key={foto.pagina} foto={foto} />
          ))}
        </section>

        <Equipe barbeiros={barbeiros} proximos={proximos} hoje={agora.data} />
        <Perguntas />
      </main>

      <Contato barbeiros={barbeiros} creditos={creditos} />
    </>
  );
}
