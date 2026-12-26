// O que foi catado ou cortado, e quando volta.
import { LONGE, num } from '../comum.js';

export const tirados = {
  campo: 'tirados',
  limpar(valor, chave) {
    const limpo = {};
    for (const [i, v] of Object.entries(valor)) if (/^\d{1,4}$/.test(i) && i < 1024) limpo[i] = num(v, -1, LONGE);
    return limpo;
  },
};
