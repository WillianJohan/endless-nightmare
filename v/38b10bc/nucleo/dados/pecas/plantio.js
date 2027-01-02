// O que se planta no chão pelo modo construção. Não vira peça: `planta` passa o pedido a ../../tocos.js, e o que nasce é uma árvore do mundo.
export const PLANTIO = {
  mudaPlantada: {
    nome: 'Muda de árvore', w: 1, h: 1, vida: 1, receita: { muda: 1 }, planta: true,
    diz: 'Cresce em cinco dias e vira a árvore do lugar. Só em chão de terra, a céu aberto. Para conseguir mudas, arranque um toco.',
  },
};
