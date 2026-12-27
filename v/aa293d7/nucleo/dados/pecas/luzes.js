// Luz forte que não é fogo de cozinhar.
export const LUZES = {
  lampiao: {
    nome: 'Lampião de poste',
    w: 1,
    h: 1,
    vida: 100,
    banca: true,
    receita: { tora: 2, resina: 2, pedra: 2 },
    luz: { raio: 6, nasce: 150, max: 600, so: { resina: 150 }, noite: true },
    diz: 'Acende sozinho ao anoitecer. Queima resina.',
  },
  farol: {
    nome: 'Farol do Avesso',
    w: 1,
    h: 1,
    vida: 400,
    banca: true,
    receita: { coracao: 1, pedra: 10, resina: 4 },
    luz: { raio: 10, sempre: true },
    diz: 'Luz que nunca apaga.',
  },
};
