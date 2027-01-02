// Consertar o golem com o que ele é feito: o da base e o da vila.
import { GOLEM } from '../dados/golem.js';
import { temTudo } from '../bolsa.js';
import { anotar } from '../golem.js';
import { lado } from '../lado.js';
import { bausPerto, pagar, perto, tudoDe } from './comum.js';

export const GOLEM_COMANDOS = {
  consertar(m, j, c) {
    const g = typeof c.id === 'string' ? m.golens.get(c.id) : null;
    if (!g || j.recarga > 0.05 || g.vida >= g.cheia || !perto(j, g.x, g.z, 3) || lado(m, g, j) !== 'defende') return false;
    const { custo, cura, espera } = GOLEM.conserto;
    const baus = bausPerto(m.terreno, j);
    j.recarga = espera;
    if (!temTudo(tudoDe(j, baus), custo)) {
      m.evento('recusou', j.x, j.z, { j: j.id, motivo: 'semConserto' });
      return false;
    }
    for (const p of pagar(j, custo, baus)) m.terreno.pecaMudou(p);
    g.vida = Math.min(g.cheia, g.vida + cura);
    anotar(m, g);
    j.v++;
    m.evento('consertou', g.x, g.z, { j: j.id, b: g.id });
    return true;
  },
};
