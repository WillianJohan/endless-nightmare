// Os golens de vila que não estão inteiros: a parte da vida que sobrou (`v`), ou a hora em que o povo o refaz (`volta`).
import { LONGE, num } from '../comum.js';

const MAX = 500;
export const golens = {
  campo: 'golens',
  limpar(valor) {
    if (!valor || typeof valor !== 'object') return {};
    const lista = Object.entries(valor).filter(([id, s]) => /^[a-zA-Z]{1,20}:[\w,-]{1,30}\/\d$/.test(id) && s && typeof s === 'object');
    return Object.fromEntries(lista.slice(0, MAX).map(([id, s]) => [id, s.volta ? { volta: num(s.volta, 0, LONGE, 0) } : { v: num(s.v, 0.01, 1, 1) }]));
  },
};
