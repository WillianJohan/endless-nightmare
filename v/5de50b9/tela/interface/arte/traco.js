// O traço da versão 2 (o mesmo de docs/esbocos/mundo/min.js): formas macias, risco que engrossa no meio e contorno grosso
// em volta do desenho inteiro, mais pesado embaixo e à direita. Não depende de DOM além do canvas recebido.
export const K = '#150f1d';
const T = Math.PI * 2;

export const novaTela = (w, h) =>
  typeof OffscreenCanvas === 'function' && typeof document === 'undefined'
    ? new OffscreenCanvas(w, h)
    : Object.assign(document.createElement('canvas'), { width: w, height: h });

// curva fechada e macia pelos pontos; ponto com terceiro valor 1 é quina
export function forma(g, l, f) {
  const n = l.length;
  g.beginPath();
  g.moveTo(l[0][0], l[0][1]);
  for (let i = 0; i < n; i++) {
    const [p0, p1, p2, p3] = [l[(i - 1 + n) % n], l[i], l[(i + 1) % n], l[(i + 2) % n]];
    const a = p1[2] ? [0, 0] : [(p2[0] - p0[0]) * 0.18, (p2[1] - p0[1]) * 0.18];
    const b = p2[2] ? [0, 0] : [(p3[0] - p1[0]) * 0.18, (p3[1] - p1[1]) * 0.18];
    g.bezierCurveTo(p1[0] + a[0], p1[1] + a[1], p2[0] - b[0], p2[1] - b[1], p2[0], p2[1]);
  }
  g.closePath();
  if (f) {
    g.fillStyle = f;
    g.fill();
  }
}
export function dentro(g, l, f, fn) {
  g.save();
  forma(g, l, f);
  g.clip();
  fn();
  g.restore();
}
export function oval(g, x, y, a, b, f, r = 0) {
  g.beginPath();
  g.ellipse(x, y, a, b, r, 0, T);
  g.fillStyle = f;
  g.fill();
}
// risco que engrossa no meio, como caneta
export function risco(g, l, w, c = K) {
  const pts = [];
  for (let i = 0; i < l.length - 1; i++) {
    const [a, b, d, e] = [l[Math.max(0, i - 1)], l[i], l[i + 1], l[Math.min(l.length - 1, i + 2)]];
    for (let k = 0; k < 10; k++) {
      const t = k / 10;
      const f = (q) =>
        0.5 *
        (2 * b[q] +
          (d[q] - a[q]) * t +
          (2 * a[q] - 5 * b[q] + 4 * d[q] - e[q]) * t * t +
          (3 * b[q] - a[q] - 3 * d[q] + e[q]) * t * t * t);
      pts.push([f(0), f(1)]);
    }
  }
  pts.push(l.at(-1));
  const grossura = (i) => w * (0.28 + 0.5 * Math.sin(Math.PI * Math.min(1, (i / (pts.length - 1)) * 1.1 + 0.06)));
  g.strokeStyle = c;
  g.lineCap = 'round';
  for (let i = 1; i < pts.length; i++) {
    g.beginPath();
    g.moveTo(...pts[i - 1]);
    g.lineTo(...pts[i]);
    g.lineWidth = 2 * grossura(i);
    g.stroke();
  }
}
// Desenha `fn` num quadro w x h, com a origem em (ox, oy) e a escala e, e põe o contorno em volta da silhueta toda.
export function comContorno(w, h, ox, oy, e, esp, fn, { cor = K, flip = false } = {}) {
  const a = novaTela(w, h);
  const g = a.getContext('2d');
  g.translate(ox, oy);
  g.scale(flip ? -e : e, e);
  fn(g);
  const m = novaTela(w, h);
  const z = m.getContext('2d');
  z.drawImage(a, 0, 0);
  z.globalCompositeOperation = 'source-in';
  z.fillStyle = cor;
  z.fillRect(0, 0, w, h);
  const s = novaTela(w, h);
  const q = s.getContext('2d');
  for (let i = 0; i < 24; i++) {
    const t = (i / 24) * T;
    const r = esp * (0.82 + 0.3 * Math.sin(t) + 0.16 * Math.cos(t));
    q.drawImage(m, Math.cos(t) * r, Math.sin(t) * r);
  }
  q.drawImage(a, 0, 0);
  return s;
}
