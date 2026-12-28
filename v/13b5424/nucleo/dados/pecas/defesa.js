// Cerca, portão e armadilha.
export const DEFESA = {
  cerca: { nome: 'Cerca', w: 1, h: 1, vida: 60, receita: { graveto: 3 } },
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
};
