// Comida do gerador 2. Os pratos se fazem no caldeirão; a carne seca, no varal.
export const PRATOS = {
  enlatado: { nome: 'Enlatado', pilha: 20, come: { fome: 20, vida: 0 } },
  abobora: { nome: 'Abóbora', pilha: 20, come: { fome: 6, vida: 0 } },
  ensopado: { nome: 'Ensopado de carne', pilha: 10, come: { fome: 45, vida: 20 }, banca: 'caldeirao', receita: { carne: 2, fruta: 2 } },
  sopaCogumelo: { nome: 'Sopa de cogumelo', pilha: 10, come: { fome: 28, vida: 30 }, banca: 'caldeirao', receita: { cogumelo: 4 } },
  tortaAbobora: {
    nome: 'Torta de abóbora',
    pilha: 10,
    come: { fome: 38, vida: 15 },
    banca: 'caldeirao',
    receita: { abobora: 2, semente: 1 },
  },
  doceMel: { nome: 'Doce de mel', pilha: 10, come: { fome: 15, vida: 40 }, banca: 'caldeirao', receita: { mel: 2, fruta: 3 } },
  carneSeca: { nome: 'Carne seca', pilha: 20, come: { fome: 22, vida: 8 }, banca: 'varal', receita: { carne: 1 } },
};
