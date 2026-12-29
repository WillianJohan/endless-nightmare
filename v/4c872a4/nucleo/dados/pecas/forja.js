// Onde se derrete, forja, cozinha, seca e planta.
export const FORJA = {
  fornalha: {
    nome: 'Fornalha',
    w: 2,
    h: 2,
    vida: 300,
    banca: true,
    receita: { pedra: 16, tora: 4 },
    luz: { raio: 4, nasce: 90, max: 600 },
    forno: 3,
    derrete: true,
    diz: 'Acesa, derrete minério, faz carvão e assa sozinha.',
  },
  bigorna: { nome: 'Bigorna', w: 1, h: 1, vida: 300, banca: true, receita: { ferro: 6, tora: 2 }, baixa: true, diz: 'Libera o ferro.' },
  caldeirao: { nome: 'Caldeirão', w: 1, h: 1, vida: 150, banca: true, receita: { ferro: 3, pedra: 4 }, baixa: true, diz: 'Faz pratos.' },
  varal: { nome: 'Varal de carne', w: 2, h: 1, vida: 60, banca: true, receita: { tora: 3, corda: 2 }, diz: 'Seca carne sem fogo.' },
  horta: {
    nome: 'Horta',
    w: 2,
    h: 2,
    vida: 80,
    banca: true,
    receita: { tora: 4, semente: 2 },
    passa: true,
    colhe: { cada: 1200, da: { abobora: 4 } },
    diz: 'Quatro abóboras a cada dois dias.',
  },
};
