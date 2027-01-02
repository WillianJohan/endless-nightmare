// Os bichos que saíram do estado inicial.
import { LONGE, num, limparItem } from '../comum.js';

export const bichos = {
  campo: 'bichos',
  limpar(valor, chave) {
    const limpo = {};
    for (const [id, b] of Object.entries(valor)) {
      if (!/^-?\d+_-?\d+_\d+$/.test(id) || !b) continue;
      // vida zero ou negativa é bicho morto que foi salvo antes de sair
      limpo[id] = b.volta || b.v <= 0
        ? { volta: num(b.volta, 0, LONGE, 1) }
        : { x: num(b.x, -LONGE, LONGE), z: num(b.z, -LONGE, LONGE), v: num(b.v, 0.01, 1, 1) };
      // a fome de quem caça
      if (!limpo[id].volta && b.f !== undefined) limpo[id].f = num(b.f, 0, 1, 0.5);
      // quando a lã, o leite ou o ovo do selvagem volta
      if (!limpo[id].volta && b.p !== undefined) limpo[id].p = num(b.p, 0, LONGE, 0);
      // o que a raposa roubou, ou a presa na garra
      const leva = !limpo[id].volta && limparItem(b.leva);
      if (leva) limpo[id].leva = leva;
    }
    return limpo;
  },
};
