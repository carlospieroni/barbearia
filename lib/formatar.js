// 4500 vira "R$ 45" e 4550 vira "R$ 45,50"
export function formatarPreco(centavos) {
  return (centavos / 100).toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL",
    trailingZeroDisplay: "stripIfInteger",
  });
}

// "2027-01-05" vira "terça-feira, 5 de janeiro"
export function formatarData(data) {
  return new Date(`${data}T00:00:00Z`).toLocaleDateString("pt-BR", {
    weekday: "long",
    day: "numeric",
    month: "long",
    timeZone: "UTC",
  });
}

// "2027-01-05" vira "ter., 05/01"
export function formatarDiaCurto(data) {
  return new Date(`${data}T00:00:00Z`).toLocaleDateString("pt-BR", {
    weekday: "short",
    day: "2-digit",
    month: "2-digit",
    timeZone: "UTC",
  });
}

// "11912345678" vira "(11) 91234-5678"
export function formatarTelefone(numeros) {
  return numeros.replace(/^(\d{2})(\d{4,5})(\d{4})$/, "($1) $2-$3");
}

// "09:00" vira "9h" e "09:30" vira "9h30"
export function formatarHora(hora) {
  const [horas, minutos] = hora.split(":");
  return `${Number(horas)}h${minutos === "00" ? "" : minutos}`;
}

const nomesDosDias = ["domingo", "segunda", "terça", "quarta", "quinta", "sexta", "sábado"];

export function nomeDoDia(dia) {
  return nomesDosDias[dia];
}

// [2, 3, 4, 5, 6] vira "terça a sábado" e [1, 3, 5] vira "segunda, quarta e sexta"
export function formatarDias(dias) {
  const emOrdem = [...dias].sort((a, b) => a - b);
  const nomes = emOrdem.map(nomeDoDia);
  const seguidos = emOrdem.every((dia, i) => i === 0 || dia === emOrdem[i - 1] + 1);
  if (seguidos && nomes.length > 2) return `${nomes[0]} a ${nomes.at(-1)}`;
  return new Intl.ListFormat("pt-BR").format(nomes);
}

// Diz "hoje" e "amanhã" quando dá; nos outros dias, "ter., 05/01".
export function formatarDiaPerto(data, hoje) {
  const dias = (Date.parse(data) - Date.parse(hoje)) / 86_400_000;
  return ["hoje", "amanhã"][dias] ?? formatarDiaCurto(data);
}

// Deixa o texto em uma linha só, sem espaços repetidos nem caracteres invisíveis,
// que o banco recusaria.
export function limparTexto(texto) {
  return String(texto ?? "")
    .replace(/[\p{Cc}\s]+/gu, " ")
    .trim();
}

// Só os números, sem o +55. Um número do Brasil tem no máximo 11.
export function limparTelefone(texto) {
  const numeros = String(texto ?? "").replace(/\D/g, "");
  return numeros.length > 11 && numeros.startsWith("55") ? numeros.slice(2) : numeros;
}

// Arruma o telefone enquanto a pessoa digita: "119" vira "(11) 9"
export function formatarEnquantoDigita(texto) {
  const numeros = limparTelefone(texto).slice(0, 11);
  if (numeros.length <= 2) return numeros;
  const corte = numeros.length > 10 ? 7 : 6;
  const fim = numeros.slice(corte);
  return `(${numeros.slice(0, 2)}) ${numeros.slice(2, corte)}${fim && `-${fim}`}`;
}

// Um dia vira "terça-feira, 5 de janeiro" e uma semana, "3 a 9 de janeiro".
export function formatarPeriodo(primeiro, ultimo) {
  if (primeiro === ultimo) return formatarData(primeiro);
  const [de, ate] = [primeiro, ultimo].map((dia) => formatarData(dia).split(", ")[1]);
  const mesmoMes = primeiro.slice(0, 7) === ultimo.slice(0, 7);
  return `${mesmoMes ? de.split(" ")[0] : de} a ${ate}`;
}
