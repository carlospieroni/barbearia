// Calcula os horários livres. As regras estão em docs/regras-da-agenda.md.
// Aqui não há tela nem banco de dados: só contas, fáceis de testar.
//
// Datas são textos "2027-01-05" e horas são textos "09:00".
// Para fazer contas, a hora vira minutos desde a meia-noite: "09:00" = 540.

export function paraMinutos(hora) {
  const [horas, minutos] = hora.split(":").map(Number);
  return horas * 60 + minutos;
}

export function paraHora(minutos) {
  const horas = String(Math.floor(minutos / 60)).padStart(2, "0");
  const resto = String(minutos % 60).padStart(2, "0");
  return `${horas}:${resto}`;
}

function numeroDoDia(data) {
  return Date.parse(`${data}T00:00:00Z`) / 86_400_000;
}

export function dataValida(data) {
  if (!/^20\d{2}-\d{2}-\d{2}$/.test(data ?? "")) return false;
  const dia = new Date(`${data}T00:00:00Z`);
  // "2027-02-30" não existe: o JavaScript recusa ou muda o dia.
  return !Number.isNaN(dia.getTime()) && dia.toISOString().startsWith(data);
}

// 0 = domingo, 1 = segunda ... 6 = sábado.
export function diaDaSemana(data) {
  return new Date(`${data}T00:00:00Z`).getUTCDay();
}

export function somarDias(data, dias) {
  return new Date((numeroDoDia(data) + dias) * 86_400_000).toISOString().slice(0, 10);
}

// Data e hora de agora no fuso da barbearia, não no fuso do servidor.
export function agoraNaBarbearia(fusoHorario, instante = new Date()) {
  const partes = Object.fromEntries(
    new Intl.DateTimeFormat("en-US", {
      timeZone: fusoHorario,
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      hourCycle: "h23",
    })
      .formatToParts(instante)
      .map((parte) => [parte.type, parte.value]),
  );
  return {
    data: `${partes.year}-${partes.month}-${partes.day}`,
    hora: `${partes.hour}:${partes.minute}`,
  };
}

// Dois períodos se chocam quando um começa antes de o outro terminar.
function seChocam(inicioA, fimA, inicioB, fimB) {
  return inicioA < fimB && inicioB < fimA;
}

// Horários livres de um barbeiro numa data.
// ocupados: [{ barbeiroId, data, inicio: "10:00", fim: "10:30", bloqueio: false }]
export function horariosDoBarbeiro({ barbeiro, data, duracaoMin, ocupados, agora, regras }) {
  const diasAteLa = numeroDoDia(data) - numeroDoDia(agora.data);
  if (diasAteLa < 0 || diasAteLa > regras.antecedenciaMaximaDias) return [];

  if (!barbeiro.dias.includes(diaDaSemana(data))) return [];

  const periodosOcupados = [
    ...(barbeiro.almoco ? [barbeiro.almoco] : []),
    ...ocupados.filter((o) => o.barbeiroId === barbeiro.id && o.data === data),
  ];

  const abre = paraMinutos(barbeiro.expediente.inicio);
  const fecha = paraMinutos(barbeiro.expediente.fim);
  const livres = [];

  for (let inicio = abre; inicio + duracaoMin <= fecha; inicio += regras.intervaloMin) {
    const fim = inicio + duracaoMin;
    const faltam = diasAteLa * 1440 + inicio - paraMinutos(agora.hora);

    const cedoDemais = faltam < regras.antecedenciaMinimaMin;
    const ocupado = periodosOcupados.some((periodo) =>
      seChocam(inicio, fim, paraMinutos(periodo.inicio), paraMinutos(periodo.fim)),
    );

    if (!cedoDemais && !ocupado) livres.push(paraHora(inicio));
  }

  return livres;
}

// Junta os horários de vários barbeiros. Se mais de um estiver livre na mesma
// hora, fica com quem tem menos reservas no dia.
// Devolve [{ hora: "09:00", barbeiroId: "rafael" }]
export function horariosLivres({ barbeiros, data, ocupados, ...resto }) {
  const reservasNoDia = (id) =>
    ocupados.filter((o) => !o.bloqueio && o.barbeiroId === id && o.data === data).length;

  const porHora = new Map();
  const doMenosOcupado = [...barbeiros].sort((a, b) => reservasNoDia(a.id) - reservasNoDia(b.id));

  for (const barbeiro of doMenosOcupado) {
    for (const hora of horariosDoBarbeiro({ barbeiro, data, ocupados, ...resto })) {
      if (!porHora.has(hora)) porHora.set(hora, barbeiro.id);
    }
  }

  return [...porHora]
    .map(([hora, barbeiroId]) => ({ hora, barbeiroId }))
    .sort((a, b) => a.hora.localeCompare(b.hora));
}

// Primeiro horário livre a partir de agora: { data, hora, barbeiroId } ou null.
export function proximoHorario({ agora, regras, ...resto }) {
  for (let dias = 0; dias <= regras.antecedenciaMaximaDias; dias++) {
    const data = somarDias(agora.data, dias);
    const [primeiro] = horariosLivres({ data, agora, regras, ...resto });
    if (primeiro) return { data, ...primeiro };
  }
  return null;
}

// Horário de abertura de cada dia, juntando o expediente de todos os barbeiros.
// Devolve [{ dia: 2, abre: "09:00", fecha: "19:00" }], sem os dias fechados.
export function horarioDeFuncionamento(barbeiros) {
  return [1, 2, 3, 4, 5, 6, 0].flatMap((dia) => {
    const doDia = barbeiros.filter((b) => b.dias.includes(dia)).map((b) => b.expediente);
    if (doDia.length === 0) return [];
    return {
      dia,
      abre: doDia.map((e) => e.inicio).sort()[0],
      fecha: doDia
        .map((e) => e.fim)
        .sort()
        .at(-1),
    };
  });
}
