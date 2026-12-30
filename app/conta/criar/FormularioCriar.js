"use client";

import { useActionState, useState } from "react";
import { formatarEnquantoDigita } from "../../../lib/formatar";
import { criar } from "../acoes";
import CamposDeSenha from "../componentes/CamposDeSenha";

export default function FormularioCriar({ voltar, senhaMinima }) {
  const [estado, acao, enviando] = useActionState(criar, {});
  const [telefone, setTelefone] = useState("");

  return (
    <form className="formulario" action={acao}>
      <input type="hidden" name="voltar" value={voltar} />
      <div className="dupla">
        <label>
          Seu nome
          <input
            name="nome"
            defaultValue={estado.nome}
            autoComplete="name"
            maxLength={80}
            required
          />
        </label>
        <label>
          Telefone com DDD
          <input
            type="tel"
            name="telefone"
            value={telefone}
            onChange={(e) => setTelefone(formatarEnquantoDigita(e.target.value))}
            autoComplete="tel-national"
            placeholder="(11) 91234-5678"
            maxLength={20}
            required
          />
        </label>
      </div>
      <label>
        E-mail
        <input
          type="email"
          name="email"
          defaultValue={estado.email}
          autoComplete="email"
          maxLength={254}
          required
        />
      </label>
      <CamposDeSenha rotulo="Crie uma senha" senhaMinima={senhaMinima} />

      <div className="aceite">
        <label className="marcar">
          <input type="checkbox" name="termos" value="sim" required />
          Li e aceito os termos de uso
        </label>
        {/* Abre em outra aba para não perder o que foi digitado. */}
        <a href="/termos" target="_blank">
          Ler os termos
        </a>
      </div>

      {estado.erro && <p role="alert">{estado.erro}</p>}

      <button className="botao" type="submit" disabled={enviando}>
        {enviando ? "Criando..." : "Criar conta"}
      </button>
    </form>
  );
}
