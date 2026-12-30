import Link from "next/link";
import { retratos } from "../../dados/apresentacao";
import Foto from "../componentes/Foto";

export default function Barbeiros({ barbeiros, escolhido, endereco }) {
  const opcoes = [{ id: "" }, ...barbeiros];

  return (
    <ul className="retratos">
      {opcoes.map((b) => (
        <li key={b.id}>
          <Link
            href={endereco({ barbeiro: b.id })}
            aria-current={b.id === (escolhido?.id ?? "") ? "true" : undefined}
            scroll={false}
            prefetch={false}
          >
            {b.id ? (
              <>
                <Foto foto={retratos[b.id]} />
                <span className="nome">{b.nome}</span>
              </>
            ) : (
              <span className="todos">Qualquer barbeiro</span>
            )}
          </Link>
        </li>
      ))}
    </ul>
  );
}
