# Decisões técnicas

Pesquisa de 29/12/2026. Limites e preços podem mudar: confira antes de contratar.

| Tema | Escolha | Situação |
|---|---|---|
| Site | Next.js 16.5.3, JavaScript | decidido |
| Aviso ao barbeiro | convite por e-mail | decidido |
| Banco de dados | Neon (Postgres) | proposta |
| Envio de e-mail | Resend | proposta, falta testar o convite no Gmail e no Outlook |
| Tela da agenda | feita no projeto, com CSS | proposta |
| Hospedagem | Vercel grátis na demonstração | proposta |

- **Neon:** o plano grátis aceita um projeto por barbearia, e o Postgres consegue impedir duas reservas no mesmo horário. https://neon.com/pricing
- **Resend:** sem domínio próprio, só envia para o e-mail da sua conta. Cada cliente vai precisar de um domínio. https://resend.com/pricing
- **Vercel:** o plano grátis é só para uso não comercial. Ao vender, o site precisa ir para um plano pago ou outra hospedagem. https://vercel.com/legal/terms
- **Next.js:** não usar versão abaixo da 16.5.2, por segurança. https://nextjs.org/blog/december-2026-security-release
- **Fotos dos serviços:** são ilustrativas, do Pexels, com uso comercial grátis. Não dizer que são clientes ou trabalhos da barbearia. O Pexels não garante a autorização das pessoas fotografadas, então troque pelas fotos da própria barbearia antes de vender. https://www.pexels.com/license/
- **Tela da agenda:** a biblioteca react-big-calendar resolveria também, mas a grade própria não precisa de pacote novo e dá uma faixa por barbeiro em cada dia.
