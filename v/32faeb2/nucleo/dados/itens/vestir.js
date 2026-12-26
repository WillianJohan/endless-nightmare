// O que vai no corpo e nas costas.
export const VESTIR = {
  colete: {
    nome: 'Colete de couro',
    pilha: 1,
    corpo: 0.3,
    usos: 200,
    banca: true,
    receita: { couro: 5, capim: 4 },
    diz: 'Corta 30% do dano.',
  },
  armadura: {
    nome: 'Armadura de chifre',
    pilha: 1,
    corpo: 0.5,
    usos: 400,
    banca: true,
    receita: { colete: 1, chifre: 4, resina: 2 },
    diz: 'Corta metade do dano.',
  },
  mochila: { nome: 'Mochila', pilha: 1, mochila: true, banca: true, receita: { couro: 4, capim: 6 }, diz: 'Mais 8 espaços.' },
};
