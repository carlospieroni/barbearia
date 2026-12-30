import Foto from "./Foto";
import "./faixa.css";

export default function Faixa({ titulo, foto, children }) {
  return (
    <div className="faixa">
      <div className="faixa-texto">
        <h1>{titulo}</h1>
        {children}
      </div>
      {/* A faixa é larga: sem zoom, o rosto não fica cortado. */}
      <Foto foto={foto && { ...foto, zoom: 1 }} urgente />
    </div>
  );
}
