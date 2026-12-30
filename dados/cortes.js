// Cortes mostrados na página inicial. A pesquisa está em docs/cortes-em-alta.md.
// servicoId: o serviço que o cliente agenda para fazer este corte.
// As fotos são do Pexels, como em dados/fotos.js: troque pelas da barbearia.
import { fotos, pexels } from "./fotos.js";

export const cortes = [
  {
    id: "degrade-baixo",
    nome: "Degradê baixo",
    descricao:
      "Laterais e nuca diminuem aos poucos, perto da orelha. O topo fica com volume natural.",
    combina: "todos os tipos de cabelo",
    servicoId: "degrade",
    foto: {
      url: pexels(7447127),
      descricao: "Homem sorrindo, de perfil, com degradê baixo e topo crespo curto",
      foco: "60% 25%",
      zoom: 1.5,
      autor: "Gustavo Fring",
      pagina: "https://www.pexels.com/photo/man-ready-for-haircut-7447127/",
    },
  },
  {
    id: "mullet-moderno",
    nome: "Mullet moderno",
    descricao: "Frente e laterais mais curtas e nuca mais comprida, com transição suave.",
    combina: "do liso ao crespo",
    servicoId: "corte-classico",
    foto: {
      url: pexels(11395987),
      descricao: "Homem com franja curta, laterais baixas e nuca comprida",
      foco: "50% 10%",
      zoom: 1.4,
      autor: "annmteu",
      pagina: "https://www.pexels.com/photo/a-man-with-a-mullet-hairstyle-11395987/",
    },
  },
  {
    id: "cacheado-com-volume",
    nome: "Cacheado com volume",
    descricao: "Cachos soltos e volumosos no topo, com as laterais em degradê.",
    combina: "cacheado e crespo",
    servicoId: "degrade",
    foto: {
      url: pexels(19753275),
      descricao: "Homem de perfil com cachos volumosos no topo e laterais em degradê",
      foco: "55% 15%",
      zoom: 1.4,
      autor: "Vitaliy Haiduk",
      pagina: "https://www.pexels.com/photo/man-with-curly-hair-and-a-beard-19753275/",
    },
  },
  {
    id: "medio-em-camadas",
    nome: "Médio em camadas",
    descricao: "Comprimento entre a orelha e a nuca, com camadas que dão leveza e movimento.",
    combina: "ondulado, cacheado e liso",
    servicoId: "corte-classico",
    foto: {
      url: pexels(10204120),
      descricao: "Homem de frente com cabelo ondulado na altura do queixo",
      foco: "50% 15%",
      zoom: 1.1,
      autor: "cottonbro studio",
      pagina: "https://www.pexels.com/photo/portrait-of-a-man-in-a-brown-shirt-10204120/",
    },
  },
  {
    id: "french-crop",
    nome: "French crop",
    descricao: "Laterais curtas e topo texturizado, com franja curta jogada para a frente.",
    combina: "liso, ondulado e cacheado",
    servicoId: "degrade",
    foto: {
      url: pexels(31428196),
      descricao: "Homem de perfil com franja curta reta e laterais baixas",
      foco: "65% 10%",
      zoom: 1.5,
      autor: "Nadine Ginzel",
      pagina: "https://www.pexels.com/photo/portrait-of-a-young-man-in-black-shirt-31428196/",
    },
  },
  {
    id: "social-com-risca",
    nome: "Social com risca",
    descricao: "Curto e alinhado, penteado para o lado, com a risca marcada.",
    combina: "liso",
    servicoId: "corte-classico",
    foto: {
      url: pexels(12706272),
      descricao: "Homem de perfil com cabelo penteado para o lado e risca marcada",
      foco: "55% 30%",
      autor: "iam luisao",
      pagina: "https://www.pexels.com/photo/man-at-barber-shop-12706272/",
    },
  },
  {
    id: "black-power",
    nome: "Black power",
    descricao: "Cabelo crespo natural, volumoso e arredondado, com contorno bem definido.",
    combina: "crespo",
    servicoId: "corte-classico",
    foto: {
      url: pexels(30515210),
      descricao: "Homem com cabelo black power volumoso e arredondado",
      foco: "55% 30%",
      zoom: 1.15,
      autor: "Tosin Olowoleni",
      pagina:
        "https://www.pexels.com/photo/portrait-of-young-man-with-afro-hairstyle-outdoors-30515210/",
    },
  },
  {
    id: "raspado-na-maquina",
    nome: "Raspado na máquina",
    descricao: "Cabelo bem curto e uniforme em toda a cabeça. Também é chamado de buzz cut.",
    combina: "todos os tipos de cabelo",
    servicoId: "corte-classico",
    foto: {
      url: pexels(11744656),
      descricao: "Homem com o cabelo raspado bem curto e uniforme",
      foco: "55% 35%",
      zoom: 1.45,
      autor: "Anastasiia Chaikovska",
      pagina: "https://www.pexels.com/photo/portrait-of-a-young-man-shirtless-11744656/",
    },
  },
];

// Foto para mostrar uma reserva: a do corte, se houver, ou a do serviço.
export function fotoDaReserva({ corteNome, servicoId }) {
  return cortes.find((corte) => corte.nome === corteNome)?.foto ?? fotos[servicoId];
}

// O corte só vale junto com o serviço dele. Devolve undefined se não combinar.
export function acharCorte(corteId, servicoId) {
  return cortes.find((c) => c.id === corteId && c.servicoId === servicoId);
}
