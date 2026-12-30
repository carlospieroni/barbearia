import { barbearia } from "../../dados/barbearia";
import { buscarCadastro } from "../../lib/cadastro";
import Topo from "../componentes/Topo";
import EscolherHorario from "./EscolherHorario";
import EscolherServico from "./EscolherServico";
import "./agendar.css";

export const metadata = { title: `Agendar | ${barbearia.nome}` };

// As escolhas ficam no endereço, por exemplo:
// /agendar?servico=barba&barbeiro=rafael&data=2027-01-05
export default async function PaginaAgendar({ searchParams }) {
  const escolhas = await searchParams;
  const { servicos, barbeiros } = await buscarCadastro();
  const servico = servicos.find((s) => s.id === escolhas.servico);

  return (
    <>
      <Topo />
      <main>
        {servico ? (
          <EscolherHorario servico={servico} barbeiros={barbeiros} escolhas={escolhas} />
        ) : (
          <EscolherServico
            servicos={servicos}
            barbeiro={barbeiros.find((b) => b.id === escolhas.barbeiro)}
          />
        )}
      </main>
    </>
  );
}
