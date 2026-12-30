import Link from "next/link";
import { barbearia } from "../../dados/barbearia";
import { VERSAO_DOS_TERMOS } from "../../lib/conta";
import Topo from "../componentes/Topo";

export const metadata = { title: `Termos de uso | ${barbearia.nome}` };

// MODELO para a demonstração. Antes de usar com clientes de verdade, a
// barbearia precisa revisar com um advogado (LGPD, Lei 13.709/2018).
// Se mudar o texto, mude também VERSAO_DOS_TERMOS em lib/conta.js.
export default function PaginaTermos() {
  const [ano, mes, dia] = VERSAO_DOS_TERMOS.split("-");

  return (
    <>
      <Topo />
      <main className="pagina termos">
        <h1>Termos de uso</h1>
        <p>
          Versão de {dia}/{mes}/{ano}. Estes termos explicam como a {barbearia.nome} usa o seu
          e-mail, a sua senha e os outros dados da sua conta.
        </p>

        <h2>Dados que pedimos</h2>
        <p>
          Para criar a conta: nome, telefone, e-mail e senha. Para reservar sem conta: só nome e
          telefone. Guardamos também as suas reservas e o motivo do cancelamento, se você informar.
        </p>

        <h2>Como usamos o seu e-mail</h2>
        <ul>
          <li>Para você entrar na conta.</li>
          <li>Para enviar a confirmação e o cancelamento das suas reservas.</li>
          <li>Não enviamos propaganda e não vendemos o seu e-mail.</li>
        </ul>

        <h2>Como cuidamos da sua senha</h2>
        <ul>
          <li>
            A senha não fica gravada. O site guarda só um código gerado a partir dela, que não
            permite ler a senha original.
          </li>
          <li>Ninguém da barbearia consegue ver a sua senha nem vai pedir que você a informe.</li>
          <li>Use uma senha que você não usa em outros sites e não a compartilhe.</li>
        </ul>

        <h2>Quem recebe os seus dados</h2>
        <p>
          O dono e os barbeiros veem seu nome, telefone e reservas para fazer o atendimento. As
          empresas que hospedam o site, guardam o banco de dados e enviam os e-mails tratam esses
          dados só para o site funcionar.
        </p>

        <h2>Cookies</h2>
        <p>
          Quando você entra na conta, o site usa um cookie para manter você conectado por até 30
          dias. Ele sai do navegador quando você clica em “Sair da conta”.
        </p>

        <h2>Suas escolhas</h2>
        <ul>
          <li>
            Você pode apagar a conta quando quiser, em <Link href="/conta">Minha conta</Link>. As
            reservas já feitas continuam no histórico da barbearia, com nome e telefone.
          </li>
          <li>
            Para ver, corrigir ou apagar outros dados, escreva para{" "}
            <a href={`mailto:${barbearia.email}`}>{barbearia.email}</a>.
          </li>
        </ul>

        <h2>Reservas</h2>
        <p>
          Informe dados verdadeiros e cancele com antecedência se não puder ir. O pagamento é feito
          na barbearia.
        </p>
      </main>
    </>
  );
}
