// O que está no fogo vai ficando pronto sozinho, perto ou longe de quem pôs, enquanto o fogo durar. A conta vai até a hora em que o fogo
// acabou, e não só até agora: num salto de tempo, o que deu para assar antes de ele apagar fica pronto. Fornalha com fio embaixo só
// trabalha com ele ligado. A que está numa linha de Pontinhos e ficou longe (`visto`) espera por ../pontinhos/linha.js.
import { trabalha } from '../circuito.js';
import { PECAS } from '../dados/itens.js';
import { receitaDoFogo } from '../forno.js';

export function assar(m, p, t = m.tempo, calado = false) {
  if (!p.forno) return;
  const acesa = m.terreno.acesa(p, t);
  const { sempre } = PECAS[p.tipo].luz;
  const ate = sempre || p.vila || !p.fogo ? t : Math.min(t, p.fogo.em + p.fogo.r);
  const ligada = !PECAS[p.tipo].derrete || trabalha(m.terreno, p);
  let mudou = false;
  p.forno.forEach((l, k) => {
    if (!l) return;
    const r = receitaDoFogo(p.tipo, l.i);
    // o fio parou a fornalha: guarda quanto já tinha assado e continua dali
    if (!ligada) {
      if (l.em === null) return;
      l.parou = Math.max(0, ate - l.em);
      l.em = null;
      mudou = true;
      return;
    }
    if (l.em === null && acesa && l.n >= r.usa) {
      l.em = t - (l.parou ?? 0);
      mudou = true;
    }
    delete l.parou;
    let fez = 0;
    while (l.em !== null && ate - l.em >= r.tempo) {
      l.n -= r.usa;
      l.feito += r.rende;
      l.em = l.n < r.usa ? null : l.em + r.tempo;
      fez += r.rende;
    }
    if (l.em !== null && (!acesa || l.n < r.usa)) {
      l.em = null;
      mudou = true;
    }
    if (fez) {
      mudou = true;
      if (!calado) m.evento('assou', p.x + 0.5, p.z + 0.5, { p: p.id, i: r.da, fim: l.em === null });
    }
    if (!l.n && !l.feito) p.forno[k] = null;
  });
  if (mudou) m.terreno.pecaMudou(p);
}

export const forno = {
  nome: 'forno',
  passo(m) {
    if (m.passos % 5) return;
    for (const p of m.terreno.luzes.values()) if (p.visto === undefined) assar(m, p);
  },
};
