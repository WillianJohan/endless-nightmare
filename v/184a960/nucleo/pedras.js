// Pedra solta a mais, por cima do que o gerador dá: em volta das rochas, em punhados pelo caminho e bastante perto do começo.
// Sai da semente e só ocupa bloco vazio: mundo já salvo ganha as pedras sem perder nada do que tinha.
import { CHUNK } from './dados/regras.js';

const ROCHA = new Set(['pedregulho', 'rocha', 'rochaNeve']);
export const PEDRAS = { punhados: 2, chance: 0.7, por: [3, 5], silex: 0.22, inicio: 16, dist: [5, 24] };

export function maisPedras(g, cx, cz, coisas) {
  const x0 = cx * CHUNK;
  const z0 = cz * CHUNK;
  const sorte = (a, b) => g.sorte(cx * 53 + a, cz * 59 + b, 1700);
  const lugares = g.lugaresPerto?.(x0 + 16, z0 + 16, 34) ?? [];
  const novas = new Map();
  const por = (x, z, tipo) => {
    if (x < x0 || x >= x0 + CHUNK || z < z0 || z >= z0 + CHUNK) return;
    const i = (z - z0) * CHUNK + (x - x0);
    if (coisas.has(i) || novas.has(i) || g.margem(x + 0.5, z + 0.5) < 0.035) return;
    if (lugares.some((l) => Math.hypot(l.x - x, l.z - z) < l.raio)) return;
    novas.set(i, tipo);
  };
  const tipoDe = (r) => (r < PEDRAS.silex ? 'silex' : 'pedra');

  let n = 0;
  for (const [i, tipo] of coisas) {
    if (!ROCHA.has(tipo)) continue;
    n++;
    const a = sorte(n, 1) * Math.PI * 2;
    por(Math.floor(x0 + (i % CHUNK) + 0.5 + Math.cos(a) * 1.7), Math.floor(z0 + Math.floor(i / CHUNK) + 0.5 + Math.sin(a) * 1.7), 'pedra');
  }
  for (let k = 0; k < PEDRAS.punhados; k++) {
    if (sorte(k, 20) > PEDRAS.chance) continue;
    const x = x0 + 2 + sorte(k, 21) * (CHUNK - 4);
    const z = z0 + 2 + sorte(k, 22) * (CHUNK - 4);
    const quantas = PEDRAS.por[0] + Math.floor(sorte(k, 23) * (PEDRAS.por[1] - PEDRAS.por[0] + 1));
    for (let q = 0; q < quantas; q++) {
      const a = sorte(k * 9 + q, 24) * Math.PI * 2;
      const d = 0.6 + sorte(k * 9 + q, 25) * 1.7;
      por(Math.floor(x + Math.cos(a) * d), Math.floor(z + Math.sin(a) * d), q ? tipoDe(sorte(k * 9 + q, 26)) : 'pedra');
    }
  }
  if (Math.abs(cx + 0.5) < 2 && Math.abs(cz + 0.5) < 2) {
    for (let k = 0; k < PEDRAS.inicio; k++) {
      const a = g.sorte(k, 1, 1701) * Math.PI * 2;
      const d = PEDRAS.dist[0] + g.sorte(k, 2, 1701) * (PEDRAS.dist[1] - PEDRAS.dist[0]);
      por(Math.floor(Math.cos(a) * d), Math.floor(Math.sin(a) * d), tipoDe(g.sorte(k, 3, 1701)));
    }
  }
  for (const [i, tipo] of novas) coisas.set(i, tipo);
  return coisas;
}
