// Chão que se constrói (`piso`): fica por baixo das outras peças, serve em terra e em cima da água, e nele se anda e se constrói.
// Encostando um no outro, vira ponte. No andar de cima, é ele que faz o chão, a partir da escada ou de uma parede de baixo.
export const PISOS = {
  chaoGraveto: { nome: 'Chão de graveto', w: 1, h: 1, vida: 30, receita: { graveto: 2, capim: 1 }, passa: true, piso: true, diz: 'Ponte barata. Vale na água e em terra.' },
  chaoTabua: { nome: 'Chão de tábua', w: 1, h: 1, vida: 60, receita: { tora: 1 }, passa: true, piso: true, diz: 'Vale na terra, na água e no andar de cima.' },
  chaoPedra: { nome: 'Chão de pedra', w: 1, h: 1, vida: 120, receita: { pedra: 3 }, passa: true, piso: true, diz: 'Calçada. Vale na água e em terra.' },
};
