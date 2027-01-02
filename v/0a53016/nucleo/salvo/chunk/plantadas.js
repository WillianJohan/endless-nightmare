// As árvores que se plantaram neste chunk (../../tocos.js): { índice: { t: tipo, m: 1 enquanto é muda } }. Onde ninguém plantou o campo nem existe.
import { COISAS } from '../../dados/biomas.js';

export const plantadas = {
  campo: 'plantadas',
  limpar(valor) {
    const limpo = {};
    for (const [i, p] of Object.entries(valor))
      if (/^\d{1,4}$/.test(i) && i < 1024 && typeof p?.t === 'string' && Object.hasOwn(COISAS, p.t) && COISAS[p.t].toco) limpo[i] = { t: p.t, ...(p.m && { m: 1 }) };
    return Object.keys(limpo).length ? limpo : undefined;
  },
};
