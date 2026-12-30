// Textos e fotos que apresentam a barbearia na página inicial.
// São exemplos para a demonstração: troque pelos da barbearia real.
import { pexels } from "./fotos.js";

export const capa = {
  url: pexels(7518739, 1920),
  descricao: "",
  foco: "45% 60%",
  autor: "Pavel Danilyuk",
  pagina: "https://www.pexels.com/photo/a-barber-trimming-a-beard-7518739/",
};

// Foto ao lado dos formulários de criar conta e de entrar.
export const fotoDaConta = {
  url: pexels(13758247, 1400),
  descricao: "",
  foco: "50% 25%",
  autor: "Kordanalev",
  pagina: "https://www.pexels.com/photo/hands-combing-the-man-s-hair-13758247/",
};

// Uma frase por serviço. A chave é o "id" do serviço.
export const descricoes = {
  "corte-classico": "Tesoura e máquina, com acabamento na nuca e nas laterais.",
  degrade: "Laterais que diminuem aos poucos, do topo até a pele.",
  barba: "Desenho, aparo e acabamento com navalha.",
  "corte-barba": "Os dois na mesma visita, com o mesmo barbeiro.",
  luzes: "Mechas mais claras, para dar contraste ao cabelo.",
  "luzes-corte": "Mechas mais claras e corte na mesma visita.",
};

// Retratos. A chave é o "id" do barbeiro.
export const retratos = {
  rafael: {
    url: pexels(5188606),
    descricao: "Barbeiro de barba cheia, sorrindo, com uma tesoura na mão",
    foco: "50% 30%",
    autor: "Alexandre Saraiva Carniato",
    pagina: "https://www.pexels.com/photo/smiling-man-with-scissors-on-hand-5188606/",
  },
  bruno: {
    url: pexels(20302333),
    descricao: "Barbeiro de avental, sorrindo, com uma tesoura na mão",
    foco: "62% 14%",
    zoom: 1.7,
    autor: "Ben Khatry",
    pagina: "https://www.pexels.com/photo/hairdresser-holding-scissors-20302333/",
  },
  diego: {
    url: pexels(18483772),
    descricao: "Barbeiro de boné, sorrindo, apoiado na cadeira",
    foco: "52% 5%",
    zoom: 1.25,
    autor: "Marcelo Verfe",
    pagina: "https://www.pexels.com/photo/portrait-of-a-happy-barber-18483772/",
  },
};

export const ambiente = {
  titulo: "Entre e fique à vontade",
  texto:
    "Com hora marcada, a cadeira já está livre quando você chega. É só sentar e contar ao barbeiro o que você quer.",
  fotos: [
    {
      url: pexels(4969838, 1920),
      descricao: "Parede da barbearia com relógio grande, quadros e cadeiras de couro",
      foco: "50% 45%",
      autor: "Maria Orlova",
      pagina:
        "https://www.pexels.com/photo/modern-hairdressing-salon-interior-design-with-leather-chairs-4969838/",
    },
    {
      url: pexels(4969874, 1200),
      descricao: "Barbeiro atendendo um cliente, visto pela porta",
      foco: "60% 60%",
      autor: "Maria Orlova",
      pagina:
        "https://www.pexels.com/photo/masters-and-customers-in-traditional-barbershop-4969874/",
    },
    {
      url: pexels(9703068, 1200),
      descricao: "Cadeira de barbeiro vermelha ao lado da bancada",
      foco: "72% 50%",
      autor: "Jennifer Latham",
      pagina: "https://www.pexels.com/photo/red-armchair-at-hairdresser-9703068/",
    },
  ],
};
