// vegetação e pedra: desenhos de docs/esbocos/mundo/mundo.js
import { N, R, T, K, forma, dentro, oval, risco } from '../traco.js';
import { C, LN } from '../cores.js';
export function folhinha(g, x, y, l, a, w, c, c2, nerv) {
  g.save();
  g.translate(x, y);
  g.rotate(a);
  g.beginPath();
  g.moveTo(0, 0);
  g.bezierCurveTo(l * 0.15, -w * 1.1, l * 0.7, -w, l, 0);
  g.bezierCurveTo(l * 0.68, w, l * 0.15, w * 1.1, 0, 0);
  g.fillStyle = c;
  g.fill();
  if (c2) {
    g.save();
    g.clip();
    g.beginPath();
    g.moveTo(0, 0);
    g.quadraticCurveTo(l * 0.5, w * 0.3, l, 0);
    g.lineTo(l, -w * 2);
    g.lineTo(0, -w * 2);
    g.fillStyle = c2;
    g.fill();
    g.restore();
  }
  g.beginPath();
  g.moveTo(0, 0);
  g.bezierCurveTo(l * 0.15, -w * 1.1, l * 0.7, -w, l, 0);
  g.bezierCurveTo(l * 0.68, w, l * 0.15, w * 1.1, 0, 0);
  g.strokeStyle = C().linha;
  g.lineWidth = LN;
  g.lineJoin = 'round';
  g.stroke();
  if (nerv) {
    g.beginPath();
    g.moveTo(l * 0.1, 0);
    g.quadraticCurveTo(l * 0.4, w * 0.15, l * 0.72, 0);
    g.lineWidth = 1.6;
    g.stroke();
  }
  g.restore();
}
export const flor = (g, x, y, r, c) => {
  for (let i = 0; i < 4; i++) {
    const a = i / 4 * T + 0.6;
    oval(g, x + Math.cos(a) * r, y + Math.sin(a) * r, r * 0.95 + 1.6, r * 0.95 + 1.6, C().linha);
  }
  for (let i = 0; i < 4; i++) {
    const a = i / 4 * T + 0.6;
    oval(g, x + Math.cos(a) * r, y + Math.sin(a) * r, r * 0.95, r * 0.95, c);
  }
  oval(g, x, y, r * 0.55, r * 0.55, '#f5c451');
};
// folhas largas em roseta torta
// folhas largas em roseta torta
export function larga(g, f, enf) {
  const w = R(0.85, 1.15);
  forma(g, [[-52 * w, 2], [-58 * w, -22], [-20, -52], [24, -50], [60 * w, -20], [50 * w, 2]], f[0]);
  const l = [[-1.57, 60, 0, -26], [-2.15, 58, -10, -22], [-1.0, 58, 10, -22], [-2.75, 54, -16, -16], [-0.4, 56, 16, -16], [-1.85, 48, -8,
    -14], [-1.25, 46, 10, -12], [2.85, 40, -14, -10], [0.25, 42, 14, -9], [-2.3, 34, -5, -6], [-0.75, 34, 7, -5]];
  l.forEach(([a, c, x, y], i) => {
    const k = i < 3 ? 1 : i < 7 ? 2 : i < 9 ? 1 : 3;
    folhinha(g, x, y, c * R(0.88, 1.12), a + R(-0.16, 0.16), 12.5, f[k], f[Math.min(3, k + (i > 2 ? 1 : 0))], i > 2);
  });
  if (enf) for (const [x, y] of [[-30, -42], [8, -62], [36, -34]].slice(0, enf)) flor(g, x, y, 5, N ? '#ff5a78' : '#f2b7c4');
}
// trevos: hastes com três folhas redondas
// trevos: hastes com três folhas redondas
export function trevo(g, f, enf) {
  forma(g, [[-60, 2], [-66, -20], [-36, -44], [6, -52], [46, -40], [66, -14], [56, 3]], f[0]);
  const l = [[-28, -46, 1], [10, -56, 1], [40, -40, 1], [-52, -26, 1], [-8, -36, 2], [58, -20, 1], [24, -28, 2], [-34, -18, 2], [2, -13,
    3], [40, -9, 2], [-16, -2, 2]];
  for (const [x, y, k] of l) {
    const r = R(9.5, 12);
    const a0 = R(-0.5, 0.5);
    for (const p of [0, 1]) for (let i = 0; i < 3; i++) {
      const a = a0 - 1.57 + i / 3 * T;
      oval(g, x + Math.cos(a) * r * 0.85, y + Math.sin(a) * r * 0.72, r + (p ? 0 : LN * 0.9), r * 0.88 + (p ? 0 : LN * 0.9), p ? f[k] : C(
        ).linha);
    }
    for (let i = 0; i < 3; i++) {
      const a = a0 - 1.57 + i / 3 * T;
      risco(g, [[x, y], [x + Math.cos(a) * r, y + Math.sin(a) * r * 0.8]], 1.4, C().linha);
    }
  }
  if (enf) for (const [x, y] of [[-40, -56], [24, -68], [54, -44]].slice(0, enf)) {
    risco(g, [[x, y + 20], [x + 1, y]], 1.8, C().linha);
    folhinha(g, x, y + 6, 17, -1.5, 6, N ? '#ff5a78' : '#c86a9a', N ? '#ff9aa0' : '#eba6c4');
  }
}
export function altoc(g, f) {
  const l = [];
  for (let i = 0; i < 17; i++) {
    const a = -1 + 2 * (i * 7 % 17) / 16;
    l.push([a, 118 * R(0.62, 1) * (1 - Math.abs(a) * 0.28), i < 6 ? 0 : i < 12 ? 1 : 2]);
  }
  for (const [a, h, k] of l) {
    const x = a * 22;
    const tx = x + a * h * 0.62 + (a > 0 ? 1 : -1) * R(0, 14);
    const ty = -h;
    const w = R(5.5, 7.5);
    g.beginPath();
    g.moveTo(x - w, 0);
    g.bezierCurveTo(x - w + a * 6, ty * 0.5, tx - a * 18 - 3, ty * 0.92, tx, ty * R(0.9, 1));
    g.bezierCurveTo(tx - a * 10 + 6, ty * 0.75, x + w + a * 12, ty * 0.45, x + w, 0);
    g.closePath();
    g.fillStyle = f[k + (k === 2 ? 1 : 1)];
    g.fill();
    g.strokeStyle = C().linha;
    g.lineWidth = LN;
    g.stroke();
  }
}
export function samam(g, f) {
  for (const [a, l] of [[-2.7, 70], [-0.45, 72], [-2.2, 78], [-0.95, 76], [-1.57, 74]]) {
    for (let i = 7; i >= 1; i--) {
      const t = i / 7;
      const x = Math.cos(a) * l * t;
      const y = Math.sin(a) * l * t * 0.9 + 20 * t * t;
      const s = 26 * Math.sin(Math.PI * (0.22 + t * 0.66));
      for (const d of [-1, 1]) folhinha(g, x, y, s, a + d * 0.95, s * 0.24, f[t > 0.6 ? 3 : 2], null);
    }
  }
}
// copa em massas de contorno folhudo
// copa em massas de contorno folhudo
export function massa(g, x, y, r, f, k = 1) {
  const n = 13;
  const l = [];
  for (let i = 0; i < n; i++) {
    const a = i / n * T + 0.2;
    const q = r * R(0.94, 1.12);
    l.push([x + Math.cos(a) * q, y + Math.sin(a) * q * 0.84, 1]);
    const b = a + 0.5 * T / n;
    l.push([x + Math.cos(b) * r * 0.97, y + Math.sin(b) * r * 0.8]);
  }
  dentro(g, l, f[k], () => {
    const m = l.map(([px, py, c]) => [x + (px - x) * 0.82 - r * 0.12, y + (py - y) * 0.68 - r * 0.24, c]);
    forma(g, m, f[k + 1]);
  });
  forma(g, l);
  g.strokeStyle = C().linha;
  g.lineWidth = 3.4;
  g.lineJoin = 'round';
  g.stroke();
  for (let i = 0; i < Math.round(r / 7); i++) {
    const a = R(-2.9, 0.4);
    const d = r * R(0.15, 0.7);
    folhinha(g, x + Math.cos(a) * d - r * 0.1, y + Math.sin(a) * d * 0.7 - r * 0.05, r * 0.34, R(0.5, 2.6), r * 0.1, f[Math.min(3, k + 2)],
      null);
  }
}
export function tronco(g, h, w) {
  const t = C().tr;
  const l = [[-w * 2.3, 5, 1], [-w * 1.3, -7], [-w * 0.8, -h * 0.4], [-w * 0.7, -h, 1], [w * 0.7, -h, 1], [w * 0.95, -h * 0.4], [w * 1.4,
    -9], [w * 2.6, 3, 1], [w * 1.1, 1], [w * 0.4, 12, 1], [-w * 0.4, 3], [-w * 1.1, 9, 1], [-w * 1.1, 2]];
  dentro(g, l, t[1], () => {
    forma(g, [[w * 0.15, 20], [w * 0.2, -h * 0.5], [w * 0.1, -h - 5], [w * 4, -h], [w * 4, 20]], t[0]);
  });
  for (const [x, y, c] of [[-0.45, -0.3, 0.24], [-0.1, -0.62, 0.2], [0.45, -0.25, 0.2]]) risco(g, [[x * w, y * h], [x * w + 3, y * h -
    c * h * 0.5], [x * w - 1, y * h - c * h]], 2.2, C().linha);
  oval(g, -w * 0.15, -h * 0.4, 5, 7, C().linha);
}
export function frondosa(g, f, v = 0) {
  tronco(g, 110, 19);
  const m = v ? [[-58, -112, 46], [54, -116, 50], [-6, -104, 44], [-34, -170, 50], [44, -176, 46], [6, -222, 40]] : [[-66, -124, 50], [62,
    -108, 44], [0, -106, 46], [-24, -178, 56], [50, -162, 48], [16, -214, 34]];
  m.sort((a, b) => a[1] - b[1]);
  m.forEach(([x, y, r], i) => massa(g, x, y, r, f, i < 2 ? 1 : i < 4 ? 1 : 0));
}
export function abeto(g, f) {
  tronco(g, 60, 17);
  const n = 5;
  for (let i = 0; i < n; i++) {
    const y = -34 - i * 45;
    const w = 94 - i * 17;
    const h = 82 - i * 4;
    const l = [[R(-4, 4), y - h, 1]];
    const d = 5;
    for (let j = 0; j <= d; j++) {
      const x = w - 2 * w * j / d;
      l.push([x + R(-4, 4), y + 9 * Math.cos((j / d - 0.5) * 3) + R(2, 10), 1]);
      if (j < d) l.push([x - w / d, y - 5]);
    }
    dentro(g, l, f[1], () => forma(g, [[0, y - h, 1], [-w * 0.1, y - h * 0.4], [-w * 0.22, y + 20, 1], [-w * 1.3, y + 20, 1], [-w * 0.8,
      y - h]], f[2]));
    forma(g, l);
    g.strokeStyle = C().linha;
    g.lineWidth = 3.4;
    g.stroke();
    for (let j = 0; j < 5; j++) {
      const t = R(-0.75, 0.7);
      const q = R(0.45, 0.9);
      const x = t * w * q;
      const yy = y - h + h * q;
      risco(g, [[x, yy - 11], [x + t * 6, yy + 3]], 2.2, j % 2 ? f[3] : C().linha);
    }
  }
}
export function seca(g) {
  const t = C().tr;
  const l = [[-30, 5, 1], [-14, -20], [-13, -80], [-44, -112], [-80, -124], [-98, -160, 1], [-66, -142], [-54, -170, 1], [-42, -134], [-10,
    -118], [-14, -170], [-34, -206, 1], [-4, -184], [8, -226, 1], [12, -172], [16, -128], [46, -146], [54, -190, 1], [64, -152], [96, -158,
    1], [62, -126], [20, -92], [17, -24], [36, 4, 1], [6, 0], [-4, 9, 1]];
  dentro(g, l, t[1], () => forma(g, [[2, 10], [4, -90], [14, -140], [100, -180], [90, 20]], t[0]));
  risco(g, [[-5, -20], [-3, -46], [-7, -72]], 2.4, C().linha);
  if (N) {
    oval(g, -1, -92, 13, 10, '#ffcf3d');
    oval(g, 1, -92, 3.6, 9, K);
  }
}
export function rocha(g, v = 0) {
  const p = C().pedra;
  const l = v ? [[-58, 2, 1], [-62, -26], [-34, -52, 1], [-2, -44], [16, -66, 1], [50, -46], [60, -6, 1], [40, 8], [-20, 9]] : [[-44, 2,
    1], [-46, -24], [-20, -46, 1], [18, -48], [42, -26, 1], [46, 0, 1], [20, 8], [-22, 8]];
  dentro(g, l, p[0], () => {
    forma(g, l.map(([x, y, c]) => [x * 0.84 - 7, y * 0.62 - 20, c]), p[1]);
    forma(g, [[-70, -80], [-20, -80], [-12, -38, 1], [-36, -26, 1], [-70, -16]], p[2]);
  });
  risco(g, [[8, -30], [2, -18], [13, -8], [10, 2]], 2.4);
  risco(g, [[-30, -16], [-22, -8]], 2);
  if (v) for (const [x, y] of [[-34, -50], [-22, -48], [-28, -42]]) oval(g, x, y, 9, 6, C().folha[0][2]);
}
// cogumelo almofada de alfinete
// cogumelo almofada de alfinete
export function alfin(g) {
  const c = N ? '#46c9bb' : '#c8433e';
  for (const [x, e] of [[-24, 0.72], [14, 1]]) {
    forma(g, [[x - 8 * e, 1, 1], [x - 6 * e, -24 * e], [x + 7 * e, -24 * e], [x + 9 * e, 1, 1]], C().pele[0]);
    dentro(g, [[x - 30 * e, -22 * e], [x - 24 * e, -48 * e], [x, -56 * e], [x + 26 * e, -46 * e], [x + 30 * e, -22 * e], [x, -15 * e]], c,
      () => forma(g, [[x + 6 * e, -70 * e], [x + 12 * e, -40 * e], [x + 4 * e, 0], [x + 50 * e, 0], [x + 50 * e, -70 * e]], N ? '#2d8f96' :
      '#912c3a'));
    for (const a of [-14, 2, 17]) risco(g, [[x, -55 * e], [x + a * 0.7 * e, -36 * e], [x + a * e, -18 * e]], 1.6);
    for (const [a, b] of [[-15, -46], [10, -54], [20, -36]]) {
      risco(g, [[x + a * e, b * e], [x + a * 1.3 * e, (b - 13) * e]], 1.6, '#e8e4ee');
      oval(g, x + a * 1.35 * e, (b - 15) * e, 3.6, 3.6, '#f5d26a');
    }
  }
}
