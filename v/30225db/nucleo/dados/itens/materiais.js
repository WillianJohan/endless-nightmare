// O que se junta e serve de material ou combustível.
export const MATERIAIS = {
  graveto: { nome: 'Graveto', pilha: 40, queima: 20 },
  capim: { nome: 'Capim', pilha: 40, queima: 10, racao: true, diz: 'Serve de material. Com ele na mão, ovelha e vaca vêm atrás.' },
  muda: { nome: 'Muda de árvore', pilha: 20, queima: 15, poe: 'mudaPlantada', diz: 'Sai do toco arrancado. Plante no chão livre: em cinco dias vira a árvore do lugar, que se corta e volta como as outras.' },
  pedra: { nome: 'Pedra', pilha: 40 },
  silex: { nome: 'Sílex', pilha: 40 },
  tora: { nome: 'Tora', pilha: 20, queima: 90, derrete: { da: 'carvao', usa: 3, rende: 2, tempo: 12 } },
  resina: { nome: 'Resina', pilha: 20, queima: 60 },
  couro: { nome: 'Couro', pilha: 20 },
  navalha: { nome: 'Navalha', pilha: 20 },
  glandula: { nome: 'Glândula ácida', pilha: 20 },
  chifre: { nome: 'Chifre rachado', pilha: 20 },
  coracao: { nome: 'Coração do Avesso', pilha: 5 },
};
