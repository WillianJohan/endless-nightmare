// Todos os Pontinhos do mundo como a tela e a sala os veem: os que moram num cestinho e os soltos.
import { soltoPublico } from './soltos.js';
import { cestos, pontinhoPublico } from './vida.js';
import { noCaminho } from './rota.js';

export const pontinhosNoMundo = (m) => [
  ...cestos(m).filter((p) => p.visto === undefined).flatMap((casa) => casa.pontinhos.map((po) => pontinhoPublico(m, casa, po))),
  ...[...m.soltinhos.values()].map(soltoPublico),
];
// está dentro do cestinho? E em que ponto da viagem: { x, z, a, anda }
export const chegou = (o, t) => o.e === undefined || t >= o.e;
export const dentroDoCesto = (o, t) => !!o.desc || (!!o.h && chegou(o, t));
export function lugarDoPontinho(o, t) {
  const anda = o.e !== undefined && t > o.s && t < o.e;
  return { ...noCaminho(o.r, o.e > o.s ? (t - o.s) / (o.e - o.s) : 1), anda };
}
