// O que o minerador automático tira do chão, em pesos. Só uma caverna vencida dá minério.
export const FILAO = {
  superficie: [[70, 'pedra'], [20, 'silex'], [10, 'carvao']],
  caverna: [[38, 'minerioFerro'], [22, 'carvao'], [18, 'pedra'], [13, 'minerioPrata'], [9, 'cristal'], [12, 'redstone']],
};
// O que aparece no meio da rocha que se cava: peso, coisa (biomas.js) e a quantos blocos das salas começa a aparecer.
export const FILOES = [[26, 'rochaCarvao', 0], [26, 'rochaFerro', 0], [20, 'rochaPrata', 2.5], [22, 'rochaRedstone', 3.5], [14, 'rochaCristal', 4.5]];
// O mesmo para os níveis fundos, onde o bom aparece mais e mais perto; `chance` é a parte da rocha com mancha (no nível 1, 0,3).
export const FILOES_DO_FUNDO = {
  2: { chance: 0.37, filoes: [[18, 'rochaCarvao', 0], [28, 'rochaFerro', 0], [24, 'rochaPrata', 1], [20, 'rochaRedstone', 1.5], [14, 'rochaCristal', 2.5]] },
  3: { chance: 0.45, filoes: [[8, 'rochaCarvao', 0], [20, 'rochaFerro', 0], [28, 'rochaPrata', 0], [26, 'rochaRedstone', 0.5], [24, 'rochaCristal', 1]] },
};
// O diamante, só nos níveis fundos: a parte das manchas de minério que é dele, e a quantos blocos das galerias começa.
export const DIAMANTE = { 2: { parte: 0.05, desde: 2 }, 3: { parte: 0.12, desde: 1 } };
// O que se acha no chão das galerias: a chance por bloco e o quê, em pesos.
export const ACHADOS_DO_FUNDO = {
  2: { chance: 0.045, lista: [[20, 'cogumeloAzul'], [16, 'carvaoSolto'], [14, 'pedra'], [22, 'veio'], [16, 'veioPrata'], [8, 'cristal'], [4, 'cristalGrande']] },
  3: { chance: 0.055, lista: [[16, 'cogumeloAzul'], [8, 'carvaoSolto'], [14, 'veio'], [28, 'veioPrata'], [14, 'cristal'], [18, 'cristalGrande']] },
};
