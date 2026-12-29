// As fogueiras: roda de pedras azuladas, cama de brasa e toras em cruz. Cada uma sai inteira (`c_<id>.base`), com a brasa acesa
// à parte (`fogo.brasa.<id>`) e com as pedras da frente à parte (`fogo.frente.<id>`), que passam por cima da chama.
import { T, forma, oval, risco, bl, dentroDe } from '../traco.js';
import { c } from '../cores.js';
import { desenho } from '../registro.js';

// sorte fixa por pedra: as três partes precisam desenhar a mesma pedra
const acaso = (i, k) => {
  const v = Math.sin(i * 127.1 + k * 311.7) * 43758.5453;
  return v - Math.floor(v);
};
const PEDRAS = ['#5f7088', '#4f5f78', '#6c7d92', '#566a7c'];

export const FOGUEIRAS = {
  fogueira: { n: 9, rx: 31, ry: 13, y: -9, p: 9.5, tora: 8, contorno: 4 },
  fogueiraPedra: { n: 11, rx: 39, ry: 17, y: -11, p: 12, tora: 10, contorno: 4.5 },
  fogueiraGigante: { n: 16, rx: 76, ry: 35, y: -26, p: 17, tora: 16, contorno: 5 },
};

function pedra(g, i, x, y, r) {
  const l = Array.from({ length: 7 }, (_, k) => {
    const a = (k / 7) * T + acaso(i, 9) * 0.8;
    const q = r * (0.9 + 0.26 * acaso(i, k));
    return [x + Math.cos(a) * q * 1.14, y + Math.sin(a) * q * 0.86];
  });
  const cor = PEDRAS[Math.floor(acaso(i, 20) * PEDRAS.length)];
  dentroDe(g, l, c('#35405a'), () => {
    oval(g, x - r * 0.1, y - r * 0.3, r * 1.16, r * 0.84, c(cor), -0.15);
    oval(g, x - r * 0.26, y - r * 0.55, r * 0.62, r * 0.3, c('#94a5b4'), -0.25);
  }, Math.max(2.4, r * 0.22));
}
function roda(f, frente) {
  const l = [];
  for (let i = 0; i < f.n; i++) {
    const a = (i / f.n) * T + 0.2 + (acaso(i, 31) - 0.5) * 0.16;
    if (frente === null || Math.sin(a) > 0.05 === frente) l.push([i, Math.cos(a) * f.rx, f.y + Math.sin(a) * f.ry, f.p * (0.86 + 0.32 * acaso(i, 40))]);
  }
  return l.sort((a, b) => a[2] - b[2]);
}
function tora(g, [ax, ay], [bx, by], w, cor) {
  const d = Math.hypot(bx - ax, by - ay);
  const [ux, uy] = [(bx - ax) / d, (by - ay) / d];
  const [nx, ny] = [-uy * w * 0.5, ux * w * 0.5];
  const l = [[ax + nx, ay + ny, 1], [bx + nx * 0.8, by + ny * 0.8, 1], [bx - nx * 0.8, by - ny * 0.8, 1], [ax - nx, ay - ny, 1]];
  dentroDe(g, l, c(cor), () => {
    // a ponta que fica no fogo é carvão
    g.fillStyle = c('#2a1c2a');
    g.beginPath();
    g.ellipse(bx, by, d * 0.46, w, Math.atan2(uy, ux), 0, T);
    g.fill();
    for (const k of [-0.18, 0.2]) risco(g, [[ax + nx * k * 2, ay + ny * k * 2], [ax + ux * d * 0.5 + nx * k * 2, ay + uy * d * 0.5 + ny * k * 2]], w * 0.12);
  }, Math.max(2.4, w * 0.26));
  const corte = Array.from({ length: 8 }, (_, k) => {
    const [p, q] = [Math.cos((k / 8) * T) * w * 0.3, Math.sin((k / 8) * T) * w * 0.52];
    return [ax + ux * p - uy * q, ay + uy * p + ux * q];
  });
  bl(g, corte, c('#d0a06c'), Math.max(2, w * 0.2));
  oval(g, ax, ay, w * 0.13, w * 0.2, c('#8a5a43'), Math.atan2(uy, ux));
}
function toras(g, f) {
  const { rx, y, tora: w } = f;
  tora(g, [-rx * 0.86, y - w * 0.7], [rx * 0.42, y - w * 0.9], w, '#6f4638');
  tora(g, [rx * 0.88, y - w * 0.9], [-rx * 0.4, y - w * 0.9], w, '#83523c');
  tora(g, [-rx * 0.1, y + f.ry * 0.72], [rx * 0.06, y - w * 1.5], w * 0.95, '#74493a');
}
const pedras = (g, f, frente) => roda(f, frente).forEach((p) => pedra(g, ...p));
export const fogueira = (g, tipo) => {
  const f = FOGUEIRAS[tipo];
  oval(g, 0, f.y, f.rx, f.ry, c('#2b1d2c'));
  oval(g, 0, f.y + 1, f.rx * 0.72, f.ry * 0.68, c('#40303c'));
  pedras(g, f, false);
  toras(g, f);
  pedras(g, f, true);
};

for (const [tipo, f] of Object.entries(FOGUEIRAS)) {
  desenho(`fogo.frente.${tipo}`, (g) => pedras(g, f, true), { contorno: 0 });
  desenho(
    `fogo.brasa.${tipo}`,
    (g) => {
      const { rx, ry, y, p, tora: w } = f;
      // brasas entre as toras
      for (let i = 0; i < 22; i++) {
        const a = acaso(i, 60) * T;
        const q = Math.sqrt(acaso(i, 61)) * 0.74;
        const r = p * (0.16 + 0.2 * acaso(i, 62));
        oval(g, Math.cos(a) * rx * q, y + 1 + Math.sin(a) * ry * q, r * 1.3, r, ['#c3200f', '#f0480f', '#ff8a1e'][i % 3]);
      }
      // rachaduras acesas no carvão
      for (const [ax, bx, sobe] of [[-0.22, 0.4, 1.05], [0.24, -0.38, 1.1], [0, 0.05, 1.2]]) risco(
        g, [[ax * rx, y - w * 0.3], [((ax + bx) / 2) * rx, y - w * 0.62], [bx * rx, y - w * sobe]], w * 0.24, '#ff7a1c'
      );
      // o lado de dentro das pedras do fundo pega fogo de reflexo
      for (const [, x, py, r] of roda(f, false)) risco(g, [[x * 0.92 - r * 0.7, py + r * 0.55], [x * 0.9, py + r * 0.8], [x * 0.92 + r * 0.7, py + r * 0.55]], r * 0.3, '#ff6a24');
    },
    { contorno: 0 }
  );
}

// a chama parada dos ícones, com as mesmas cores da que se mexe
export const chamaParada = (g, x, y, k) => {
  const p = (l) => l.map(([a, b, q]) => [x + a * k, y + b * k, q ?? 0]);
  bl(g, p([[-16, 2], [-21, -14], [-14, -36, 1], [-8, -24], [0, -56, 1], [9, -32], [17, -42, 1], [20, -14], [15, 2]]), '#ee2412', 2.6);
  forma(g, p([[-12, 1], [-15, -12], [-12, -24, 1], [-6, -17], [1, -42, 1], [8, -20], [15, -28, 1], [15, -10], [11, 1]]), '#ff6a10');
  forma(g, p([[-8, 0], [-8, -10], [0, -30, 1], [8, -10], [8, 0]]), '#ffc222');
  forma(g, p([[-4, 0], [-4, -7], [0, -17, 1], [4, -7], [4, 0]]), '#fff59a');
};
