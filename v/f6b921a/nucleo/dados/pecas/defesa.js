// Cerca, portão, armadilha, o altar de onde nasce o golem da base (`golem`: a ficha dele está em ../golem.js) e o para-raios (`paraRaio`:
// até onde protege, em blocos; a regra está em ../../paraRaios.js).
export const DEFESA = {
  cerca: { nome: 'Cerca', w: 1, h: 1, vida: 60, receita: { graveto: 3 }, evolui: 'muroPedra' },
  portao: { nome: 'Portão', w: 1, h: 1, vida: 60, receita: { graveto: 4, tora: 1 }, porta: true },
  armadilha: {
    nome: 'Armadilha',
    w: 1,
    h: 1,
    vida: 20,
    usos: 4,
    passa: true,
    receita: { graveto: 3, capim: 3 },
    diz: 'Pega coelho e sapo.',
  },
  golem: {
    nome: 'Golem da natureza', w: 1, h: 1, vida: 220, banca: true, receita: { pedra: 40, tora: 10, capim: 20, resina: 4, chifre: 2 }, golem: true,
    diz: 'Guarda a base e se conserta com pedra e capim. Um a cada 30 blocos.',
  },
  paraRaios: {
    nome: 'Para-raios', w: 1, h: 1, vida: 200, banca: true, receita: { ferro: 4, pedra: 4 }, paraRaio: 12, aciona: 'raio',
    diz: 'Puxa para si os raios do temporal e protege tudo até 12 blocos em volta. Precisa de céu aberto. Em cima de um fio, dá sinal ao receber um raio.',
  },
};
