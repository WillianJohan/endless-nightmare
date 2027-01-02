// Dormir e acordar.
import { ehNoite } from '../dados/regras.js';
import { PECAS } from '../dados/itens.js';
import { comodo } from '../casa.js';
import { devido } from '../lado.js';
import { faltaPagarCama } from '../vilas/oficios.js';
import { barulho } from '../sistemas/ronda.js';
import { alcanca } from './comum.js';

export const DORMIR = {
  dormir(m, j, c) {
    const p = m.terreno.peca(c.id);
    const camas = p && PECAS[p.tipo].camas;
    if (!camas || !alcanca(j, p, m.terreno)) return false;
    const motivo = !ehNoite(m.tempo)
      ? 'dia'
      : p.vila && devido(m, p.vila, j.id)
        ? 'vilaFechada'
      : faltaPagarCama(m, j, p)
        ? 'semQuarto'
      : !m.terreno.protegida(p, m.tempo)
        ? 'semLuz'
        : PECAS[p.tipo].dentro && !m.terreno.coberto(p.x, p.z) && !comodo(m.terreno, p.x, p.z)
          ? 'semTeto'
        : m.vivos.filter((o) => o.dorme === p.id && o !== j).length >= camas
          ? 'cheia'
        : barulho(m, j)
          ? 'barulho'
          : null;
    if (motivo) {
      m.evento('naoDorme', j.x, j.z, { j: j.id, motivo });
      return false;
    }
    j.dorme = p.id;
    j.cama = { id: p.id, x: j.x, z: j.z };
    j.v++;
    m.evento('dormiu', j.x, j.z, { j: j.id });
    return true;
  },
  acordar(m, j) {
    j.dorme = null;
    return true;
  },
};
