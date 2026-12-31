// A defesa da cidade: responder ao chefe do ataque de longe, pelo livro, chamar todos às armas, levantar quem caiu e contratar um guerreiro.
// Cara a cara com o chefe valem `pagar`, `blefar` e `encarar` (./viajante.js).
import { ATAQUE, CAIDO } from '../dados/ataque.js';
import { VIAJANTE, escuta } from '../dados/viajantes.js';
import { camadaDe, noTerreo } from '../andares.js';
import { armarCilada } from '../intencao.js';
import { viajantePublico } from '../viajantes.js';
import { brigar, chamarAsArmas, emAlarme, pagarAoChefe } from '../cidade/ataque.js';
import { curaNaBolsa, levantarCom } from '../cidade/caido.js';
import { contratar, semContrato } from '../cidade/soldados.js';
import { perto } from './comum.js';

const nega = (m, j, motivo) => {
  m.evento('recusou', j.x, j.z, { j: j.id, motivo });
  return false;
};
// só quem está na cidade responde por ela
const naCidade = (m, j) => camadaDe(j.z) !== 'caverna' && Math.hypot(j.x - m.cidade.x, noTerreo(j.z) - m.cidade.z) <= ATAQUE.naCidade;

export const DEFESA_COMANDOS = {
  // `com`: 'nivel', 'item' (sai dos baús da cidade) ou 'brigar'
  tributo(m, j, c) {
    const a = m.cidade?.ataque;
    if (a?.fase !== 'cobra') return false;
    if (!naCidade(m, j)) return nega(m, j, 'longeDaCidade');
    if (c.com === 'brigar') {
      brigar(m, a, j);
      return true;
    }
    if (c.com !== 'nivel' && c.com !== 'item') return false;
    return pagarAoChefe(m, j, c.com) || nega(m, j, 'semTributo');
  },
  armas(m, j) {
    if (!emAlarme(m)) return false;
    if (!naCidade(m, j)) return nega(m, j, 'longeDaCidade');
    return chamarAsArmas(m);
  },
  levantar(m, j, c) {
    const v = typeof c.id === 'string' ? m.viajantes.get(c.id) : null;
    if (!v?.mora || !v.caido || !perto(j, v.x, v.z, CAIDO.perto)) return false;
    return curaNaBolsa(j) ? levantarCom(m, v, j) : nega(m, j, 'semCurativo');
  },
  // `com`: 'nivel' ou 'couro'
  contratar(m, j, c) {
    const v = typeof c.id === 'string' ? m.viajantes.get(c.id) : null;
    const serve = v?.humor === 'guerreiro' && !v.vila && !v.mora && !v.dono && !v.hostil && !v.cobra && !v.vampiro && !v.bando && escuta(viajantePublico(v), j.id);
    if (!serve || !perto(j, v.x, v.z, VIAJANTE.conversa) || (c.com !== 'nivel' && c.com !== 'couro')) return false;
    const falta = semContrato(m, j, c.com);
    if (falta) return nega(m, j, falta);
    if (v.intencao === 'cilada') armarCilada(m, v, j); // aceitou, e era cilada: nada troca de mão
    else contratar(m, v, j, c.com);
    return true;
  },
};
