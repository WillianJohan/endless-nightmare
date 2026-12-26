// A borda da luz segura, na mesma conta que o núcleo usa em terreno.luzForte: a união dos discos das luzes fortes acesas, sem
// ondular. Sem DOM nem Three.js, para o teste conferir a conta e o chão desenhar a costura no mesmo lugar.
import { PECAS } from '../../nucleo/dados/itens.js';

export const MAX_FORTES = 24;

// as luzes fortes acesas, da mais perto para a mais longe de (x, z): { x, z, r }
export function luzesFortes(terreno, tempo, x, z) {
  const l = [];
  for (const p of terreno.luzes.values()) {
    if (!terreno.acesa(p, tempo)) continue;
    const c = { x: p.x + 0.5, z: p.z + 0.5, r: PECAS[p.tipo].luz.raio };
    c.d = Math.hypot(c.x - x, c.z - z) - c.r;
    l.push(c);
  }
  return l.sort((a, b) => a.d - b.d);
}

// menor ou igual a zero é dentro da luz; positivo é quantos blocos falta para chegar nela
export function distSegura(x, z, fortes) {
  let d = 999;
  for (const l of fortes) d = Math.min(d, Math.hypot(x - l.x, z - l.z) - l.r);
  return d;
}
