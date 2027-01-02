// Partes que os mutantes repetem: dentes, olhos acesos, espinhos.
import { K, oval, risco, forma } from '../traco.js';
import { bl, pol, ov, cordao, xis } from '../traco.js';

export const AV = {
  pele: '#6a4aa0',
  sombra: '#3f2a6c',
  espinho: '#d6304c',
  dente: '#fff3d6',
  goela: '#1a0714',
  olho: '#ffcf3d',
  linha: '#ff4562'
};

export const olhos = (g, x, y, r = 11, abre = 26, brabo = true) => {
  for (const [dx, k] of [[0, 1], [abre, 0.82]]) {
    ov(g, x + dx, y, r * k, r * k, AV.olho, 3);
    oval(g, x + dx + 2, y + 1, r * 0.26 * k, r * 0.7 * k, K);
  }
  if (brabo) {
    risco(g, [[x - r * 1.3, y - r * 1.5], [x + r, y - r * 0.8]], 5);
    risco(g, [[x + abre - r * 0.8, y - r * 0.9], [x + abre + r, y - r * 1.7]], 5);
  }
};
export const boca = (g, x, y, larg, alto) => {
  forma(
    g,
    [
      [x - larg / 2, y - alto * 0.5, 1], [x, y - alto * 0.2], [x + larg / 2, y - alto * 0.7, 1], [x + larg * 0.38, y + alto * 0.3],
      [x, y + alto * 0.6], [x - larg * 0.36, y + alto * 0.2]
    ],
    AV.goela
  );
  const n = Math.max(3, Math.round(larg / 17));
  for (let i = 0; i < n; i++) {
    const px = x - larg * 0.38 + (i * larg * 0.76) / (n - 1);
    pol(g, [[px - 6, y - alto * 0.36], [px + 1, y + alto * 0.08], [px + 7, y - alto * 0.42]], AV.dente, 2);
    if (i && i < n - 1) pol(g, [[px - 5, y + alto * 0.44], [px + 1, y + alto * 0.06], [px + 7, y + alto * 0.4]], AV.dente, 2);
  }
};
export const espinhos = (g, l, h = 26) => {
  for (const [x, y, a = 0] of l) pol(g, [[x - 9, y + 9], [x + Math.sin(a) * h, y - Math.cos(a) * h], [x + 11, y + 7]], AV.espinho, 3);
};
export const rasgo = (g, x, y, k = 1) => {
  ov(g, x, y, 9 * k, 7 * k, AV.goela, 2.4);
  for (const [dx, dy] of [[-9, -6], [6, -9], [9, 5]]) ov(g, x + dx * k, y + dy * k, 4.4 * k, 4 * k, '#e9e4f4', 1.6);
};
export { bl, pol, ov, cordao, xis, risco, oval, forma, K };

// ---- o traço dos bichos do avesso: breu com brasa. BRASA é o vermelho que o sombreador acende sozinho no escuro (lotes.js): só ele e o amarelo dos dentes aparecem
// de longe à noite, então é com eles que se desenha a cara do bicho.
export const BRASA = '#ff1f38';
// o miolo do neon: mais claro no meio do que acende, como tubo de luz. O sombreador acende os dois
export const QUENTE = '#ff7468';
export const BREU = { pano: '#3d2b4e', sombra: '#251a35', claro: '#52386a', goela: '#5c0c1e', dente: '#ffe590', osso: '#b9ad9c', lingua: '#a8243c', acido: '#b6f23a' };
// olho aceso, sem pupila: um borrão de brasa
export const olhoBrasa = (g, x, y, rx, ry, rot = 0) => {
  oval(g, x, y, rx + 3, ry + 3, '#14060c', rot);
  oval(g, x, y, rx, ry, BRASA, rot);
  oval(g, x, y, rx * 0.5, ry * 0.5, QUENTE, rot);
};
// rachadura por onde a brasa aparece
export const rachadura = (g, l, w = 3) => {
  risco(g, l, w + 3, '#14060c');
  risco(g, l, w, BRASA);
  risco(g, l, w * 0.35, QUENTE);
};
// fileira de dentes tortos entre dois pontos; d = 1 aponta para baixo, -1 para cima
export const presas = (g, x0, y0, x1, y1, n, alt, d = 1, cor = BREU.dente) => {
  for (let i = 0; i < n; i++) {
    const a = i / n;
    const b = (i + 1) / n;
    const [ax, ay, bx, by] = [x0 + (x1 - x0) * a, y0 + (y1 - y0) * a, x0 + (x1 - x0) * b, y0 + (y1 - y0) * b];
    const h = alt * (0.65 + 0.14 * ((i * 7 + 3) % 5));
    pol(g, [[ax, ay], [(ax + bx) / 2 + (i % 2 ? 2.5 : -2.5), (ay + by) / 2 + d * h], [bx, by]], cor, 2);
  }
};
// a goela acesa por dentro: o escuro da boca e a brasa lá no fundo
export const goela = (g, l, fx, fy, frx, fry) => {
  forma(g, l, BREU.goela);
  oval(g, fx, fy, frx, fry, BRASA);
  oval(g, fx, fy, frx * 0.55, fry * 0.5, QUENTE);
};
// pontos de costura acesos
export const pontos = (g, l, t = 5, passo = 12) => {
  g.strokeStyle = BRASA;
  g.lineWidth = 3;
  g.lineCap = 'round';
  for (let i = 1; i < l.length; i++) {
    const [ax, ay] = l[i - 1];
    const [bx, by] = l[i];
    const d = Math.hypot(bx - ax, by - ay) || 1;
    for (let q = passo / 2; q < d; q += passo) {
      const x = ax + ((bx - ax) * q) / d;
      const y = ay + ((by - ay) * q) / d;
      g.beginPath();
      g.moveTo(x + ((by - ay) / d) * t, y - ((bx - ax) / d) * t);
      g.lineTo(x - ((by - ay) / d) * t, y + ((bx - ax) / d) * t);
      g.stroke();
    }
  }
};
