// Andar: o passo vem pronto de quem joga, e aqui se confere se dava para dar.
import { GENTE } from '../dados/regras.js';
import { ANDAR as ALTURA, camadaDe, trocarDeAndar } from '../andares.js';
import { num } from './comum.js';

export const ANDAR = {
  andar(m, j, c) {
    if (!num(c.x) || !num(c.z) || !num(c.a)) return false;
    j.corre = c.r === 1; // correndo, a folga do passo cresce no ritmo da corrida
    // na escada o passo acaba no outro andar: o caminho se confere neste, e no fim ele troca
    const [de, para] = [camadaDe(j.z), camadaDe(c.z)];
    const muda = de !== para && de !== 'caverna' && para !== 'caverna';
    const vai = { x: c.x, z: muda ? c.z - (para - de) * ALTURA : c.z };
    const d = Math.hypot(vai.x - j.x, vai.z - j.z);
    j.a = c.a;
    if (d < 1e-4) return true;
    const s = m.terreno;
    const preso = s.solido(j.x, j.z, GENTE.raio * 0.9, m.tempo, 'nada');
    const barrado = () => {
      // confere o caminho, para um passo comprido não pular uma cerca
      const n = Math.min(20, Math.ceil(d / 0.3));
      for (let k = 1; k <= n; k++)
        if (s.solido(j.x + ((vai.x - j.x) * k) / n, j.z + ((vai.z - j.z) * k) / n, GENTE.raio * (k === n ? 0.9 : 0.5), m.tempo, 'nada')) return true;
      return false;
    };
    // rolamento e passo do golpe dão um tanto a mais, do tamanho da regra e por pouco tempo
    const extra = m.tempo < j.extraAte ? j.extra : 0;
    const pode = j.folga + extra;
    // a folga miúda é a sobra da conta quebrada de somar os passos do impulso
    if (d > pode + 1e-6 || (c.s !== undefined && c.s !== (j.salto ?? 0)) || (!preso && barrado()) || (muda && !(trocarDeAndar(s, vai, 0) && camadaDe(vai.z) === para))) {
      j.corrige = (j.corrige ?? 0) + 1;
      return false;
    }
    const usado = Math.min(d, extra);
    j.extra = extra - usado;
    j.folga = Math.max(0, j.folga - (d - usado));
    j.x = vai.x;
    j.z = c.z;
    if (muda) m.chunksVivos();
    j.dorme = null;
    j.anda = m.tempo;
    return true;
  },
};
