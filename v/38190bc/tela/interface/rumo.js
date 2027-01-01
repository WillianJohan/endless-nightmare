// Para que lado fica uma coisa, em palavras, e a pista da caverna mais perto: o lado e mais ou menos a distância, nunca o lugar.
import { naCaverna } from '../../nucleo/cavernas.js';

// z cresce para o sul
const LADOS = ['a leste', 'a sudeste', 'ao sul', 'a sudoeste', 'a oeste', 'a noroeste', 'ao norte', 'a nordeste'];
export const rumoDe = (dx, dz) => LADOS[(Math.round(Math.atan2(dz, dx) / (Math.PI / 4)) + 8) % 8];

const ALCANCES = [120, 240, 480]; // até onde se procura, aos poucos
const DISTANCIAS = [[35, 'bem perto'], [90, 'não muito longe'], [Infinity, 'longe daqui']];
// { lado, longe } ou null, se não há nenhuma por perto ou já se está dentro de uma
export function pistaDeCaverna(terreno, { x, z }) {
  if (naCaverna(z)) return null;
  const dist = (b) => Math.hypot(b.x + 0.5 - x, b.z + 0.5 - z);
  for (const r of ALCANCES) {
    const [b] = terreno.bocasPerto(x, z, r).sort((p, q) => dist(p) - dist(q));
    if (b) return { lado: rumoDe(b.x + 0.5 - x, b.z + 0.5 - z), longe: DISTANCIAS.find(([d]) => dist(b) <= d)[1] };
  }
  return null;
}
