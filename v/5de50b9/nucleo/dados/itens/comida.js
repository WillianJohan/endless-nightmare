// O que se come. `assa` é no que vira perto do fogo.
export const COMIDA = {
  fruta: { nome: 'Fruta', pilha: 20, come: { fome: 10, vida: 1 }, assa: 'frutaAssada' },
  frutaAssada: { nome: 'Fruta assada', pilha: 20, come: { fome: 14, vida: 3 } },
  cogumelo: {
    nome: 'Cogumelo', pilha: 20, come: { fome: 8, vida: -5 }, assa: 'cogumeloAssado',
    diz: 'Assar no fogo deixa melhor. Perto de um porco, vai para a mão: ele vem atrás.',
  },
  cogumeloAssado: { nome: 'Cogumelo assado', pilha: 20, come: { fome: 14, vida: 5 } },
  carne: { nome: 'Carne crua', pilha: 20, come: { fome: 12, vida: -5 }, assa: 'carneAssada' },
  peixe: { nome: 'Peixe', pilha: 20, come: { fome: 10, vida: -2 }, assa: 'peixeAssado' },
  peixeAssado: { nome: 'Peixe assado', pilha: 20, come: { fome: 28, vida: 8 } },
  tentaculo: { nome: 'Tentáculo', pilha: 20, come: { fome: 8, vida: -5 }, assa: 'tentaculoAssado' },
  tentaculoAssado: { nome: 'Tentáculo assado', pilha: 20, come: { fome: 24, vida: 12 } },
  carneAssada: { nome: 'Carne assada', pilha: 20, come: { fome: 35, vida: 10 } },
};
