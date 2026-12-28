// Vira um molde de letras em peças no mundo, com 4 giros e 2 espelhos. Tudo sai só dos números dados: a ordem não importa.
import { LEGENDA } from '../dados/lugares/legenda.js';

// `giro` de 0 a 3 (quartos de volta), `espelho` troca esquerda e direita. (x, z) é o centro.
export function carimbar(molde, x, z, giro = 0, espelho = false, saida = []) {
  const h = molde.length;
  const w = Math.max(...molde.map((l) => l.length));
  const cx = Math.floor(x);
  const cz = Math.floor(z);
  for (let j = 0; j < h; j++) {
    for (let i = 0; i < w; i++) {
      const letra = molde[j][i];
      if (!letra || letra === '.' || letra === ' ') continue;
      const [k, tipo] = LEGENDA[letra];
      const [dx, dz] = girar((espelho ? w - 1 - i : i) - (w >> 1), j - (h >> 1), giro);
      saida.push({ k, tipo, x: cx + dx, z: cz + dz });
    }
  }
  return saida;
}
export function girar(dx, dz, giro) {
  if (giro === 1) return [-dz, dx];
  if (giro === 2) return [-dx, -dz];
  if (giro === 3) return [dz, -dx];
  return [dx, dz];
}
// para onde a porta (a linha de baixo) passa a olhar depois do giro
export const porta = (giro) => girar(0, 1, giro);
export const raioDe = (molde) => Math.hypot(Math.max(...molde.map((l) => l.length)), molde.length) / 2;
