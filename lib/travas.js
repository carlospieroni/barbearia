// Travas do banco: fazem quem mexe na mesma coisa esperar a sua vez. Elas se
// soltam sozinhas quando a transação termina.
//
// Pegue sempre nesta ordem: barbeiros, conta, telefone. Se cada um pegasse numa
// ordem diferente, dois pedidos poderiam ficar esperando um pelo outro.
const BARBEIRO = 1;
const CONTA = 2;
const TELEFONE = 3;

function travar(consultar, tipo, id) {
  return consultar("SELECT pg_advisory_xact_lock($1, hashtext($2))", [tipo, id]);
}

export async function travarBarbeiros(consultar, ids) {
  for (const id of [...ids].sort()) await travar(consultar, BARBEIRO, id);
}

export async function travarCliente(consultar, { clienteId, telefone }) {
  if (clienteId) await travar(consultar, CONTA, clienteId);
  if (telefone) await travar(consultar, TELEFONE, telefone);
}
