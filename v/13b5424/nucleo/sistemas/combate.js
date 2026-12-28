// Os tempos do combate de cada pessoa: rolamento, combo, carga, remendo e o comando guardado.
import { PASSO } from '../dados/regras.js';
import { tempoDeLuta } from '../combate.js';

export const combate = {
  nome: 'combate',
  passo(m) {
    for (const j of m.vivos) tempoDeLuta(m, j, PASSO);
  },
};
