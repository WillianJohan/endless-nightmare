// O que a fazenda dá: o que os animais têm sem morrer (dados/criacao.js), o trigo do canteiro e o que se faz com eles.
export const FAZENDA = {
  la: { nome: 'Lã', pilha: 20, diz: 'Material. Tosquie uma ovelha: a lã cresce de novo.' },
  leite: { nome: 'Leite', pilha: 20, come: { fome: 10, vida: 4 }, diz: 'Mata a fome. A vaca dá mais depois de um tempo.' },
  ovo: { nome: 'Ovo', pilha: 20, come: { fome: 6, vida: 0 }, assa: 'ovoFrito', diz: 'Fica melhor no fogo. A galinha bota outro depois de um tempo.' },
  ovoFrito: { nome: 'Ovo frito', pilha: 20, come: { fome: 16, vida: 4 } },
  trigo: { nome: 'Trigo', pilha: 40, racao: true, diz: 'Faz pão e bolo. Com ele na mão, todo animal da fazenda vem atrás.' },
  pao: { nome: 'Pão', pilha: 20, come: { fome: 30, vida: 5 }, banca: 'caldeirao', receita: { trigo: 3 } },
  queijo: { nome: 'Queijo', pilha: 20, come: { fome: 26, vida: 12 }, banca: 'caldeirao', receita: { leite: 2 } },
  bolo: { nome: 'Bolo', pilha: 10, come: { fome: 75, vida: 30 }, banca: 'caldeirao', receita: { trigo: 3, ovo: 2, leite: 1 } },
  casacoLa: {
    nome: 'Casaco de lã',
    pilha: 1,
    corpo: 0.15,
    usos: 200,
    banca: true,
    receita: { la: 6 },
    quente: true,
    diz: 'Corta 15% do dano e aquece na nevasca.',
  },
};
