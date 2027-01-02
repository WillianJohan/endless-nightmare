// O fio no chão: um nó no meio e um braço para cada vizinho com fio. Ligado, brilha no escuro.
import { EMITE } from './pintor.js';
import { andarDe } from './andares.js';

const BRACOS = [['leste', 1, 0], ['sul', 0, 1], ['oeste', -1, 0], ['norte', 0, -1]];
const SOB_MOVEL = -5e4; // acima do chão construído, abaixo do resto do que é chato

export function desenharFio(pintor, p, op = {}) {
  const [x, z] = [p.x + 0.5, p.z + 0.5];
  const estado = p.on ? '.on' : '';
  // num andar de cima a ordem é outra: `extra` muito baixo é o próprio piso
  const jeito = { chato: true, extra: andarDe(p.z) ? 0 : SOB_MOVEL, flags: p.on ? EMITE : 0, ...op };
  for (const [nome, dx, dz] of BRACOS)
    if (pintor.J.terreno.fios.has(`${p.x + dx},${p.z + dz}`)) pintor.sprite(`c_fio.${nome}${estado}`, x, z, jeito);
  pintor.sprite(`c_fio.no${estado}`, x, z, jeito);
}
