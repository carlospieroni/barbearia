// Uma foto ilustrativa para cada serviço. A chave é o "id" do serviço.
// São fotos grátis do Pexels, para a demonstração. Na barbearia real,
// o ideal é trocar pelas fotos dos cortes feitos por ela.
//
// foco: ponto da foto que deve aparecer (horizontal vertical).
// zoom: aproxima a foto. Sem zoom, vale 1.

export function pexels(numero, largura = 800) {
  return `https://images.pexels.com/photos/${numero}/pexels-photo-${numero}.jpeg?auto=compress&cs=tinysrgb&w=${largura}`;
}

export const fotos = {
  "corte-classico": {
    url: pexels(13758247),
    descricao: "Homem de perfil com cabelo curto sendo penteado",
    foco: "50% 15%",
    autor: "Kordanalev",
    pagina: "https://www.pexels.com/photo/hands-combing-the-man-s-hair-13758247/",
  },
  degrade: {
    url: pexels(12074386),
    descricao: "Cabelo em degradê visto de trás, mais curto perto da nuca",
    foco: "20% 50%",
    autor: "Ali Aliev",
    pagina: "https://www.pexels.com/photo/back-view-of-man-with-black-hair-12074386/",
  },
  barba: {
    url: pexels(7447145),
    descricao: "Barbeiro aparando uma barba cheia com a máquina",
    foco: "100% 50%",
    autor: "Gustavo Fring",
    pagina: "https://www.pexels.com/photo/barber-trimming-beard-7447145/",
  },
  "corte-barba": {
    url: pexels(39559324),
    descricao: "Homem de perfil com degradê e barba desenhada",
    foco: "50% 40%",
    autor: "Brian Silva",
    pagina: "https://www.pexels.com/photo/modern-fade-haircut-with-sharp-beard-style-39559324/",
  },
  luzes: {
    url: pexels(14465623, 1600),
    descricao: "Homem com o topo do cabelo bem claro e as laterais escuras",
    foco: "49% 42%",
    zoom: 2.2,
    autor: "Luis Quintero",
    pagina:
      "https://www.pexels.com/photo/man-in-black-shirt-standing-on-green-grass-field-14465623/",
  },
  "luzes-corte": {
    url: pexels(17928570),
    descricao: "Homem de perfil com mechas claras no topo e laterais em degradê",
    foco: "50% 0%",
    autor: "Pexels User",
    pagina: "https://www.pexels.com/photo/man-with-dyed-hair-in-black-and-white-17928570/",
  },
};
