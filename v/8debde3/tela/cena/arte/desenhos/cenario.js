// casa, barraca, altar e objetos: desenhos de docs/esbocos/mundo/mundo.js
import { N, R, T, K, forma, dentro, oval, risco } from '../traco.js';
import { C, LN } from '../cores.js';
import { folhinha, rocha, tronco } from './plantas.js';
export const pt = (g, x, y, a, c = '#f7e7c4', s = 7) => risco(g, [[x - Math.cos(a) * s, y - Math.sin(a) * s], [x + Math.cos(a) * s, y +
  Math.sin(
  a) * s]], 2.5, c);
export const bot = (g, x, y, r, c, c2) => {
  oval(g, x, y, r + 3, r + 3, K);
  oval(g, x, y, r, r, c);
  oval(g, x, y, r * 0.66, r * 0.66, c2);
  risco(g, [[x - r * 0.3, y - r * 0.3], [x + r * 0.3, y + r * 0.3]], 2.6, '#f7e7c4');
  risco(g, [[x + r * 0.3, y - r * 0.3], [x - r * 0.3, y + r * 0.3]], 2.6, '#f7e7c4');
};
export function tab(g, x0, x1, y0, y1, n, c) {
  for (let i = 0; i < n; i++) {
    const w = (x1 - x0) / n;
    const x = x0 + i * w;
    const l = [[x, y1 + R(-2, 3), 1], [x + R(-1, 2), y0 + R(-3, 3), 1], [x + w, y0 + R(-3, 3), 1], [x + w - 1, y1 + R(-2, 3), 1]];
    forma(g, l, c[i % c.length]);
    g.strokeStyle = K;
    g.lineWidth = 2.4;
    g.stroke();
    if (i % 2) risco(g, [[x + w * 0.5, y0 + 12], [x + w * 0.4, (y0 + y1) / 2], [x + w * 0.55, y1 - 14]], 1.6);
  }
}
// casa: gorro de pano com olhos de botão, vista de cima
// casa: gorro de pano com olhos de botão, vista de cima
export function gorro(g) {
  const p = C().pano;
  const t = C().tr;
  tab(g, 58, 100, -74, -2, 3, [t[0]]);
  tab(g, -96, 60, -72, 6, 7, [t[2], t[1], t[2]]);
  g.fillStyle = K;
  g.beginPath();
  g.moveTo(-44, 8);
  g.lineTo(-46, -34);
  g.quadraticCurveTo(-18, -76, 14, -34);
  g.lineTo(13, 8);
  g.fill();
  g.fillStyle = '#ffb648';
  g.beginPath();
  g.moveTo(-37, 6);
  g.lineTo(-38, -30);
  g.quadraticCurveTo(-16, -62, 7, -30);
  g.lineTo(6, 6);
  g.fill();
  forma(g, [[-38, -36, 1], [-18, -56], [-12, -40], [-24, 6, 1], [-38, 7, 1]], p[1]);
  const o1 = [[-104, -152], [-128, -204, 1], [-74, -198], [-52, -178]];
  forma(g, o1, p[0]);
  g.strokeStyle = K;
  g.lineWidth = 4;
  g.stroke();
  forma(g, [[62, -182], [92, -214], [134, -196, 1], [116, -178], [112, -150]], p[1]);
  g.stroke();
  const l = [[-142, -58, 1], [-134, -112], [-108, -160], [-58, -196], [6, -206], [70, -192], [112, -152], [136, -104], [144, -62, 1], [104,
    -74], [70, -60], [30, -74], [-10, -60], [-54, -75], [-96, -60]];
  dentro(g, l, p[0], () => {
    forma(g, [[40, -220], [66, -150], [52, -40], [170, -40], [170, -220]], p[1]);
    forma(g, [[-134, -44], [-122, -92], [-60, -104], [20, -96], [70, -104], [150, -90], [160, -40]], p[1]);
    forma(g, [[10, -214, 1], [58, -206, 1], [52, -150, 1], [8, -156, 1]], p[3]);
  });
  forma(g, l);
  g.lineWidth = 4;
  g.stroke();
  for (const [x, y, a] of [[10, -196, 0], [9, -172, 0], [54, -190, 0], [53, -166, 0], [22, -154, 1.57], [40, -152, 1.57]]) pt(g, x, y, a);
  for (let i = 0; i < 9; i++) pt(g, -118 + i * 29, -84 + (i % 2 ? 3 : -3), 1.4 + i * 0.03, '#f7e7c4', 6);
  bot(g, -52, -132, 23, N ? '#ffcf3d' : '#2f2438', N ? '#ffe99a' : '#574663');
  bot(g, 30, -128, 21, '#d9a441', '#efc873');
  risco(g, [[-28, -186], [-34, -168], [-26, -150]], 2.2);
  risco(g, [[92, -128], [100, -108]], 2.2);
}
export function retalho(g) {
  const p = C().pano;
  for (const s of [-1, 1]) {
    risco(g, [[s * 6, -132], [s * -20, -176]], 8, K);
    risco(g, [[s * 6, -132], [s * -20, -174]], 5, C().tr[2]);
  }
  const a = [[-106, 2, 1], [-66, -60], [0, -150, 1], [16, -70], [30, 14, 1], [-40, 14]];
  dentro(g, a, p[2], () => {
    forma(g, [[-120, -30, 1], [-30, -40, 1], [-26, 20, 1], [-120, 20, 1]], p[0]);
    forma(g, [[-60, -110, 1], [4, -100, 1], [6, -60, 1], [-62, -56, 1]], p[3]);
  });
  forma(g, a);
  g.strokeStyle = K;
  g.lineWidth = 4;
  g.stroke();
  const b = [[0, -150, 1], [60, -70], [110, -4, 1], [30, 14, 1], [16, -70]];
  dentro(g, b, C().pele[1], () => forma(g, [[40, -50, 1], [120, -40, 1], [120, 20, 1], [46, 20, 1]], p[1]));
  forma(g, b);
  g.stroke();
  forma(g, [[-8, -88, 1], [-34, -36], [-40, 14, 1], [18, 14, 1], [6, -40]], '#1d1020');
  g.stroke();
  forma(g, [[-8, -88, 1], [10, -50], [30, 8, 1], [18, 14, 1], [4, -34]], C().pele[0]);
  g.stroke();
  for (const [x, y, r] of [[-64, -38, 1.5], [-50, -40, 1.5], [-78, -34, 1.5], [-50, -57, 1.5], [-28, -108, 1.4], [62, -47, 1.5], [82, -44,
    1.5]]) pt(g, x, y, r, '#f7e7c4', 6);
}
// altar: agulha gigante fincada, com linha vermelha
// altar: agulha gigante fincada, com linha vermelha
export function agulha(g) {
  rocha(g, 1);
  g.save();
  g.translate(0, -30);
  g.rotate(0.13);
  const l = [[-8, 0, 1], [-11, -120], [-15, -196], [0, -224], [15, -196], [11, -120], [8, 0, 1]];
  dentro(g, l, '#b9bfd2', () => {
    g.fillStyle = '#7e84a4';
    g.fillRect(1, -260, 40, 300);
    g.fillStyle = '#e8ecf4';
    g.fillRect(-8, -200, 5, 190);
  });
  forma(g, l);
  g.strokeStyle = K;
  g.lineWidth = 4.5;
  g.stroke();
  oval(g, 0, -190, 7, 18, K);
  g.restore();
  const v = N ? '#ff4562' : '#d23a42';
  for (const y of [-62, -74, -86, -98]) {
    risco(g, [[-8, y + 5], [6, y + 7], [21, y - 3]], 6, K);
    risco(g, [[-8, y + 5], [6, y + 7], [21, y - 3]], 4, v);
  }
  risco(g, [[26, -216], [70, -190], [84, -120], [56, -60], [96, -8]], 6, K);
  risco(g, [[26, -216], [70, -190], [84, -120], [56, -60], [96, -8]], 3.8, v);
}
export function vela(g) {
  for (const [x, h] of [[-13, 26], [2, 40], [16, 20]]) {
    forma(g, [[x - 7, 2, 1], [x - 6, -h, 1], [x + 6, -h, 1], [x + 7, 2, 1]], C().pele[0]);
    g.strokeStyle = K;
    g.lineWidth = 2.6;
    g.stroke();
    forma(g, [[x - 5, -h - 5], [x, -h - 21, 1], [x + 5, -h - 5], [x, -h]], '#ff9a2e');
    oval(g, x, -h - 6, 2.4, 4, '#ffe99a');
  }
}
export function carretel(g, c = 0) {
  const t = C().tr;
  const v = C().pano[c];
  const v2 = C().pano[c ? 3 : 1];
  oval(g, 0, -4, 36, 16, K);
  oval(g, 0, -7, 33, 13.5, t[1]);
  dentro(g, [[-25, -8, 1], [-25, -52, 1], [25, -52, 1], [25, -8, 1], [0, -1]], v, () => {
    g.fillStyle = v2;
    g.fillRect(6, -70, 40, 80);
  });
  for (let i = 0; i < 4; i++) risco(g, [[-25, -46 + i * 11], [0, -39 + i * 11], [25, -46 + i * 11]], 2.2);
  oval(g, 0, -55, 36, 16, K);
  oval(g, 0, -57, 33, 13.5, t[2]);
  oval(g, 0, -57, 9, 4.5, K);
}
export function cercado(g, n = 4) {
  const t = C().tr;
  for (const y of [-38, -16]) {
    risco(g, [[-n * 14, y + 3], [0, y - 2], [n * 14, y + 1]], 8, K);
    risco(g, [[-n * 14, y + 3], [0, y - 2], [n * 14, y + 1]], 5, t[1]);
  }
  for (let i = 0; i < n; i++) {
    const x = -n * 14 + 14 + i * 28;
    const h = R(48, 64);
    const a = R(-4, 4);
    const l = [[x - 7, 3, 1], [x - 8 + a, -h, 1], [x + a, -h - 11, 1], [x + 8 + a, -h + 2, 1], [x + 8, 3, 1]];
    forma(g, l, t[i % 2 ? 2 : 1]);
    g.strokeStyle = K;
    g.lineWidth = 3;
    g.stroke();
    risco(g, [[x - 8, -39], [x + 8, -31]], 3, N ? '#ff4562' : '#d23a42');
    risco(g, [[x + 8, -39], [x - 8, -31]], 3, N ? '#ff4562' : '#d23a42');
  }
}
export function horta(g) {
  dentro(g, [[-70, 4], [-76, -34], [-40, -46], [40, -48], [76, -32], [72, 2], [20, 14], [-30, 13]], C().tr[0], () => {
    for (const y of [-34, -16, 1]) forma(g, [[-62, y + 5], [-40, y - 6], [40, y - 7], [64, y + 3], [20, y + 7]], C().tr[1]);
  });
  for (const [x, y, k] of [[-44, -30, 0], [2, -32, 1], [44, -30, 0], [-30, -2, 1], [22, -2, 0]]) {
    if (k) {
      for (const [dx, r] of [[-11, 11], [11, 11], [0, 14]]) {
        oval(g, x + dx, y - 8, r + 2.6, 14.5, K);
        oval(g, x + dx, y - 8, r, 12, dx ? '#b5561f' : '#e58a2f');
      }
      folhinha(g, x, y - 19, 17, -0.7, 5, C().folha[0][2]);
    } else for (const a of [-2.4, -0.7, -1.57]) folhinha(g, x, y, 25, a, 7, C().folha[0][2], C().folha[0][3]);
  }
}
export function postel(g) {
  const t = C().tr;
  const l = [[-8, 3, 1], [-7, -90], [-11, -168, 1], [5, -172, 1], [7, -90], [10, 3, 1]];
  dentro(g, l, t[1], () => {
    g.fillStyle = t[0];
    g.fillRect(1, -200, 20, 220);
  });
  risco(g, [[-20, -146], [20, -158], [48, -146]], 9, K);
  risco(g, [[-20, -146], [20, -158], [48, -146]], 6, t[2]);
  for (const y of [-160, -152, -144]) risco(g, [[-12, y], [8, y - 3]], 3, N ? '#ff4562' : '#d23a42');
  risco(g, [[45, -146], [45, -130]], 2.6);
  forma(g, [[31, -128, 1], [59, -128, 1], [62, -94, 1], [28, -94, 1]], '#ffb93f');
  g.strokeStyle = K;
  g.lineWidth = 4;
  g.stroke();
  oval(g, 45, -108, 5, 10, '#fff2b8');
  forma(g, [[25, -126, 1], [45, -144, 1], [65, -126, 1]], C().pano[1]);
  g.stroke();
}
export function bauz(g, [pano, fita] = C().pano) {
  const t = C().tr;
  forma(g, [[-34, 4, 1], [-36, -26, 1], [36, -26, 1], [34, 4, 1]], t[1]);
  g.strokeStyle = K;
  g.lineWidth = 3.4;
  g.stroke();
  forma(g, [[-38, -24, 1], [-34, -46], [0, -53], [34, -46], [38, -24, 1]], pano);
  g.stroke();
  risco(g, [[-20, -49], [-22, -24]], 5, fita);
  risco(g, [[20, -49], [22, -24]], 5, fita);
  bot(g, 0, -22, 9, '#e8b64c', '#f6d78a');
}
export function tocoz(g) {
  const t = C().tr;
  tronco(g, 26, 22);
  oval(g, 0, -28, 21, 11, K);
  oval(g, 0, -29, 18, 8.6, C().pele[0]);
  oval(g, 0, -29, 9, 4, C().pele[1]);
  risco(g, [[8, -34], [34, -78]], 8, K);
  risco(g, [[8, -34], [34, -77]], 5, t[2]);
  forma(g, [[-6, -44, 1], [6, -24, 1], [22, -40, 1], [12, -54, 1]], '#c5ccd8');
  g.strokeStyle = K;
  g.lineWidth = 3;
  g.stroke();
}
export function placaz(g) {
  const t = C().tr;
  risco(g, [[0, 2], [-1, -44]], 9, K);
  risco(g, [[0, 1], [-1, -44]], 6, t[1]);
  forma(g, [[-34, -78, 1], [30, -84, 1], [36, -44, 1], [-30, -40, 1]], t[2]);
  g.strokeStyle = K;
  g.lineWidth = 3.6;
  g.stroke();
  bot(g, 1, -62, 11, C().pano[0], C().pano[1]);
}
// ---- chão
