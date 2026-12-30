// Monta o convite de agenda (.ics), um texto que Google, Outlook e Apple entendem.
// O mesmo "uid" identifica o evento: é assim que o cancelamento acha o convite.

// Vírgula, ponto e vírgula, barra e quebra de linha têm significado no formato.
function escapar(texto) {
  return String(texto)
    .replace(/[\\;,]/g, (caractere) => `\\${caractere}`)
    .replace(/\r?\n/g, "\\n");
}

// O formato pede linhas de até 75 bytes. A continuação começa com um espaço.
function dobrar(linha) {
  const partes = [];
  let atual = "";
  for (const caractere of linha) {
    if (Buffer.byteLength(atual + caractere) > 73) {
      partes.push(atual);
      atual = "";
    }
    atual += caractere;
  }
  partes.push(atual);
  return partes.join("\r\n ");
}

// inicio, fim e agora: horário UTC no formato "20270105T180000Z".
export function montarConvite({
  uid,
  cancelado,
  inicio,
  fim,
  agora,
  titulo,
  descricao,
  organizador,
  convidado,
}) {
  return [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Site da barbearia//PT-BR",
    `METHOD:${cancelado ? "CANCEL" : "REQUEST"}`,
    "BEGIN:VEVENT",
    `UID:${uid}`,
    `SEQUENCE:${cancelado ? 1 : 0}`,
    `STATUS:${cancelado ? "CANCELLED" : "CONFIRMED"}`,
    `DTSTAMP:${agora}`,
    `DTSTART:${inicio}`,
    `DTEND:${fim}`,
    `SUMMARY:${escapar(titulo)}`,
    `DESCRIPTION:${escapar(descricao)}`,
    `ORGANIZER:mailto:${organizador}`,
    `ATTENDEE;PARTSTAT=NEEDS-ACTION;RSVP=TRUE:mailto:${convidado}`,
    "END:VEVENT",
    "END:VCALENDAR",
    "",
  ]
    .map(dobrar)
    .join("\r\n");
}
