// As bolinhas de nível que ficaram no chão.
import { BOLINHAS } from '../../dados/nivel.js';
import { LONGE, num } from '../comum.js';

export const limparBolinhas = (valor) =>
  (Array.isArray(valor) ? valor.slice(0, BOLINHAS.cabem) : [])
    .filter((o) => o && BOLINHAS.tamanhos.includes(o.n))
    .map((o) => ({ n: o.n, x: num(o.x, -LONGE, LONGE, NaN), z: num(o.z, -LONGE, LONGE, NaN), t: num(o.t, 0, BOLINHAS.dura, 0) }))
    .filter((o) => o.t > 0 && Number.isFinite(o.x + o.z));
export const bolinhas = { campo: 'bolinhas', limpar: limparBolinhas };
