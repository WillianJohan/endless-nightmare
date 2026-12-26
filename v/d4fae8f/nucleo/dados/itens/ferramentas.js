// Machado, tocha e curativo.
export const FERRAMENTAS = {
  machado: {
    nome: 'Machado',
    pilha: 1,
    mao: { estilo: 'machado', dano: 12, ritmo: 0.65, alcance: 1.6, arco: 1.3, empurra: 0.5 },
    usos: 80,
    corta: true,
    receita: { graveto: 2, silex: 2 },
    diz: 'Corta árvore.',
  },
  tocha: {
    nome: 'Tocha',
    pilha: 1,
    mao: { dano: 6 },
    dura: 90,
    receita: { graveto: 2, capim: 2 },
    diz: 'Luz fraca: clareia o caminho e chamusca monstro, mas não segura nenhum.',
  },
  curativo: { nome: 'Curativo', pilha: 10, come: { fome: 0, vida: 30 }, receita: { capim: 4, resina: 1 }, diz: 'Cura 30 de vida.' },
};
