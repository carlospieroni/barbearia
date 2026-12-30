import Link from "next/link";
import { barbearia } from "../../dados/barbearia";
import { sair } from "./acoes";
import "./painel.css";

const paginas = [
  { nome: "Agenda", endereco: "/painel" },
  { nome: "Nova reserva", endereco: "/painel/reservar" },
  { nome: "Bloquear horário", endereco: "/painel/bloquear" },
  { nome: "Serviços e barbeiros", endereco: "/painel/cadastro" },
];

export default function Menu({ atual }) {
  return (
    <header className="menu-do-dono">
      <Link className="menu-nome" href="/painel">
        {barbearia.nome}
      </Link>
      <nav aria-label="Painel">
        {paginas.map(({ nome, endereco }) => (
          <Link
            key={endereco}
            href={endereco}
            aria-current={endereco === atual ? "page" : undefined}
            prefetch={false}
          >
            {nome}
          </Link>
        ))}
      </nav>
      <div className="menu-fim">
        <a href="/" target="_blank">
          Ver o site
        </a>
        <form action={sair}>
          <button type="submit">Sair</button>
        </form>
      </div>
    </header>
  );
}
