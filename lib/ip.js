import { headers } from "next/headers";

// Na Vercel, quem visita o site não consegue falsificar este cabeçalho. Em
// outra hospedagem, confira se o servidor da frente também o substitui.
export async function ipDoVisitante() {
  const recebido = (await headers()).get("x-forwarded-for") ?? "";
  const ip = recebido.split(",")[0].trim();
  // No IPv6, uma casa recebe muitos endereços que começam igual: contam como um.
  return ip.includes(":") ? ip.split(":").slice(0, 4).join(":") : ip;
}
