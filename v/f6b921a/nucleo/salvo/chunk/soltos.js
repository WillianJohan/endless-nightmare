// O que está no chão, inclusive as trouxas.
import { FIO_MAX } from '../../dados/nivel.js';
import { LONGE, num, texto, limparItem } from '../comum.js';

// quantas pilhas uma trouxa guarda: a maior bolsa cheia de pilhas em dobro, mais o que se veste
const TROUXA = 120;
const fioDaTrouxa = (o) => Math.floor(num(o.fio, 0, FIO_MAX, 0));
export const soltos = {
  campo: 'soltos',
  limpar(valor, chave) {
    const limpo = {};
    for (const o of Object.values(valor)) {
      const id = texto(o?.id, 60);
      if (!id.startsWith(`${chave}|`)) continue;
      const lugar = { id, x: num(o.x, -LONGE, LONGE), z: num(o.z, -LONGE, LONGE) };
      if (o.i === 'trouxa')
        limpo[id] = {
          i: 'trouxa',
          de: texto(o.de, 14),
          itens: (Array.isArray(o.itens) ? o.itens : []).slice(0, TROUXA).map(limparItem).filter(Boolean),
          ...(fioDaTrouxa(o) && { fio: fioDaTrouxa(o) }),
          ...lugar,
        };
      else {
        const e = limparItem(o);
        if (e) limpo[id] = { ...e, ...lugar };
      }
    }
    return limpo;
  },
};
