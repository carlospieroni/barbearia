import { fotoDaConta } from "../../../dados/apresentacao";
import Foto from "../../componentes/Foto";
import Topo from "../../componentes/Topo";
import "./tela.css";

export default function TelaDaConta({ titulo, texto, vantagens = [], children }) {
  return (
    <div className="tela-da-conta">
      <Topo semConta />
      <main>
        <div className="conta-capa">
          <Foto foto={fotoDaConta} urgente />
          <div>
            <h1>{titulo}</h1>
            {texto && <p>{texto}</p>}
            {vantagens.length > 0 && (
              <ul>
                {vantagens.map((vantagem) => (
                  <li key={vantagem}>{vantagem}</li>
                ))}
              </ul>
            )}
          </div>
        </div>
        <div className="conta-formulario">{children}</div>
      </main>
    </div>
  );
}
