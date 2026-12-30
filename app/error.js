"use client";

import Topo from "./componentes/Topo";

export default function Erro() {
  return (
    <>
      <Topo />
      <main className="pagina">
        <h1>A página não carregou</h1>
        <p>Pode ser uma falha passageira na conexão com a agenda.</p>
        <button className="botao" type="button" onClick={() => window.location.reload()}>
          Tentar de novo
        </button>
      </main>
    </>
  );
}
