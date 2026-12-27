// Falar com um viajante: conversar, trocar, dar comida, chamar junto e dispensar.
import { DIA } from '../dados/regras.js';
import { ITENS } from '../dados/itens.js';
import { FALAS, TROCAS, VIAJANTE } from '../dados/viajantes.js';
import { contar, novo, tirar } from '../bolsa.js';
import { aliadoDe, ofertas, soltar } from '../viajantes.js';
import { perto, vaga } from './comum.js';

// só se fala com quem está ao lado, em paz, sem mágoa e que não é aliado de outra pessoa; com bandido não há conversa
function achar(m, j, c) {
  const v = typeof c.id === 'string' ? m.viajantes.get(c.id) : null;
  if (!v || v.humor === 'bandido' || v.hostil || v.magoado || v.foge || (v.dono && v.dono !== j.id) || !perto(j, v.x, v.z, VIAJANTE.conversa)) return null;
  return v;
}
const conta = (v, j) => {
  if (!v.confia.includes(j.id)) v.confia.push(j.id);
};

export const VIAJANTE_COMANDOS = {
  conversar(m, j, c) {
    const v = achar(m, j, c);
    if (!v) return false;
    v.conversa = m.tempo + 15;
    const lista = v.dono ? FALAS.aliado : FALAS[v.humor] ?? FALAS.amigo;
    v.fala = (v.fala + 1) % lista.length;
    m.evento('falou', v.x, v.z, { v: v.id, j: j.id });
    return true;
  },
  negociar(m, j, c) {
    const v = achar(m, j, c);
    if (!v || v.humor !== 'amigo' || !vaga(v.ofertas, c.k)) return false;
    const [t, resta] = v.ofertas[c.k];
    const { da, leva } = TROCAS[t];
    if (resta < 1 || contar(j.bolsa, da[0]) < da[1]) return false;
    v.ofertas[c.k][1] = resta - 1;
    tirar(j.bolsa, da[0], da[1]);
    m.dar(j, novo(leva[0], leva[1]));
    conta(v, j);
    v.conversa = m.tempo + 15;
    m.evento('trocou', v.x, v.z, { v: v.id, j: j.id, i: leva[0], n: leva[1] });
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
    conta(v, j);
    if (v.humor === 'desconfiado') {
      Object.assign(v, { humor: 'amigo', skin: 'viajante_amigo', ofertas: ofertas(m), indo: false, aperto: 0 });
      v.destino = { x: v.x, z: v.z };
    }
    m.evento('presenteou', v.x, v.z, { v: v.id, j: j.id, i: c.i });
    return true;
  },
  chamar(m, j, c) {
    const v = achar(m, j, c);
    if (!v || v.dono || v.humor !== 'amigo' || !v.confia.includes(j.id) || aliadoDe(m, j.id)) return false;
    // vai junto até o fim do dia seguinte
    Object.assign(v, { dono: j.id, ate: (Math.floor(m.tempo / DIA.total) + 2) * DIA.total, golpe: null, indo: false });
    m.evento('aliou', v.x, v.z, { v: v.id, j: j.id });
    return true;
  },
  dispensar(m, j, c) {
    const v = typeof c.id === 'string' ? m.viajantes.get(c.id) : null;
    if (v?.dono !== j.id) return false;
    soltar(m, v);
    return true;
  },
};
