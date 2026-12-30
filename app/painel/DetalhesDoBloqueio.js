import Link from "next/link";
import { formatarData } from "../../lib/formatar";
import { desbloquear } from "./acoes";

export default function DetalhesDoBloqueio({ bloqueio, barbeiro, fechar }) {
  return (
    <section className="detalhes">
      <h2>{bloqueio.motivo || "Horário bloqueado"}</h2>
      <p>
        {barbeiro}, {formatarData(bloqueio.data)},{" "}
        {bloqueio.inicio === "00:00"
          ? "o dia inteiro"
          : `das ${bloqueio.inicio} às ${bloqueio.fim}`}
        .
      </p>
      <form className="barra" action={desbloquear}>
        <input type="hidden" name="codigo" value={bloqueio.codigo} />
        <button type="submit">Remover só este</button>
        <button type="submit" name="tudo" value="sim">
          Remover todos os criados junto
        </button>
      </form>
      <Link className="botao-claro" href={fechar} scroll={false}>
        Fechar
      </Link>
    </section>
  );
}
