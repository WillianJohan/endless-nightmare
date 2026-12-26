// Estaca no chão fere o mutante que passa por cima e vai se gastando.
import { PECAS } from '../dados/itens.js';
import { ferirBicho } from '../golpes.js';

export const estacas = {
  nome: 'estacas',
  passo(m) {
    if (m.passos % 4) return;
    for (const b of m.bichos.values()) {
      if (!b.virou || b.sumido || b.morreu || b.espeto > m.tempo) continue;
      const p = m.terreno.celas.get(`${Math.floor(b.x)},${Math.floor(b.z)}`);
      const fere = p && PECAS[p.tipo].fere;
      if (!fere) continue;
      b.espeto = m.tempo + 1;
      ferirBicho(m, b, fere, null);
      if (--p.usos <= 0) m.terreno.tirarPeca(p);
      else m.terreno.pecaMudou(p);
    }
  },
};
