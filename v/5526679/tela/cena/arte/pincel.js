// Um pincel de nanquim: formas tortas, três tons e contorno de grossura irregular. Toda a arte do jogo sai daqui.
export function sorteio(texto) {
  let a = 7;
  for (const c of texto) a = Math.imul(a ^ c.charCodeAt(0), 16777619);
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
export const tom = (cor, k) => { // k < 0 escurece, k > 0 clareia
  const n = parseInt(cor.slice(1), 16);
  const f = (v) => Math.round(k < 0 ? v * (1 + k) : v + (255 - v) * k);
  return `rgb(${f(n >> 16)},${f((n >> 8) & 255)},${f(n & 255)})`;
};
const NANQUIM = '#17121a';

// curva suave pelos pontos
function curva(pts, fechada, fino = 4) {
  const n = pts.length; const saida = [];
  const p = (i) => (fechada ? pts[(i + n) % n] : pts[Math.max(0, Math.min(n - 1, i))]);
  const fim = fechada ? n : n - 1;
  for (let i = 0; i < fim; i++) {
    const [a, b, c, d] = [p(i - 1), p(i), p(i + 1), p(i + 2)];
    const passos = Math.max(3, Math.ceil(Math.hypot(c[0] - b[0], c[1] - b[1]) / fino));
    for (let k = 0; k < passos; k++) {
      const t = k / passos; const t2 = t * t; const t3 = t2 * t;
      saida.push([0, 1].map((e) => 0.5 * (2 * b[e] + (c[e] - a[e]) * t + (2 * a[e] - 5 * b[e] + 4 * c[e] - d[e]) * t2 + (3 * b[e] - a[e] - 3 * c[e] + d[e]) * t3)));
    }
  }
  if (!fechada) saida.push(pts[n - 1]);
  return saida;
}

export function criarPincel(ctx, nome) {
  const r = sorteio(nome);
  const treme = (pts, q) => pts.map(([x, y]) => [x + (r() - 0.5) * q, y + (r() - 0.5) * q]);
  const caminho = (pts, dx = 0, dy = 0) => {
    ctx.beginPath();
    pts.forEach(([x, y], i) => (i ? ctx.lineTo(x + dx, y + dy) : ctx.moveTo(x + dx, y + dy)));
  };
  function contorno(c, grossura, cor, fechada) {
    ctx.strokeStyle = cor; ctx.lineCap = 'round';
    let g = grossura; let alvo = grossura;
    const total = fechada ? c.length : c.length - 1;
    for (let i = 0; i < total; i++) {
      if (i % 5 === 0) alvo = grossura * (0.55 + r() * 0.9);
      g += (alvo - g) * 0.3;
      const b = c[(i + 1) % c.length];
      ctx.lineWidth = g;
      ctx.beginPath(); ctx.moveTo(c[i][0], c[i][1]); ctx.lineTo(b[0], b[1]); ctx.stroke();
    }
  }
  const P = {
    ctx, r,
    // forma fechada: base, sombra embaixo à direita, luz em cima à esquerda, riscos e contorno
    forma(pts, cor, { linha = 4, torto = 3, sombra = 0.32, luz = 0.16, riscos = 0, reta = false, tinta = NANQUIM, desloca = 0.16 } = {}) {
      const base = treme(pts, torto);
      const c = reta ? base : curva(base, true);
      const xs = c.map((p) => p[0]); const ys = c.map((p) => p[1]);
      const [x0, x1, y0, y1] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
      const w = x1 - x0; const h = y1 - y0;
      ctx.save();
      caminho(c); ctx.closePath(); ctx.fillStyle = cor; ctx.fill(); ctx.clip();
      const cheio = (dx, dy, pinta) => { // pinta o que fica fora da forma deslocada
        ctx.beginPath(); ctx.rect(x0 - 40, y0 - 40, w + 80, h + 80);
        c.forEach(([x, y], i) => (i ? ctx.lineTo(x + dx, y + dy) : ctx.moveTo(x + dx, y + dy)));
        ctx.closePath(); ctx.fillStyle = pinta; ctx.fill('evenodd');
      };
      if (sombra) cheio(-w * desloca, -h * desloca, `rgba(18,8,34,${sombra})`);
      if (luz) cheio(Math.max(3, w * 0.07), Math.max(3, h * 0.07), `rgba(255,244,214,${luz})`);
      ctx.strokeStyle = 'rgba(20,10,26,.4)'; ctx.lineCap = 'round';
      for (let i = 0; i < riscos; i++) {
        const x = x0 + w * (0.35 + r() * 0.62); const y = y0 + h * (0.25 + r() * 0.7);
        const t = 5 + r() * Math.min(18, h * 0.2);
        ctx.lineWidth = 1 + r() * 1.6;
        ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - t * 0.45, y + t); ctx.stroke();
      }
      ctx.restore();
      if (linha) contorno(c, linha, tinta, true);
      return P;
    },
    // traço com miolo colorido e contorno, afinando do começo ao fim
    galho(pts, g0, g1, cor, { linha = 3, torto = 2, tinta = NANQUIM } = {}) {
      const c = curva(treme(pts, torto), false, 1.2);
      const passa = (extra, pinta) => {
        ctx.fillStyle = pinta;
        c.forEach(([x, y], i) => { const g = g0 + (g1 - g0) * (i / (c.length - 1)); ctx.beginPath(); ctx.arc(x, y, Math.max(0.4, g / 2 + extra), 0, 7); ctx.fill(); });
      };
      if (linha) passa(linha * (0.75 + r() * 0.3), tinta);
      passa(0, cor);
      ctx.save(); ctx.globalAlpha = 0.3; ctx.fillStyle = '#120822';
      c.forEach(([x, y], i) => { const g = g0 + (g1 - g0) * (i / (c.length - 1)); ctx.beginPath(); ctx.arc(x + g * 0.26, y + g * 0.12, Math.max(0.2, g * 0.24), 0, 7); ctx.fill(); });
      ctx.restore();
      return P;
    },
    risco(pts, g = 3, cor = NANQUIM, torto = 1) { contorno(curva(treme(pts, torto), false), g, cor, false); return P; },
    bola(x, y, rx, ry, cor, op = {}) {
      const n = 9; const pts = [];
      for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2; pts.push([x + Math.cos(a) * rx, y + Math.sin(a) * ry]); }
      return P.forma(pts, cor, { torto: Math.min(rx, ry) * 0.12, ...op });
    },
    ponto(x, y, raio, cor) { ctx.fillStyle = cor; ctx.beginPath(); ctx.arc(x, y, raio, 0, 7); ctx.fill(); return P; },
    olhoBrilha(x, y, raio, cor = '#ff2b2b') {
      P.ponto(x, y, raio * 1.5, NANQUIM); P.ponto(x, y, raio, cor); P.ponto(x - raio * 0.25, y - raio * 0.25, raio * 0.35, '#ffd9b0');
      return P;
    },
    // tufos de capim ou de pelo: riscos com base em (x, y)
    tufo(x, y, quantos, alto, largo, cor, g = 6) {
      for (let i = 0; i < quantos; i++) {
        const k = quantos === 1 ? 0 : (i / (quantos - 1) - 0.5) * 2;
        const h = alto * (0.65 + r() * 0.45) * (1 - Math.abs(k) * 0.25);
        P.galho([[x + k * largo * 0.35, y], [x + k * largo * 0.55, y - h * 0.55], [x + k * largo + (r() - 0.5) * 6, y - h]], g, 1, r() < 0.4 ? tom(cor, -0.18) : cor, { linha: 2.2 });
      }
      return P;
    },
    girar(x, y, ang, fn) { ctx.save(); ctx.translate(x, y); ctx.rotate(ang); fn(P); ctx.restore(); return P; },
  };
  return P;
}
