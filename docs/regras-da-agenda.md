# Regras da agenda

Rascunho. Tudo que está marcado com (proposta) é sugestão e pode mudar.

## Objetivo

Site de uma barbearia fictícia, primeiro como portfólio e depois como produto para vender.
O cliente vê os cortes, os barbeiros e os horários livres, e reserva (proposta).

- Tecnologia: Next.js com JavaScript (decidido).
- Venda: uma cópia do site para cada barbearia (proposta).
- Nome, logo, cores, cortes e barbeiros ficam separados do código (proposta).

## Dados de exemplo (proposta)

Barbearia: **Navalha & Cia**

| Serviço | Preço | Duração |
|---|---|---|
| Corte clássico | R$ 45 | 30 min |
| Degradê | R$ 55 | 45 min |
| Barba | R$ 35 | 30 min |
| Corte + barba | R$ 75 | 60 min |
| Luzes | R$ 50 | 40 min (proposta) |
| Luzes + corte | R$ 90 | 70 min |

| Barbeiro | Dias | Horário | Almoço |
|---|---|---|---|
| Rafael | terça a sábado | 9h às 18h | 12h às 13h |
| Bruno | terça a sábado | 10h às 19h | 13h às 14h |
| Diego | quinta a sábado | 9h às 19h | 12h às 13h |

Todos os barbeiros fazem todos os serviços. A barbearia fecha domingo e segunda.

## Horários livres (proposta)

1. Os horários começam de 15 em 15 minutos.
2. Um horário só aparece se o serviço inteiro couber: antes do almoço, antes do fim do expediente e sem bater em outra reserva ou bloqueio.
3. O cliente reserva com pelo menos 1 hora de antecedência e no máximo 30 dias à frente.
4. Todos os horários seguem o fuso de São Paulo.
5. Em "qualquer barbeiro", aparece o horário se pelo menos um estiver livre. O site escolhe quem tem menos reservas no dia. Bloqueios não contam como reserva. Se esse barbeiro for ocupado enquanto o cliente confirma, o site passa para outro que esteja livre.

Exemplo: Rafael está livre das 11h às 12h. O corte + barba (60 min) só pode começar às 11h.
O corte clássico (30 min) pode começar às 11h, 11h15 ou 11h30.

## Reserva (proposta)

1. O cliente informa nome e telefone. Se entrar na conta (e-mail e senha), recebe a confirmação e o cancelamento por e-mail. A conta é opcional (decidido).
2. O site confere de novo se o horário está livre na hora de gravar. Se duas pessoas tentarem o mesmo horário, só a primeira consegue.
3. A reserva guarda o preço e a duração daquele momento. Mudar o preço depois não altera reservas antigas.
4. O cliente cancela por um link próprio, até 2 horas antes. Depois disso, precisa ligar. Ao cancelar, pode explicar o motivo, que vai no aviso ao barbeiro.
5. Uma reserva cancelada libera o horário.
6. Quando o cliente confirma, o site avisa o barbeiro por e-mail e envia no mesmo e-mail um convite para a agenda pessoal dele (decidido).
7. Se a reserva for cancelada, o barbeiro também é avisado e o evento sai da agenda dele (proposta).
8. Se um e-mail não sair, o painel mostra o aviso e o dono pode tentar de novo.
9. Cada telefone ou conta pode ter até 3 reservas futuras (proposta). O dono não tem esse limite. O número fica em `dados/barbearia.js`.

Para isso, cada barbeiro precisa ter um e-mail no cadastro.

## Área da barbearia (proposta)

Um único login, do dono, para:

- ver os agendamentos numa tela parecida com a Agenda do Google, com visão de dia e semana e uma cor por barbeiro (proposta);
- criar ou cancelar uma reserva;
- bloquear horários, como folga ou feriado;
- editar serviços, preços, barbeiros e expediente (feito, em `/painel/cadastro`).

## Fora da primeira versão (proposta)

Pagamento online, lembrete por WhatsApp, login por barbeiro e várias barbearias no mesmo sistema.

## Abordagens consideradas

- **Next.js (escolhida):** páginas e servidor num projeto só, mais fácil de publicar e copiar.
- **React + Express:** separa bem tela e servidor, mas são dois projetos para manter.
- **JavaScript puro + Express:** mais simples de entender, mas com mais código manual nas telas.
