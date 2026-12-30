import Link from "next/link";
import { formatarData, formatarDiaCurto } from "../../lib/formatar";
import { diaDaSemana, paraHora, paraMinutos } from "../../lib/horarios";

// A grade vai da hora em que o primeiro barbeiro chega até o último sair. Ela
// cresce se houver reserva fora disso, marcada antes de o expediente mudar.
function limitesDaGrade(barbeiros, reservas) {
  const periodos = [...barbeiros.map((b) => b.expediente), ...reservas];
  const abre = Math.min(...periodos.map((p) => paraMinutos(p.inicio)));
  const fecha = Math.max(...periodos.map((p) => paraMinutos(p.fim)));
  return [Math.floor(abre / 60) * 60, Math.ceil(fecha / 60) * 60];
}

// Cada dia é dividido em uma faixa por barbeiro, então as reservas nunca se cobrem.
export default function Agenda({
  dias,
  hoje,
  agora,
  umDia,
  barbeiros,
  reservas,
  bloqueios,
  endereco,
}) {
  const [abre, fecha] = limitesDaGrade(barbeiros, reservas);
  const minutoAtual = paraMinutos(agora);
  const horas = Array.from({ length: (fecha - abre) / 60 }, (_, i) => abre + i * 60);

  // Posição e altura na coluna. O CSS transforma minutos em pixels.
  function lugar(inicio, fim) {
    return { "--inicio": inicio - abre, "--duracao": fim - inicio };
  }

  // Um bloqueio de dia inteiro passa do começo e do fim da grade, então é cortado.
  function lugarNaGrade({ inicio, fim }) {
    const de = Math.min(Math.max(paraMinutos(inicio), abre), fecha);
    const ate = Math.max(Math.min(paraMinutos(fim), fecha), de);
    return lugar(de, ate);
  }

  function foraDoExpediente({ dias: diasDele, expediente, almoco }, dia) {
    if (!diasDele.includes(diaDaSemana(dia))) return [[abre, fecha]];
    const periodos = [
      [abre, paraMinutos(expediente.inicio)],
      [paraMinutos(expediente.fim), fecha],
    ];
    if (almoco) periodos.push([paraMinutos(almoco.inicio), paraMinutos(almoco.fim)]);
    return periodos.filter(([inicio, fim]) => fim > inicio);
  }

  return (
    <div
      className={umDia ? "agenda um-dia" : "agenda"}
      style={{ "--dias": dias.length, "--altura": fecha - abre, "--barbeiros": barbeiros.length }}
    >
      <div className="horas" aria-hidden="true">
        {horas.map((hora) => (
          <span key={hora} style={lugar(hora, hora + 60)}>
            {paraHora(hora)}
          </span>
        ))}
      </div>

      {dias.map((dia) => (
        <section key={dia} className="dia" aria-label={formatarData(dia)}>
          <h3 className={dia === hoje ? "hoje" : undefined}>
            <Link href={endereco({ visao: "dia", data: dia })} prefetch={false}>
              {formatarDiaCurto(dia)}
            </Link>
          </h3>
          <div className="colunas">
            {barbeiros.map((barbeiro) => (
              <div key={barbeiro.id} className="coluna">
                {umDia && <span className="nome-da-coluna">{barbeiro.nome}</span>}
                {foraDoExpediente(barbeiro, dia).map(([inicio, fim]) => (
                  <span key={inicio} className="fora" style={lugar(inicio, fim)} />
                ))}
                {bloqueios
                  .filter((b) => b.data === dia && b.barbeiroId === barbeiro.id)
                  .map((b) => (
                    <Link
                      key={b.codigo}
                      className="bloqueio"
                      href={endereco({ bloqueio: b.codigo })}
                      prefetch={false}
                      title={`Bloqueado, ${barbeiro.nome}, ${b.motivo}`}
                      style={lugarNaGrade(b)}
                    >
                      {b.motivo || "Bloqueado"}
                    </Link>
                  ))}
                {reservas
                  .filter((r) => r.data === dia && r.barbeiroId === barbeiro.id)
                  .map((r) => (
                    <Link
                      key={r.codigo}
                      className="reserva"
                      href={endereco({ reserva: r.codigo })}
                      prefetch={false}
                      title={`${r.inicio} às ${r.fim}, ${r.clienteNome}, ${r.servicoNome}, ${barbeiro.nome}`}
                      style={{
                        ...lugar(paraMinutos(r.inicio), paraMinutos(r.fim)),
                        background: barbeiro.cor,
                      }}
                    >
                      <strong>{r.clienteNome}</strong>
                      <span>{r.inicio}</span>
                      <span>{r.corteNome || r.servicoNome}</span>
                    </Link>
                  ))}
              </div>
            ))}
            {dia === hoje && minutoAtual > abre && minutoAtual < fecha && (
              <span className="agora" style={lugar(minutoAtual, minutoAtual)}>
                <span className="so-leitor">Agora, {agora}</span>
              </span>
            )}
          </div>
        </section>
      ))}
    </div>
  );
}
