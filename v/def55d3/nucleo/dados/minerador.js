// O que o minerador automático tira do chão, em pesos. Só uma caverna vencida dá minério.
export const FILAO = {
  superficie: [[70, 'pedra'], [20, 'silex'], [10, 'carvao']],
  caverna: [[38, 'minerioFerro'], [22, 'carvao'], [18, 'pedra'], [13, 'minerioPrata'], [9, 'cristal']],
};
// O que aparece no meio da rocha que se cava: peso, coisa (biomas.js) e a quantos blocos das salas começa a aparecer.
export const FILOES = [[26, 'rochaCarvao', 0], [26, 'rochaFerro', 0], [20, 'rochaPrata', 2.5], [22, 'rochaRedstone', 3.5], [14, 'rochaCristal', 4.5]];
