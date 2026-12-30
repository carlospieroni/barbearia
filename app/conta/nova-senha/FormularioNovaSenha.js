"use client";

import Link from "next/link";
import { useActionState } from "react";
import { gravarSenhaNova } from "../acoes";
import CamposDeSenha from "../componentes/CamposDeSenha";

export default function FormularioNovaSenha({ codigo, senhaMinima }) {
  const [estado, acao, enviando] = useActionState(gravarSenhaNova, {});

  return (
    <form className="formulario" action={acao}>
      <input type="hidden" name="codigo" value={codigo} />
      <CamposDeSenha rotulo="Senha nova" senhaMinima={senhaMinima} />
      {estado.erro && (
        <p role="alert">
          {estado.erro} <Link href="/conta/esqueci">Pedir outro link</Link>
        </p>
      )}
      <button className="botao" type="submit" disabled={enviando}>
        Salvar senha nova
      </button>
    </form>
  );
}
