// A tocha colocada: em pé no chão, ou presa na parede do lado e inclinada para fora dela. A chama é a mesma das fogueiras, pequena.
import { PECAS } from '../../nucleo/dados/itens.js';
import { RUMOS, paredeDoLado } from '../../nucleo/casa.js';

const ALTO = 0.62; // do pé à ponta, em blocos
const ACABANDO = 30; // segundos finais, de chama fraca

export function desenharTocha(pintor, p, tempo, op) {
  const { terreno, camera, t } = pintor.J;
  let [x, y, z, rot] = [p.x + 0.5, 0, p.z + 0.5, 0];
  if (p.g !== undefined && paredeDoLado(terreno, p.x, p.z, p.g)) {
    const [dx, dz] = RUMOS[p.g];
    x += dx * 0.36;
    z += dz * 0.36;
    y = 0.55;
    rot = (dx * camera.R.x + dz * camera.R.z) * 0.32;
  }
  pintor.sprite(`c_${p.tipo}.base`, x, z, { y, rot, sombra: y ? 0 : 1, ...op });
  const { sempre } = PECAS[p.tipo].luz;
  const forca = p.fogo && !sempre && terreno.resta(p, tempo) < ACABANDO ? 0.35 + 0.1 * Math.sin(t * 17) : 0.85;
  // a ponta anda para o lado contrário ao da parede, na direção da direita da tela
  const lado = -Math.sin(rot) * ALTO;
  pintor.chama(x + camera.R.x * lado, y + Math.cos(rot) * ALTO - 0.08, z + camera.R.z * lado, 0.62, 0.72, p.x * 1.7 + p.z * 0.9 + 40, forca, (op.extra ?? 0) + 0.002);
}
