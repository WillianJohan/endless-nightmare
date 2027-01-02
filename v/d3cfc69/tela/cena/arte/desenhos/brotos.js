// O que nasce no corte do toco antes de a árvore voltar. O pé do desenho, em (0, 0), é o meio do corte. Um por árvore e variação.
import { N, R, forma, risco } from '../traco.js';
import { bl, ov, pol, cordao, dentroDe } from '../traco.js';
import { C, LN, c } from '../cores.js';
import { desenho } from '../registro.js';
import { folhinha } from './plantas.js';
import { COPAS } from './natureza.js';

// três ramos novos: [pé, ponta]. O do meio vem na frente
const RAMOS = [[[-8, -2], [-25, -33]], [[8, -2], [25, -30]], [[0, 2], [2, -47]]];
const ramo = (g, [pe, ponta], cor, w = 4) => cordao(g, [pe, [pe[0] + (ponta[0] - pe[0]) * 0.3, ponta[1] * 0.55], ponta], w, cor, 2.4);

function folhudo(g, f, casca, l = 23) {
  const claro = N ? f[1] : f[3]; // do avesso o tom mais claro de algumas copas acende: na folha inteira brilharia demais
  for (const r of RAMOS) {
    ramo(g, r, casca);
    const [[px, py], [x, y]] = r;
    const a = Math.atan2(y - py, x - px);
    const meio = [px + (x - px) * 0.62, py + (y - py) * 0.62];
    for (const s of [-1, 1]) folhinha(g, ...meio, l * 0.72, a + s * 1.05 + R(-0.1, 0.1), 7, f[s < 0 ? 2 : 1], null);
    for (const s of [-1, 1]) folhinha(g, x, y + 4, l * 0.95, a + s * 0.85 + R(-0.1, 0.1), 8, f[2], claro);
    folhinha(g, x, y + 2, l, a + R(-0.1, 0.1), 8, f[2], claro);
  }
}

// muda de pinheiro: três saias, como a árvore grande
function muda(g, x, y, k, f, neve) {
  g.save();
  g.translate(x, y);
  g.scale(k, k);
  pol(g, [[-4, 3], [-3, -22], [3, -22], [4, 3]], C().tr[2], 2.4);
  for (let i = 0; i < 3; i++) {
    const b = -17 - i * 13;
    const w = 25 - i * 5;
    const l = [[0, b - 26, 1], [w, b, 1], [w * 0.45, b - 3], [0, b + 5, 1], [-w * 0.45, b - 3], [-w, b, 1]];
    dentroDe(g, l, f[1], () => forma(g, [[1, b - 30, 1], [-3, b + 8, 1], [-40, b + 8, 1], [-40, b - 30, 1]], f[2]), 2.8);
    if (neve) bl(g, [[0, b - 27, 1], [w * 0.55, b - 10], [w * 0.15, b - 13], [-w * 0.2, b - 8], [-w * 0.55, b - 11]], c('#f2f4fb'), 2);
  }
  g.restore();
}
function mudas(g, f, neve) {
  muda(g, -12, -3, 0.62, f, neve);
  muda(g, 13, -3, 0.56, f, neve);
  muda(g, 1, 2, 0.95, f, neve);
}

// galhinhos sem folha; `ponta` desenha o que há na ponta de cada um
function galhos(g, cor, ponta) {
  RAMOS.forEach((r, i) => {
    const [[px, py], [x, y]] = r;
    const lado = i === 0 ? 1 : -1;
    const m = [(px + x) / 2, (py + y) / 2];
    cordao(g, [m, [m[0] + lado * 9, m[1] - 13]], 3.4, cor, 2);
    ramo(g, r, cor, 4.6);
    ponta(x, y, i);
  });
}

