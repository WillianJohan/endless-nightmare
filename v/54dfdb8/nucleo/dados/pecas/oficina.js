// Onde se fabrica.
export const OFICINA = {
  bancada: { nome: 'Bancada', w: 2, h: 1, vida: 150, receita: { tora: 4, pedra: 4 }, diz: 'Libera as outras receitas.' },
  minerador: {
    nome: 'Minerador de madeira', w: 2, h: 2, vida: 160, banca: true, receita: { tora: 14 }, guarda: 6,
    minera: 100, diz: 'Cava sozinho. Em caverna vencida, tira minério.',
  },
  mineradorPedra: {
    nome: 'Minerador de pedra', w: 2, h: 2, vida: 320, banca: true, receita: { tora: 6, pedra: 24, ferro: 3 }, guarda: 9,
    minera: 60, diz: 'Cava quase duas vezes mais rápido.',
  },
  mineradorFerro: {
    nome: 'Minerador de ferro', w: 2, h: 2, vida: 500, banca: true, receita: { ferro: 10, pedra: 16, prata: 2 }, guarda: 12,
    minera: 35, diz: 'O mais rápido de todos.',
  },
};
