// O que só existe na cidade de quem joga. `funda`: a peça que é a cidade; outra, encostada nela, a aumenta (../../cidade/fundar.js).
export const CIDADANIA = {
  carretelMestre: {
    nome: 'Carretel-mestre', w: 1, h: 1, vida: 600, banca: true, receita: { tora: 10, pedra: 10, corda: 2 }, baixa: true, funda: true,
    diz: 'Funda a sua cidade: gente vem pedir para morar, e os baús em volta valem para construir. Outro, encostado nela, aumenta a cidade.',
  },
  // `armazem`: é sempre dos moradores. O baú só é deles quando alguém escolhe (../../cidade/armazens.js)
  armazem: {
    nome: 'Armazém', w: 2, h: 2, vida: 300, banca: true, receita: { tora: 10, pedra: 6, capim: 8 }, guarda: 48, armazem: true, etiqueta: true,
    diz: 'Guarda as coisas da vila: os moradores põem e tiram. Em baú privado, não mexem.',
  },
  // `quadro`: lê-se nele as missões e as trocas (../../missoes/). O das vilas é a mesma peça, posta no fim da planta delas
  quadroAvisos: {
    nome: 'Quadro de avisos', w: 1, h: 1, vida: 120, receita: { tora: 2, graveto: 4 }, baixa: true, quadro: true,
    diz: 'Na sua cidade, mostra missões, trocas e pedidos de quem mora nela.',
  },
};
