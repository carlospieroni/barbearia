import Link from "next/link";
import { regrasDaAgenda } from "../../dados/barbearia";

function emHoras(minutos) {
  if (minutos % 60 !== 0) return `${minutos} minutos`;
  return minutos === 60 ? "1 hora" : `${minutos / 60} horas`;
}

// As respostas usam as regras de dados/barbearia.js, para nunca ficarem erradas.
export default function Perguntas() {
  const { antecedenciaMinimaMin, antecedenciaMaximaDias, cancelamentoAteMin } = regrasDaAgenda;
  return (
    <section className="perguntas">
      <h2>Antes de marcar</h2>
      <div>
        <details>
          <summary>Preciso criar uma conta?</summary>
          <p>
            Não. Para agendar, bastam seu nome e telefone. Com uma{" "}
            <Link href="/conta/criar">conta</Link>, você também recebe a reserva por e-mail e vê
            todas em um só lugar.
          </p>
        </details>
        <details>
          <summary>E se eu precisar cancelar?</summary>
          <p>
            Cancele pela página da sua reserva até {emHoras(cancelamentoAteMin)} antes. Guarde o
            link que aparece quando você confirma.
          </p>
        </details>
        <details>
          <summary>Com quanta antecedência posso marcar?</summary>
          <p>
            De {emHoras(antecedenciaMinimaMin)} até {antecedenciaMaximaDias} dias antes.
          </p>
        </details>
        <details>
          <summary>Posso escolher o barbeiro?</summary>
          <p>
            Pode. Se não tiver preferência, escolha “Qualquer barbeiro” e você vê todos os horários
            livres.
          </p>
        </details>
      </div>
    </section>
  );
}
