// A roda de atitudes, e o silêncio de quem viu. As regras estão em ../atitudes.js e ../fama.js.
import { ATITUDES } from '../dados/fama.js';
import { VIAJANTE, escuta } from '../dados/viajantes.js';
import { aceitaAtitude, tomarAtitude } from '../atitudes.js';
import { calar, deveCalar } from '../fama.js';
import { viajantePublico } from '../viajantes.js';
import { perto } from './comum.js';

function achar(m, j, c) {
  const v = typeof c.id === 'string' ? m.viajantes.get(c.id) : null;
  const o = v && perto(j, v.x, v.z, VIAJANTE.conversa) && viajantePublico(v);
  return o && escuta(o, j.id) && aceitaAtitude(o, j.id) ? v : null;
}
export const ATITUDE_COMANDOS = {
  atitude(m, j, c) {
    const v = typeof c.qual === 'string' && Object.hasOwn(ATITUDES, c.qual) ? achar(m, j, c) : null;
    return !!v && tomarAtitude(m, v, j, c.qual);
  },
  // `com`: 'nivel' ou 'ameaca'
  calar(m, j, c) {
    const v = c.com === 'nivel' || c.com === 'ameaca' ? achar(m, j, c) : null;
    return !!v && deveCalar(m, v, j) && calar(m, v, j, c.com) !== null;
  },
};
