// Onde se fabrica.
export const OFICINA = {
  bancada: { nome: 'Bancada', w: 2, h: 1, vida: 150, receita: { tora: 4, pedra: 4 }, diz: 'Libera as outras receitas.' },
  mesaImbuir: {
    nome: 'Bancada de imbuir', w: 2, h: 1, vida: 180, banca: true, receita: { tora: 4, pedra: 8, navalha: 2, resina: 2 }, imbui: true,
    diz: 'Põe na arma o poder de um fragmento de monstro.',
  },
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
  // `desce`: leva ao nível de baixo (../../descida.js)
  descida: {
    nome: 'Descida', w: 1, h: 1, vida: 500, receita: { kitDescida: 1 }, desce: true,
    diz: 'Abre uma caverna embaixo de você, em qualquer chão firme. Lá dentro dá para abrir outra: são três níveis.',
  },
};
