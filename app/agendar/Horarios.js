import Link from "next/link";

const periodos = [
  { nome: "Manhã", de: "00:00", ate: "12:00" },
  { nome: "Tarde", de: "12:00", ate: "18:00" },
  { nome: "Noite", de: "18:00", ate: "24:00" },
];

export default function Horarios({ horarios, escolhido, endereco }) {
  return periodos.map(({ nome, de, ate }) => {
    const doPeriodo = horarios.filter(({ hora }) => hora >= de && hora < ate);
    if (doPeriodo.length === 0) return null;
    return (
      <div key={nome} className="periodo">
        <h3>{nome}</h3>
        <ul className="horarios">
          {doPeriodo.map(({ hora }) => (
            <li key={hora}>
              <Link
                href={`${endereco({ hora })}#dados`}
                aria-current={hora === escolhido?.hora ? "true" : undefined}
                prefetch={false}
              >
                {hora}
              </Link>
            </li>
          ))}
        </ul>
      </div>
    );
  });
}
