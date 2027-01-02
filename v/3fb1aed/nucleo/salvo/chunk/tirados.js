// O que foi catado ou cortado, e quando volta: -1 é nunca, e `ARRANCADO`, que nem o toco ficou.
import { ARRANCADO } from '../../dados/regras.js';
import { LONGE, num } from '../comum.js';

export const tirados = {
  campo: 'tirados',
  limpar(valor, chave) {
    const limpo = {};
    for (const [i, v] of Object.entries(valor)) if (/^\d{1,4}$/.test(i) && i < 1024) limpo[i] = num(v, ARRANCADO, LONGE);
    return limpo;
  },
};
