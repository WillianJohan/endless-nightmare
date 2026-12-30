// O que está no fogo vai ficando pronto sozinho, perto ou longe de quem pôs, enquanto o fogo durar.
import { receitaDoFogo } from '../forno.js';

export const forno = {
  nome: 'forno',
  passo(m) {
    if (m.passos % 5) return;
    for (const p of m.terreno.luzes.values()) {
      if (!p.forno) continue;
      const acesa = m.terreno.acesa(p, m.tempo);
      let mudou = false;
      p.forno.forEach((l, k) => {
        if (!l) return;
        const r = receitaDoFogo(p.tipo, l.i);
        if (!acesa || l.n < r.usa) {
          if (l.em !== null) mudou = true;
          l.em = null;
        } else if (l.em === null) {
          l.em = m.tempo;
          mudou = true;
        }
        let fez = 0;
        while (l.em !== null && m.tempo - l.em >= r.tempo) {
          l.n -= r.usa;
          l.feito += r.rende;
          l.em = l.n < r.usa ? null : l.em + r.tempo;
          fez += r.rende;
        }
        if (fez) {
          mudou = true;
          m.evento('assou', p.x + 0.5, p.z + 0.5, { p: p.id, i: r.da, fim: l.em === null });
        }
        if (!l.n && !l.feito) p.forno[k] = null;
      });
      if (mudou) m.terreno.pecaMudou(p);
    }
  },
};
