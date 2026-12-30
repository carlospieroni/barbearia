import Link from "next/link";
import Topo from "./componentes/Topo";

export default function NaoEncontrada() {
  return (
    <>
      <Topo />
      <main className="pagina">
        <h1>Página não encontrada</h1>
        <p>Confira se o endereço está completo. O link de uma reserva é bem longo.</p>
        <Link className="botao" href="/agendar">
          Agendar horário
        </Link>
      </main>
    </>
  );
}
