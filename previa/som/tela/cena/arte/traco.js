// traço comum a todos os desenhos (de docs/esbocos/mundo/min.js)
export const T = Math.PI * 2;
export const K = '#150f1d';
export let N = false; // true enquanto se desenha a versão do avesso
export const setNoite = (v) => { N = v; };
let sd = 5;
export const semente = (n) => { sd = (n % 2147483646) + 1; };
export const R = (a = 0, b = 1) => { sd = (sd * 48271) % 2147483647; return a + (sd / 2147483647) * (b - a); };

export const cv = (w, h) => Object.assign(document.createElement('canvas'), { width: Math.ceil(w), height: Math.ceil(h) });

// curva fechada e macia pelos pontos; ponto com terceiro valor 1 é quina
export function forma(g, l, f) {
  const n = l.length;
  g.beginPath();
  g.moveTo(l[0][0], l[0][1]);
  for (let i = 0; i < n; i++) {
    const p0 = l[(i - 1 + n) % n]; const p1 = l[i]; const p2 = l[(i + 1) % n]; const p3 = l[(i + 2) % n]; const k = 0.18;
    const a = p1[2] ? [0, 0] : [(p2[0] - p0[0]) * k, (p2[1] - p0[1]) * k];
    const b = p2[2] ? [0, 0] : [(p3[0] - p1[0]) * k, (p3[1] - p1[1]) * k];
    g.bezierCurveTo(p1[0] + a[0], p1[1] + a[1], p2[0] - b[0], p2[1] - b[1], p2[0], p2[1]);
  }
  g.closePath();
  if (f) { g.fillStyle = f; g.fill(); }
}
export const dentro = (g, l, f, fn) => { g.save(); forma(g, l, f); g.clip(); fn(); g.restore(); };
export const oval = (g, x, y, a, b, f, r = 0) => { g.beginPath(); g.ellipse(x, y, a, b, r, 0, T); g.fillStyle = f; g.fill(); };

// risco que engrossa no meio, como caneta
export function risco(g, l, w, c = K) {
  const pts = [];
  for (let i = 0; i < l.length - 1; i++) {
    const [a, b, d, e] = [l[Math.max(0, i - 1)], l[i], l[i + 1], l[Math.min(l.length - 1, i + 2)]];
    for (let k = 0; k < 14; k++) {
      const t = k / 14;
      const f = (q) => 0.5 * (2 * b[q] + (d[q] - a[q]) * t + (2 * a[q] - 5 * b[q] + 4 * d[q] - e[q]) * t * t
        + (3 * b[q] - a[q] - 3 * d[q] + e[q]) * t * t * t);
      pts.push([f(0), f(1)]);
    }
  }
  pts.push(l.at(-1));
  const grosso = (t) => w * (0.28 + 0.5 * Math.sin(Math.PI * Math.min(1, t * 1.1 + 0.06)));
  g.fillStyle = c;
  pts.forEach(([x, y], i) => { g.beginPath(); g.arc(x, y, grosso(i / (pts.length - 1)), 0, T); g.fill(); });
  g.strokeStyle = c;
  g.lineCap = 'round';
  for (let i = 1; i < pts.length; i++) {
    g.beginPath(); g.moveTo(...pts[i - 1]); g.lineTo(...pts[i]); g.lineWidth = 2 * grosso(i / (pts.length - 1)); g.stroke();
  }
}

// ---- atalhos dos desenhos novos. O contorno de fora é posto na hora de assar; aqui só a cor e o traço de dentro.
export const P = (l) => l.map((p) => [p[0], p[1], p[2] ?? 0]);
// forma com contorno próprio, para separar uma peça da outra dentro do mesmo desenho
export function bl(g, l, f, w = 3) {
  forma(g, l, f);
  if (w) {
    g.strokeStyle = K;
    g.lineWidth = w;
    g.lineJoin = 'round';
    g.stroke();
  }
}
export function ov(g, x, y, a, b, f, w = 3, r = 0) {
  oval(g, x, y, a, b, f, r);
  if (w) {
    g.strokeStyle = K;
    g.lineWidth = w;
    g.stroke();
  }
}
// polígono de cantos vivos
export const pol = (g, l, f, w = 3) =>
  bl(
    g,
    l.map(([x, y]) => [x, y, 1]),
    f,
    w,
  );
// linha grossa de cor, com o nanquim por baixo
export function cordao(g, l, w, c, borda = 2) {
  if (borda) risco(g, l, w + borda, K);
  risco(g, l, w, c);
}
// pontos de costura atravessados ao longo de uma linha
export function pesponto(g, l, c = '#f7e7c4', passo = 13, t = 5) {
  for (let i = 1; i < l.length; i++) {
    const [ax, ay] = l[i - 1];
    const [bx, by] = l[i];
    const d = Math.hypot(bx - ax, by - ay) || 1;
    const nx = (-(by - ay) / d) * t;
    const ny = ((bx - ax) / d) * t;
    for (let q = passo / 2; q < d; q += passo) {
      const x = ax + ((bx - ax) * q) / d;
      const y = ay + ((by - ay) * q) / d;
      g.strokeStyle = c;
      g.lineWidth = 2.6;
      g.lineCap = 'round';
      g.beginPath();
      g.moveTo(x - nx, y - ny);
      g.lineTo(x + nx, y + ny);
      g.stroke();
    }
  }
}
export function xis(g, x, y, r, c = '#f7e7c4', w = 2.6) {
  g.strokeStyle = c;
  g.lineWidth = w;
  g.lineCap = 'round';
  g.beginPath();
  g.moveTo(x - r, y - r);
  g.lineTo(x + r, y + r);
  g.moveTo(x + r, y - r);
  g.lineTo(x - r, y + r);
  g.stroke();
}
export function botao(g, x, y, r, c, c2 = c) {
  oval(g, x, y, r + 2.6, r + 2.6, K);
  oval(g, x, y, r, r, c);
  oval(g, x, y, r * 0.64, r * 0.64, c2);
  xis(g, x, y, r * 0.3);
}
// pinta `fn` só dentro da forma: sombra em degrau e remendos
export function dentroDe(g, l, f, fn, w = 0) {
  dentro(g, l, f, fn);
  if (w) bl(g, l, null, w);
}
export const svg = (g, d, f, w = 0, c = K) => {
  const p = new Path2D(d);
  if (f) {
    g.fillStyle = f;
    g.fill(p);
  }
  if (w) {
    g.strokeStyle = c;
    g.lineWidth = w;
    g.lineJoin = 'round';
    g.lineCap = 'round';
    g.stroke(p);
  }
};
