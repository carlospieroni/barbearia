# Site de agenda para barbearia

Site feito para projeto de estudos e portiforio.

Site de agendamento para barbearias. O cliente escolhe o corte, o barbeiro e o horário, e o dono cuida da agenda em um painel próprio.

**[Ver o site no ar](https://projetobarbearia-ruddy.vercel.app)** (a Navalha & Cia é uma barbearia fictícia)

![Página inicial com o nome da barbearia sobre uma foto do salão](docs/imagens/inicio.jpg)

| Agendamento | Painel do dono |
|---|---|
| ![Escolha do barbeiro e do dia, com o resumo da reserva ao lado](docs/imagens/agendar.jpg) | ![Agenda do dia com uma coluna para cada barbeiro](docs/imagens/painel.jpg) |

## O que ele faz

**Para o cliente**

- Mostra só os horários livres, de acordo com o expediente, o almoço e as folgas de cada barbeiro
- Reserva com nome e telefone, sem precisar de conta
- Cancela por um link até 2 horas antes e pode explicar o motivo
- Com uma conta, recebe a confirmação por e-mail e vê as reservas anteriores

**Para o dono**

- Agenda por dia e por semana, com uma cor para cada barbeiro
- Bloqueio de folgas, feriados e férias
- Reserva para quem liga ou chega na hora
- Edição de serviços, preços, barbeiros e horários

O barbeiro recebe cada reserva por e-mail, com convite para a agenda dele.

## Tecnologias

- **Next.js e React**, em JavaScript
- **Postgres**, no Neon
- **Resend**, para os e-mails
- **CSS puro**, com animações ligadas à rolagem da página
- **Vercel**, para a hospedagem

## Decisões que valem uma olhada

- **Dois clientes no mesmo horário:** quem impede é o banco, com uma regra que recusa reservas que se chocam. Funciona mesmo se os dois confirmarem no mesmo instante. Veja [banco/tabelas.sql](banco/tabelas.sql).
- **Cálculo dos horários:** fica separado das telas e do banco, em [lib/horarios.js](lib/horarios.js), e por isso é fácil de testar.
- **Senhas:** o banco guarda só um resumo delas, feito com scrypt.
- **E-mail com falha:** a reserva continua valendo, e o dono vê no painel o que não foi enviado.
- **Testes:** rodam em um Postgres dentro do Node, sem tocar no banco de verdade.

As regras de funcionamento estão em [docs/regras-da-agenda.md](docs/regras-da-agenda.md).

## Ligar no seu computador

Precisa do Node.js 22.15 ou mais novo e de um banco no [Neon](https://neon.com).

1. Rode `npm install`.
2. Copie `.env.example` para `.env.local` e preencha `DATABASE_URL`.
3. Rode `npm run banco`, que cria as tabelas.
4. Rode `npm run senha`, que cria a senha do dono.
5. Rode `npm run dev` e abra http://localhost:3000.

Para os e-mails, preencha também `RESEND_API_KEY` e `EMAIL_DE_TESTE`.

## Comandos

| Comando | O que faz | Quando usar |
|---|---|---|
| `npm run dev` | liga o site no seu computador | para trabalhar |
| `npm test` | roda os testes, sem tocar no seu banco | depois de mudar o código |
| `npm run banco` | cria o que falta no banco, sem apagar nada | na instalação e quando `banco/tabelas.sql` mudar |
| `npm run senha` | cria ou troca a senha do dono | na instalação ou se esquecer a senha |

## Publicar a demonstração na Vercel

O plano grátis serve para o portfólio, não para um cliente pagante.

**1. Deixar o banco pronto:** rode `npm run banco`.

**2. Enviar o código para o GitHub**

1. No VS Code, com a pasta `barbearia` aberta, abra o Controle do Código-Fonte (Ctrl+Shift+G) e clique em **Inicializar Repositório**.
2. Confira a lista de arquivos: `.env.local` **não** pode aparecer. `.env.example` pode.
3. Escreva uma mensagem, como `Primeira versão`, e faça o commit.
4. Aperte Ctrl+Shift+P, escolha **Publish to GitHub** e o repositório **privado**.

**3. Criar o projeto na Vercel**

1. Em https://vercel.com/new, entre com o GitHub e importe o repositório.
2. Antes de publicar, abra **Environment Variables** e importe o `.env.local`.
3. Apague `EMAIL_DE_TESTE` da lista. Com ela, o site publicado não abre.
4. Clique em **Deploy**.

O arquivo `vercel.json` faz o site rodar em São Paulo, perto do banco. Se o seu banco no Neon estiver em outra região, troque `gru1` pela [região mais próxima](https://vercel.com/docs/regions#region-list).

Depois disso, cada commit enviado ao GitHub publica o site de novo. O site publicado e o do seu computador usam o mesmo banco: uma reserva feita em um aparece no outro.

**E-mails sem domínio próprio:** o Resend só entrega no e-mail da sua conta. Para receber os avisos, coloque esse e-mail nos barbeiros, em `/painel/cadastro`.

## Instalar para uma barbearia

Cada barbearia tem a sua cópia: um projeto, um banco e senhas próprias. Não reaproveite o banco nem o `SESSAO_SEGREDO` de outra.

**1. Dados da barbearia**

- [ ] `dados/barbearia.js`: nome, contato, serviços e barbeiros iniciais. Mude `demonstracao` para `false`
- [ ] `dados/apresentacao.js` e `dados/fotos.js`: textos e fotos da própria barbearia
- [ ] `app/termos/page.js`: texto revisado por um advogado

**2. Banco e e-mail**

- [ ] Banco novo no Neon
- [ ] Domínio da barbearia confirmado no Resend
- [ ] `npm run banco` e `npm run senha` rodados com o `.env.local` dessa barbearia

**3. Variáveis na hospedagem**

Crie todas **antes** de publicar. Se mudar alguma depois, publique de novo.

| Variável | Valor |
|---|---|
| `DATABASE_URL` | endereço do Neon com `-pooler`; troque `sslmode=require` por `sslmode=verify-full` |
| `DONO_SENHA` | copie do `.env.local` |
| `SESSAO_SEGREDO` | copie do `.env.local` |
| `RESEND_API_KEY` | chave do Resend |
| `EMAIL_REMETENTE` | por exemplo `agenda@dominio-da-barbearia.com.br` |
| `ENDERECO_DO_SITE` | por exemplo `https://dominio-da-barbearia.com.br`, sem barra no fim. Na Vercel é opcional: sem ele, vale o endereço do projeto |

Não crie `EMAIL_DE_TESTE`. Se faltar alguma variável obrigatória, o site mostra erro 500, e o registro do servidor diz qual é.

**4. Conferir depois de publicar**

- [ ] Reservar pelo celular e ver a reserva em `/painel`
- [ ] O convite chega ao barbeiro, no Gmail e no Outlook
- [ ] Criar uma conta, confirmar o e-mail e pedir uma senha nova
- [ ] Cancelar a reserva de teste

## Cuidados

- **Hospedagem:** o plano grátis da Vercel não vale para uso comercial. Veja [docs/decisoes-tecnicas.md](docs/decisoes-tecnicas.md).
- **Limite de tentativas:** ele depende do IP que a hospedagem informa em `x-forwarded-for`. A [Vercel impede a falsificação](https://vercel.com/docs/headers/request-headers). Em outra hospedagem, confira isso antes.
- **Encher a agenda de propósito:** o site limita as reservas por telefone, por conta e por IP. Quem usa muitos IPs ainda consegue abusar. Se acontecer, acrescente uma verificação contra robôs, como o Cloudflare Turnstile.
- **Senha do dono:** para trocar, rode `npm run senha`, copie o novo `DONO_SENHA` para a hospedagem e publique de novo.
