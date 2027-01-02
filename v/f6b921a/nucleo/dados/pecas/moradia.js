// Guardar, dormir e renascer. `podeSerDaVila`: na cidade, quem joga escolhe se os moradores usam (../../cidade/armazens.js).
export const MORADIA = {
  bau: { nome: 'Baú', w: 1, h: 1, vida: 100, banca: true, receita: { tora: 4 }, guarda: 16, etiqueta: true, podeSerDaVila: true, diz: 'Na sua cidade, abra e escolha: privado ou da vila.' },
  bauGrande: { nome: 'Baú grande', w: 2, h: 1, vida: 200, banca: true, receita: { tora: 12 }, guarda: 48, etiqueta: true, podeSerDaVila: true, diz: 'Guarda o triplo.' },
  barraca: {
    nome: 'Barraca',
    w: 2,
    h: 2,
    vida: 100,
    banca: true,
    receita: { graveto: 8, capim: 10, couro: 2 },
    camas: 1,
    diz: 'Dormir e renascer.',
  },
  casa: {
    nome: 'Casa de madeira',
    w: 4,
    h: 3,
    vida: 500,
    banca: true,
    receita: { tora: 16, pedra: 8, capim: 6, resina: 4 },
    camas: 4,
    guarda: 24,
    diz: 'Dormir, renascer e guardar.',
  },
};
