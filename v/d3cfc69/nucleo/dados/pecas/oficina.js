// Onde se fabrica.
export const OFICINA = {
  bancada: { nome: 'Bancada', w: 2, h: 1, vida: 150, receita: { tora: 4, pedra: 4 }, diz: 'Libera as outras receitas.' },
  mesaImbuir: {
    nome: 'Bancada de imbuir', w: 2, h: 1, vida: 180, banca: true, receita: { tora: 4, pedra: 8, navalha: 2, resina: 2 }, imbui: true,
    diz: 'Põe na arma o poder de um fragmento de monstro.',
  },
  minerador: {
    nome: 'Minerador de madeira', w: 2, h: 2, vida: 160, banca: true, receita: { tora: 14 }, guarda: 6,
    minera: 100, evolui: 'mineradorPedra', diz: 'Cava sozinho. Em caverna vencida, tira minério.',
  },
  mineradorPedra: {
    nome: 'Minerador de pedra', w: 2, h: 2, vida: 320, banca: true, receita: { tora: 6, pedra: 24, ferro: 3 }, guarda: 9,
    minera: 60, evolui: 'mineradorFerro', diz: 'Cava quase duas vezes mais rápido.',
  },
  mineradorFerro: {
    nome: 'Minerador de ferro', w: 2, h: 2, vida: 500, banca: true, receita: { ferro: 10, pedra: 16, prata: 2 }, guarda: 12,
    minera: 35, diz: 'Cava quase três vezes mais que o de madeira.', evolui: 'mineradorDiamante',
  },
  mineradorDiamante: {
    nome: 'Minerador de diamante', w: 2, h: 2, vida: 700, banca: true, receita: { diamante: 4, ferro: 12, pedra: 16 }, guarda: 15,
    minera: 20, diz: 'O mais rápido de todos.',
  },
  // `costura`: de quantos em quantos segundos repete a receita escolhida (../../maquinas.js)
  costuradeira: {
    nome: 'Costuradeira', w: 2, h: 1, vida: 220, banca: true, receita: { ferro: 4, tora: 6, redstone: 4 }, guarda: 8, costura: 30,
    diz: 'Escolha uma receita da bancada: ela repete a cada 30 segundos com o que estiver dentro. Um Novelo pode abastecer.',
  },
  // `torre`: gasta uma flecha por tiro, e só mira em inimigo (../../hostil.js)
  torreAgulhas: {
    nome: 'Torre de agulhas', w: 1, h: 1, vida: 260, banca: true, receita: { pedra: 6, ferro: 3, redstone: 3 }, guarda: 2,
    torre: { gasta: 'flecha', cada: 2, dano: 15, alcance: 8, vel: 18 },
    diz: 'Guarde flechas nela. Atira sozinha em monstro e em quem ataca a base, até 8 blocos, por cima de cerca e muro.',
  },
  // `desce`: leva ao nível de baixo (../../descida.js)
  descida: {
    nome: 'Descida', w: 1, h: 1, vida: 500, receita: { kitDescida: 1 }, desce: true,
    diz: 'Abre uma caverna embaixo de você, em qualquer chão firme. Lá dentro dá para abrir outra: são três níveis.',
  },
};
