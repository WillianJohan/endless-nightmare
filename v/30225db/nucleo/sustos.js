// O que tira o bicho da luta sem ferir: a rede, que prende, e a corneta, que põe para correr. Números em dados/combate.js.
import { PASSO } from './dados/regras.js';
import { CORNETA } from './dados/combate.js';
import { BICHOS, manso } from './dados/bichos.js';
import { fugir } from './andar.js';
import { fichaDe } from './golpes.js';

// os que só o golpe pesado para, e o guardião
const grande = (b) => !!b.golem || !b.viajante && ((fichaDe(b).firme ?? BICHOS[b.tipo].firme) >= 2 || !!BICHOS[b.tipo].semMedo);

// quem acabou de se soltar não é preso de novo até passar a folga
export function prender(m, b, { dura, grande: menos, folga }) {
  if (m.tempo < (b.redeEm ?? 0)) return m.evento('escapouRede', b.x, b.z, { b: b.id });
  const t = grande(b) ? menos : dura;
  Object.assign(b, { golpe: null, emp: null, atordoado: Math.max(b.atordoado ?? 0, t), redeEm: m.tempo + t + folga, redeAte: m.tempo + t });
  m.evento('enredou', b.x, b.z, { b: b.id, s: t });
}
export const naRede = (m, b) => b.redeAte > m.tempo;

export function assustar(m, j) {
  for (const b of m.bichos.values()) {
    if (b.sumido || b.morreu || manso(b) || grande(b) || naRede(m, b)) continue;
    if (m.tempo < (b.sustoEm ?? 0) || Math.hypot(b.x - j.x, b.z - j.z) > CORNETA.raio) continue;
    Object.assign(b, { sustoEm: m.tempo + CORNETA.folga, correndo: { t: CORNETA.dura, x: j.x, z: j.z }, golpe: null, alvo: null, bravo: 0, invade: 0, encara: 0 });
  }
}
// corre para longe de onde tocou; devolve se ainda está correndo
export function correrDeSusto(m, b) {
  const s = b.correndo;
  if (!s) return false;
  if ((s.t -= PASSO) <= 0) {
    b.correndo = null;
    return false;
  }
  fugir(m, b, Math.atan2(b.z - s.z, b.x - s.x), CORNETA.vel);
  return true;
}
