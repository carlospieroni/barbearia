import Link from "next/link";
import { barbearia } from "../../dados/barbearia";

export default function Topo({ semConta = false }) {
  return (
    <header className="topo">
      <Link href="/">{barbearia.nome}</Link>
      {!semConta && (
        <Link className="topo-conta" href="/conta" prefetch={false}>
          Minha conta
        </Link>
      )}
    </header>
  );
}
