// O que só existe na cidade de quem joga. `funda`: a peça que é a cidade; uma por mundo (../../cidade/fundar.js).
export const CIDADANIA = {
  carretelMestre: {
    nome: 'Carretel-mestre', w: 1, h: 1, vida: 600, banca: true, receita: { tora: 10, pedra: 10, corda: 2 }, baixa: true, funda: true,
    diz: 'Funda a sua cidade: gente vem pedir para morar, e os baús em volta valem para construir.',
  },
  // `quadro`: lê-se nele as missões e as trocas (../../missoes/). O das vilas é a mesma peça, posta no fim da planta delas
  quadroAvisos: {
    nome: 'Quadro de avisos', w: 1, h: 1, vida: 120, receita: { tora: 2, graveto: 4 }, baixa: true, quadro: true,
    diz: 'Na sua cidade, mostra missões, trocas e pedidos de quem mora nela.',
  },
};
