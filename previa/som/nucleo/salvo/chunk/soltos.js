// O que está no chão, inclusive as trouxas.
import { LONGE, num, texto, limparItem } from '../comum.js';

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
          itens: (Array.isArray(o.itens) ? o.itens : []).slice(0, 40).map(limparItem).filter(Boolean),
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
