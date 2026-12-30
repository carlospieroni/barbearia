import { fotos } from "../../dados/fotos";
import Foto from "./Foto";

// Serviço criado pelo dono ainda não tem foto em dados/fotos.js.
export default function FotoDoServico({ servicoId }) {
  return <Foto foto={fotos[servicoId]} />;
}
