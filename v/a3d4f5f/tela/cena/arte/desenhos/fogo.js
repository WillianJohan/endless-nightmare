// A fogueira acesa, em três línguas que se mexem sozinhas.
import { forma } from '../traco.js';
import { desenho } from '../registro.js';

const FOGO = {
  lenha: (g) => {
    for (let i = 0; i < 7; i++) {
      const a = i / 7 * Math.PI * 2;
      oval(g, Math.cos(a) * 42, -6 + Math.sin(a) * 17, 15, 11, K);
      oval(g, Math.cos(a) * 42, -8 + Math.sin(a) * 17, 12, 8.6, '#8a8488');
    }
    risco(g, [[-46, -4], [34, -24]], 10, '#5a3438'); risco(g, [[46, -4], [-34, -24]], 10, '#7b4b42');
  },
  vermelha: (g) => forma(g, [[-30, -14], [-40, -52], [-18, -82], [-14, -118, 1], [10, -92], [16, -72], [28, -92, 1], [40, -54],
    [30, -14], [0, -6]], '#e5432d'),
  laranja: (g) => forma(g, [[-19, -14], [-24, -46], [-4, -68], [0, -86, 1], [14, -58], [25, -48], [19, -14], [0, -8]], '#ff9a2e'),
  amarela: (g) => forma(g, [[-9, -13], [-11, -34], [2, -52, 1], [12, -32], [9, -13], [0, -10]], '#ffe58a')
};
for (const [p, fn] of Object.entries(FOGO)) if (p !== 'lenha') desenho(`fogo.${p}`, fn, { e: 0.95, contorno: p === 'vermelha' ? 4.5 : 0 });
// o brilho do que acende, desenhado por cima
desenho('luz_olho', (g) => {
  g.fillStyle = '#ffcf3d';
  g.beginPath();
  g.ellipse(0, 0, 13, 10, 0, 0, 7);
  g.fill();
  g.fillStyle = '#150f1d';
  g.beginPath();
  g.ellipse(2, 0, 3.6, 9, 0, 0, 7);
  g.fill();
}, { contorno: 0 });
