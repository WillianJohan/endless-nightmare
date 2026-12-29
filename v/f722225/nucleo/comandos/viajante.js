// Falar com um viajante: conversar, trocar, dar comida, chamar junto e dispensar.
import { DIA } from '../dados/regras.js';
import { ITENS } from '../dados/itens.js';
import { AMIZADE, LACO, TROCAS, VIAJANTE, escuta, falasPara } from '../dados/viajantes.js';
import { contar, novo, tirar } from '../bolsa.js';
import { aproximar, ehAmigo } from '../amizade.js';
import { aliadoDe, soltar, viajantePublico } from '../viajantes.js';
import { perto, vaga } from './comum.js';

// só se fala com quem está ao lado e aceita ouvir (`escuta`, a mesma conta que a tela faz)
function achar(m, j, c) {
  const v = typeof c.id === 'string' ? m.viajantes.get(c.id) : null;
  return v && escuta(viajantePublico(v), j.id) && perto(j, v.x, v.z, VIAJANTE.conversa) ? v : null;
}
// o amigo que não está bravo: com ele se troca e se viaja
const deBem = (v, j) => !!v && ehAmigo(v, j.id) && !v.bravo[j.id];
// o bandido baixa a arma por uns segundos
function acalmar(m, v, dura) {
  if (v.humor !== 'bandido' || v.amigos.length) return;
  Object.assign(v, { hostil: false, ameaca: 0, golpe: null, tregua: m.tempo + dura });
}

export const VIAJANTE_COMANDOS = {
  conversar(m, j, c) {
    const v = achar(m, j, c);
    if (!v) return false;
    v.conversa = m.tempo + 15;
    v.fala = (v.fala + 1) % falasPara(viajantePublico(v), j.id).length;
    m.evento('falou', v.x, v.z, { v: v.id, j: j.id });
    // o bandido para o assalto para ouvir, uma vez só
    if (!v.ouviu) acalmar(m, v, AMIZADE.tregua.conversa);
    v.ouviu = true;
    if (m.tempo >= (v.papo?.[j.id] ?? 0)) {
      (v.papo ??= {})[j.id] = m.tempo + LACO.espera;
      aproximar(m, v, j, LACO.conversa);
    }
    return true;
  },
  negociar(m, j, c) {
    const v = achar(m, j, c);
    if (!v || v.bravo[j.id] || !vaga(v.ofertas, c.k)) return false;
    const [t, resta] = v.ofertas[c.k];
    const { da, leva } = TROCAS[t];
    if (resta < 1 || contar(j.bolsa, da[0]) < da[1]) return false;
    v.ofertas[c.k][1] = resta - 1;
    tirar(j.bolsa, da[0], da[1]);
    m.dar(j, novo(leva[0], leva[1]));
    v.conversa = m.tempo + 15;
    m.evento('trocou', v.x, v.z, { v: v.id, j: j.id, i: leva[0], n: leva[1] });
    aproximar(m, v, j, LACO.troca);
    return true;
  },
  presentear(m, j, c) {
    const v = achar(m, j, c);
    const come = v && typeof c.i === 'string' && Object.hasOwn(ITENS, c.i) && ITENS[c.i].come;
    if (!come || m.tempo < v.comeu + 2 || !contar(j.bolsa, c.i)) return false;
    tirar(j.bolsa, c.i, 1);
    j.v++;
    v.comeu = m.tempo;
    v.conversa = m.tempo + 15;
    v.vida = Math.min(VIAJANTE.vida[v.humor], v.vida + come.fome);
    delete v.bravo[j.id]; // comida faz as pazes com o amigo
    acalmar(m, v, AMIZADE.tregua.comida);
    m.evento('presenteou', v.x, v.z, { v: v.id, j: j.id, i: c.i });
    aproximar(m, v, j, LACO.comida);
    return true;
  },
  chamar(m, j, c) {
    const v = achar(m, j, c);
    if (!deBem(v, j) || v.dono || v.indo || aliadoDe(m, j.id)) return false;
    // vai junto até o fim do dia seguinte
    Object.assign(v, { dono: j.id, ate: (Math.floor(m.tempo / DIA.total) + 2) * DIA.total, golpe: null, faz: null });
    m.evento('aliou', v.x, v.z, { v: v.id, j: j.id, humor: v.humor, n: 0 });
    return true;
  },
  dispensar(m, j, c) {
    const v = typeof c.id === 'string' ? m.viajantes.get(c.id) : null;
    if (v?.dono !== j.id) return false;
    soltar(m, v);
    return true;
  },
};
