import Link from "next/link";
import { barbearia } from "../../dados/barbearia";
import { formatarHora, formatarTelefone, nomeDoDia } from "../../lib/formatar";
import { horarioDeFuncionamento } from "../../lib/horarios";

export default function Contato({ barbeiros, creditos }) {
  const { nome, endereco, mapa, whatsapp, instagram, demonstracao } = barbearia;
  return (
    <footer className="contato" id="contato">
      <div className="contato-colunas">
        <section>
          <h2>Onde fica</h2>
          {endereco && <p>{endereco}</p>}
          {mapa && <a href={mapa}>Ver no mapa</a>}
          {whatsapp && (
            <p>
              WhatsApp: <a href={`https://wa.me/55${whatsapp}`}>{formatarTelefone(whatsapp)}</a>
            </p>
          )}
          {instagram && (
            <p>
              Instagram: <a href={`https://www.instagram.com/${instagram}/`}>@{instagram}</a>
            </p>
          )}
          <Link className="botao" href="/agendar">
            Agendar horário
          </Link>
        </section>

        <section>
          <h2>Quando abre</h2>
          <dl>
            {horarioDeFuncionamento(barbeiros).map(({ dia, abre, fecha }) => (
              <div key={dia}>
                <dt>{nomeDoDia(dia)}</dt>
                <dd>
                  {formatarHora(abre)} às {formatarHora(fecha)}
                </dd>
              </div>
            ))}
          </dl>
        </section>
      </div>

      <div className="contato-fim">
        {demonstracao && (
          <p className="demonstracao">
            Site de demonstração. A {nome} é uma barbearia fictícia, e as reservas não são
            atendidas.
          </p>
        )}
        <p>
          {nome}. <Link href="/termos">Termos de uso</Link>
        </p>
        <details>
          <summary>Créditos das fotos</summary>
          <p>
            As fotos são ilustrativas, do Pexels, por{" "}
            {creditos.map((foto, i) => (
              <span key={foto.pagina}>
                {i > 0 && ", "}
                <a href={foto.pagina}>{foto.autor}</a>
              </span>
            ))}
            .
          </p>
        </details>
      </div>
    </footer>
  );
}
