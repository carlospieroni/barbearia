// Dados da barbearia de exemplo.
// Para adaptar o site a outro cliente, é este arquivo que muda.
//
// ATENÇÃO: serviços e barbeiros daqui são só os valores iniciais. O comando
// "npm run banco" copia para o banco na primeira vez. Depois disso, mude em
// /painel/cadastro, porque o site passa a ler do banco.
// As regras estão explicadas em docs/regras-da-agenda.md.

export const barbearia = {
  nome: "Navalha & Cia",
  chamada: "Corte, barba e luzes, de terça a sábado, com hora marcada.",
  demonstracao: true, // mostra o aviso no rodapé; mude para false numa barbearia real
  visual: "preto-e-branco", // ou "vinho"
  servicoEmDestaque: "degrade", // a foto ao lado dos preços
  email: "contato@example.com", // aparece nos termos de uso
  // Contato fictício. Deixe "" no que a barbearia não tiver, e a linha some do site.
  endereco: "Rua das Tesouras, 120, São Paulo",
  mapa: "", // link do Google Maps
  whatsapp: "11900000000", // só números, com DDD
  instagram: "", // só o nome, sem @
  fusoHorario: "America/Sao_Paulo",
};

// Preço em centavos (4500 = R$ 45,00) para evitar erro de arredondamento.
export const servicos = [
  { id: "corte-classico", nome: "Corte clássico", precoCentavos: 4500, duracaoMin: 30 },
  { id: "degrade", nome: "Degradê", precoCentavos: 5500, duracaoMin: 45 },
  { id: "barba", nome: "Barba", precoCentavos: 3500, duracaoMin: 30 },
  { id: "corte-barba", nome: "Corte + barba", precoCentavos: 7500, duracaoMin: 60 },
  { id: "luzes", nome: "Luzes", precoCentavos: 5000, duracaoMin: 40 },
  { id: "luzes-corte", nome: "Luzes + corte", precoCentavos: 9000, duracaoMin: 70 },
];

// Dias da semana como no JavaScript: 0 = domingo, 1 = segunda ... 6 = sábado.
export const barbeiros = [
  {
    id: "rafael",
    nome: "Rafael",
    email: "rafael@example.com",
    cor: "#1d4ed8",
    dias: [2, 3, 4, 5, 6],
    expediente: { inicio: "09:00", fim: "18:00" },
    almoco: { inicio: "12:00", fim: "13:00" },
  },
  {
    id: "bruno",
    nome: "Bruno",
    email: "bruno@example.com",
    cor: "#047857",
    dias: [2, 3, 4, 5, 6],
    expediente: { inicio: "10:00", fim: "19:00" },
    almoco: { inicio: "13:00", fim: "14:00" },
  },
  {
    id: "diego",
    nome: "Diego",
    email: "diego@example.com",
    cor: "#b45309",
    dias: [4, 5, 6],
    expediente: { inicio: "09:00", fim: "19:00" },
    almoco: { inicio: "12:00", fim: "13:00" },
  },
];

export const regrasDaAgenda = {
  intervaloMin: 15, // os horários começam de 15 em 15 minutos
  antecedenciaMinimaMin: 60, // reserva com pelo menos 1 hora de antecedência
  antecedenciaMaximaDias: 30,
  maximoDeReservas: 3, // reservas futuras por telefone ou conta
  cancelamentoAteMin: 120, // cancela pelo link até 2 horas antes
};