function cogumelinhos(g) {
  for (const [x, y, k, t] of [[-12, 0, 0.72, -0.16], [13, 0, 0.62, 0.18], [1, 5, 1.05, 0]]) {
    g.save();
    g.translate(x, y);
    g.rotate(t);
    g.scale(k, k);
    pol(g, [[-5, 2], [-4, -26], [4, -26], [6, 2]], c('#ecd9ae'), 2.6);
    dentroDe(
      g,
      [[-20, -22, 1], [-17, -36], [0, -46], [17, -36], [20, -22, 1], [0, -18]],
      c(N ? '#46c9bb' : '#c8433e'),
      () => forma(g, [[5, -60], [9, -34], [4, -10], [40, -10], [40, -60]], c('#912c3a')),
      3,
    );
    ov(g, -8, -33, 3.4, 3, c('#f4ead0'), 1.4);
    ov(g, 5, -38, 3, 2.6, c('#f5d26a'), 1.4);
    g.restore();
  }
}

// as árvores que, do avesso, ficam sem folha brotam sem folha também, com a mesma luz amarela
const doAvesso = (g) => galhos(g, C().tr[1], (x, y, i) => i === 2 && (ov(g, x, y - 4, 6.5, 5.5, '#ffcf3d', 2.2), ov(g, x, y - 4, 1.6, 4, C().linha, 0)));
const casca = () => C().tr[2];

const BROTOS = {
  arvore: (g, v) => (N ? doAvesso(g) : folhudo(g, COPAS.arvore(v), casca())),
  arvoreGrande: (g, v) => (N ? doAvesso(g) : folhudo(g, COPAS.arvoreGrande(v), casca(), 26)),
  bordo: (g, v) => folhudo(g, COPAS.bordo(v), casca()),
  betula: (g, v) => {
    folhudo(g, COPAS.betula(v), c('#e9e2d0'), 21);
    for (const y of [-8, -15]) risco(g, [[-1, y], [3, y - 1]], 2);
  },
  // ramos que já nascem caídos
  salgueiro: (g, v) => {
    const f = COPAS.salgueiro(v);
    for (const [x, y] of [[-27, -24], [27, -22], [-13, -38], [14, -36]]) {
      const l = [[x * 0.3, 0], [x * 0.55, y], [x * 0.85, y - 3], [x * 1.1, y + 12]];
      cordao(g, l, 3.2, casca(), 2.2);
      for (const [i, [px, py]] of [[x * 0.55, y + 1], [x * 0.75, y - 3], [x, y + 3], [x * 1.1, y + 11]].entries())
        folhinha(g, px, py, 15, 1.57 - Math.sign(x) * (0.5 - i * 0.12), 5, f[1 + (i % 3)], null);
    }
  },
  pinheiro: (g, v) => mudas(g, COPAS.pinheiro(v)),
  pinheiroNeve: (g, v) => mudas(g, COPAS.pinheiroNeve(v), true),
  coqueiro: (g, v) => {
    const f = COPAS.coqueiro(v);
    for (const [x, y, k] of [[-36, -22, 2], [36, -20, 2], [-24, -42, 3], [25, -40, 3], [2, -56, 2]])
      bl(g, [[-3, 3, 1], [x * 0.4 - 4, y * 0.95], [x, y, 1], [x * 0.5 + 3, y * 0.6], [4, 3, 1]], f[k], 2.8);
    ov(g, 0, 1, 8, 6, c('#8a5a3c'), 2.6);
  },
  arvoreSeca: (g, v) =>
    galhos(g, c('#8a6a58'), (x, y, i) => ov(g, x, y - 2, 5, 5, c(['#d8434e', '#e8b64c', '#3f7a76', '#f1e6cc'][(i + v) % 4]), 2)),
  // galhos de carvão com a ponta ainda em brasa
  arvoreQueimada: (g) => galhos(g, c('#3c3036'), (x, y) => ov(g, x, y - 1, 3.4, 4.4, N ? '#ff5a3a' : '#ff8a2f', LN)),
  cogumeloGigante: cogumelinhos,
};
Object.entries(BROTOS).forEach(([tipo, fn], i) => {
  // semente própria: sem ela, os desenhos que vêm depois mudariam de sorteio
  for (let v = 0; v < 3; v++) desenho(`broto.${tipo}${v}`, (g) => fn(g, v), { contorno: 4, linha: true, semente: 40009 + i * 977 + v * 131 });
});
