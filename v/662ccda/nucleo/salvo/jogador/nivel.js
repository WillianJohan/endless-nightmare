// O fio que a pessoa leva e o que ela já escolheu a cada nível. O personagem antigo, de quando o nível era a moeda, é convertido aqui.
import { saldoDe } from '../../nivel.js';

export const fio = { campo: 'fio', limpar: (v, j) => saldoDe(j).fio };
export const evolui = { campo: 'evolui', limpar: (v, j) => saldoDe(j).evolui };
