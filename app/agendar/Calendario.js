import Link from "next/link";
import { formatarData } from "../../lib/formatar";
import { diaDaSemana } from "../../lib/horarios";

// Calendário com 7 colunas. Dias sem vaga aparecem apagados e não têm link.
export default function Calendario({ dias, data, endereco }) {
  const espacos = diaDaSemana(dias[0].dia);

  return (
    <ol className="calendario">
      {["dom", "seg", "ter", "qua", "qui", "sex", "sáb"].map((nome) => (
        <li key={nome} className="nome-do-dia" aria-hidden="true">
          {nome}
        </li>
      ))}
      {dias.map(({ dia, horarios }, i) => {
        const numero = Number(dia.slice(8));
        // Mostra o mês no primeiro dia da lista e em cada dia 1.
        const mes = i === 0 || numero === 1 ? formatarData(dia).split(" de ")[1].slice(0, 3) : null;
        const conteudo = (
          <>
            {numero}
            {mes && <small>{mes}</small>}
          </>
        );
        return (
          <li key={dia} style={i === 0 ? { gridColumnStart: espacos + 1 } : undefined}>
            {horarios.length > 0 ? (
              <Link
                href={endereco({ data: dia })}
                aria-label={formatarData(dia)}
                aria-current={dia === data ? "date" : undefined}
                scroll={false}
                prefetch={false}
              >
                {conteudo}
              </Link>
            ) : (
              <span className="sem-vaga">
                {conteudo}
                <span className="so-leitor">, sem horário livre</span>
              </span>
            )}
          </li>
        );
      })}
    </ol>
  );
}
