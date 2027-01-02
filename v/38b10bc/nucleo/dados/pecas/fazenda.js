// A fazendinha. `cocho`: os criados comem o que se guarda nele, e a fabricação não tira dali. `ninho`: o bicho que deixa ali o que dá.
export const FAZENDINHA = {
  trigal: {
    nome: 'Canteiro de trigo', w: 2, h: 2, vida: 80, banca: true, receita: { graveto: 4, semente: 4 }, passa: true,
    colhe: { cada: 1800, da: { trigo: 8, semente: 1 } }, diz: 'Oito trigos e uma semente a cada três dias. Colheu, nasce de novo.',
  },
  viveiro: {
    nome: 'Viveiro', w: 3, h: 3, vida: 120, banca: true, receita: { tora: 6, semente: 4 }, passa: true,
    colhe: { cada: 1200, da: { tora: 3 } }, diz: 'Arvorezinhas que dão três toras a cada dois dias. Colheu, crescem de novo.',
  },
  cocho: {
    nome: 'Cocho', w: 2, h: 1, vida: 100, banca: true, receita: { tora: 3, graveto: 2 }, baixa: true, guarda: 4, cocho: true,
    diz: 'Ponha capim, semente, cogumelo ou trigo: os animais criados comem sozinhos e têm filhote.',
  },
  galinheiro: {
    nome: 'Galinheiro', w: 2, h: 2, vida: 150, banca: true, receita: { tora: 6, capim: 8 }, guarda: 4, ninho: 'galinha',
    diz: 'As galinhas criadas por perto botam os ovos aqui dentro.',
  },
};
