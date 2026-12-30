"use client";

import { useState } from "react";

export default function CamposDeSenha({ rotulo, senhaMinima }) {
  const [senha, setSenha] = useState("");
  const [deNovo, setDeNovo] = useState("");
  const [mostrar, setMostrar] = useState(false);

  const tamanhoCerto = senha.length >= senhaMinima;
  const iguais = tamanhoCerto && senha === deNovo;
  const tipo = mostrar ? "text" : "password";

  return (
    <div className="campos-de-senha">
      <label>
        {rotulo}
        <input
          type={tipo}
          name="senha"
          value={senha}
          onChange={(e) => setSenha(e.target.value)}
          autoComplete="new-password"
          autoCapitalize="none"
          spellCheck={false}
          minLength={senhaMinima}
          maxLength={200}
          aria-describedby="regras-da-senha"
          required
        />
      </label>
      <label>
        Digite a senha de novo
        <input
          type={tipo}
          name="senhaDeNovo"
          value={deNovo}
          onChange={(e) => setDeNovo(e.target.value)}
          autoComplete="new-password"
          autoCapitalize="none"
          spellCheck={false}
          maxLength={200}
          required
        />
      </label>
      <ul id="regras-da-senha" className="regras-da-senha">
        <Regra certa={tamanhoCerto}>Pelo menos {senhaMinima} caracteres</Regra>
        <Regra certa={iguais}>As duas senhas iguais</Regra>
      </ul>
      <label className="marcar">
        <input type="checkbox" checked={mostrar} onChange={(e) => setMostrar(e.target.checked)} />
        Mostrar a senha
      </label>
    </div>
  );
}

function Regra({ certa, children }) {
  return (
    <li data-certa={certa || undefined}>
      {children}
      {certa && <span className="so-leitor">: certo</span>}
    </li>
  );
}
