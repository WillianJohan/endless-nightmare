// Com o povo da vila: pagar o estrago que se fez e entregar um bandido ao guarda.
import { VIAJANTE, escuta } from '../dados/viajantes.js';
import { contar, tirar } from '../bolsa.js';
import { fezBem } from '../fama.js';
import { devido, quitar } from '../lado.js';
import { cobrar } from '../nivel.js';
import { viajantePublico } from '../viajantes.js';
import { caguetar } from '../vilas/denuncia.js';
import { povoDe } from '../vilas/ficha.js';
import { dizer } from '../vilas/moradores.js';
import { perto } from './comum.js';

function achar(m, j, c) {
  const v = typeof c.id === 'string' ? m.viajantes.get(c.id) : null;
  return v?.vila && escuta(viajantePublico(v), j.id) && perto(j, v.x, v.z, VIAJANTE.conversa) ? v : null;
}

export const VILA_COMANDOS = {
  // `com`: 'nivel', ou o item, dos que a vila aceita. Paga tudo de uma vez
  indenizar(m, j, c) {
    const v = achar(m, j, c);
    const deve = v && devido(m, v.vila, j.id);
    if (!deve) return false;
    const { nivel, itens } = povoDe(v.vila).aceita;
    if (c.com === 'nivel') {
      if (!cobrar(j, deve * nivel)) return false;
    } else {
      const quer = itens.find(([i]) => i === c.com);
      if (!quer || contar(j.bolsa, quer[0]) < quer[1] * deve) return false;
      tirar(j.bolsa, quer[0], quer[1] * deve);
      j.v++;
    }
    quitar(m, v.vila, j);
    m.evento('pagouVila', v.x, v.z, { v: v.id, j: j.id });
    dizer(m, v, 'pagou', { j: j.id });
    fezBem(m, j, 'quitar');
    return true;
  },
  caguetar(m, j, c) {
    const v = achar(m, j, c);
    if (v?.papel !== 'guarda' || devido(m, v.vila, j.id) || typeof c.quem !== 'string') return false;
    return caguetar(m, v, j, c.quem);
  },
};
