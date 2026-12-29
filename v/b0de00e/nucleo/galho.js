// Onde a ave pousa: a árvore mais perto da casa dela.
import { COISAS } from './dados/biomas.js';

export const GALHO = 0.55; // a altura do pouso, de 0 a 1
const PROCURA = 6; // a quantos blocos de casa vale a árvore
// o ponto encostado no tronco, ou nada
export function acharGalho(m, b) {
  let melhor = null;
  let d = PROCURA;
  const cx = Math.floor(b.cx);
  const cz = Math.floor(b.cz);
  for (let j = -PROCURA; j <= PROCURA; j++)
    for (let i = -PROCURA; i <= PROCURA; i++) {
      const c = m.terreno.coisaEm(cx + i, cz + j);
      const q = Math.hypot(i, j);
      if (!c || c.tirado || q >= d || !COISAS[c.tipo]?.corta) continue;
      d = q;
      melhor = { x: cx + i + 0.95, z: cz + j + 0.75 };
    }
  return melhor;
}
