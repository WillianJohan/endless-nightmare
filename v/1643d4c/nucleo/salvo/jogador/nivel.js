// O nível guardado, o que já há na barra e o que foi evoluído.
import { EVOLUCOES, NIVEL } from '../../dados/nivel.js';
import { num } from '../comum.js';

export const limparEvolui = (v) => Object.fromEntries(Object.entries(EVOLUCOES).map(([e, d]) => [e, Math.floor(num(v?.[e], 0, d.max, 0))]));
export const nivel = { campo: 'nivel', limpar: (v) => Math.floor(num(v, 0, NIVEL.max, 0)) };
export const pontos = { campo: 'pontos', limpar: (v) => Math.floor(num(v, 0, NIVEL.teto - 1, 0)) };
export const evolui = { campo: 'evolui', limpar: limparEvolui };
