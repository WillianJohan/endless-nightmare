// O que se veste por cima do boneco (coordenadas do corpo: pé em 0, pescoço em -62) e o que os tiros deixam no chão.
import { R, T, K, forma, oval, risco } from '../traco.js';
import { bl, pol, ov, cordao, pesponto, botao } from '../traco.js';
import { c } from '../cores.js';
import { desenho } from '../registro.js';

const v = (nome, fn, contorno = 3.6) => desenho(nome, fn, { e: 0.66, contorno });
const TRONCO = [[-21, -62, 1], [-33, -32], [-31, -17], [1, -13], [33, -17], [32, -34], [23, -62, 1]];

v('veste.colete', (g) => {
  bl(g, [[-21, -63, 1], [-32, -34], [-30, -20], [-8, -18], [-4, -44, 1], [-9, -62, 1]], c('#a9794e'), 0);
  bl(g, [[23, -63, 1], [32, -34], [30, -20], [10, -18], [8, -44, 1], [13, -62, 1]], c('#a9794e'), 0);
  for (const y of [-52, -40, -28]) risco(g, [[-20, y], [-12, y + 3]], 2.4, c('#f4e2bd'));
  botao(g, 13, -32, 4, c('#e8b64c'));
});
v('veste.armadura', (g) => {
  bl(g, TRONCO, c('#8f98a8'), 0);
  pesponto(g, [[-28, -40], [30, -42]], c('#4a4a5c'), 10, 4);
  for (const [x, y] of [[-16, -52], [18, -52], [-20, -26], [22, -26], [0, -30]]) ov(g, x, y, 5, 5, c('#c9d3d8'), 2);
  ov(g, -22, -60, 11, 8, c('#c9d3d8'), 2.6);
  ov(g, 24, -60, 11, 8, c('#c9d3d8'), 2.6);
});
v('veste.armaduraFerro', (g) => {
  bl(g, TRONCO, c('#565d70'), 0);
  for (const [x, y, r] of [[-12, -46, 11], [13, -46, 11], [0, -28, 10], [-20, -28, 8], [21, -28, 8]]) {
    ov(g, x, y, r, r, c('#8f98a8'), 2.6);
    ov(g, x - 2, y - 2, r * 0.4, r * 0.4, c('#e6ecf4'), 0);
  }
  ov(g, -23, -60, 13, 10, c('#8f98a8'), 3);
  ov(g, 25, -60, 13, 10, c('#8f98a8'), 3);
});
v('veste.capaPele', (g) => {
  bl(
    g,
    [[-27, -66], [-4, -54], [20, -56], [30, -66], [38, -50], [28, -44], [18, -48], [8, -40], [-4, -46], [-16, -38], [-24, -46], [-38, -44]],
    c('#8a6a52'),
    0
  );
  for (let i = 0; i < 16; i++) risco(g, [[-28 + i * 4, -56 + (i % 3) * 3], [-30 + i * 4, -48 + (i % 3) * 3]], 2, c('#d9c3a0'));
  botao(g, 2, -52, 5, c('#d23a42'));
});
for (const [nome, k, cor] of [['mochila', 1, '#7d9a6a'], ['mochilaGrande', 1.3, '#a8714a']]) {
  v(`veste.${nome}`, (g) => {
    g.translate(-30, -34);
    g.scale(k, k);
    bl(g, [[-22, -26], [6, -30], [14, -6], [10, 18], [-18, 20], [-28, -2]], c(cor), 0);
    pol(g, [[-22, -24], [6, -28], [8, -8], [-20, -4]], c('#c9a97c'), 2.4);
    botao(g, -6, -10, 5, c('#e8b64c'));
    pesponto(g, [[-20, 8], [8, 6]], c('#f4e2bd'), 8, 3);
  });
  v(`veste.${nome}.costas`, (g) => {
    g.translate(2, -36);
    g.scale(k, k);
    bl(g, [[-24, -24], [24, -24], [29, -2], [23, 22], [-23, 22], [-29, -2]], c(cor), 0);
    pol(g, [[-24, -24], [24, -24], [20, -4], [-20, -4]], c('#c9a97c'), 2.4);
    botao(g, 0, -5, 6, c('#e8b64c'));
    pesponto(g, [[-20, 10], [20, 10]], c('#f4e2bd'), 9, 4);
    for (const s of [-1, 1]) cordao(g, [[s * 14, -24], [s * 20, -34]], 5, c('#6f4a38'), 2);
  });
}

// a poça do cuspe, pintada no chão
desenho('poca_acida', (g) => {
  bl(g, Array.from({ length: 12 }, (_, i) => [Math.cos((i / 12) * T) * R(48, 66), Math.sin((i / 12) * T) * R(26, 36)]), '#5fbf4a', 3);
  ov(g, -6, -2, 34, 16, '#9fe25a', 0);
  for (let i = 0; i < 7; i++) ov(g, R(-34, 34), R(-14, 12), R(4, 8), R(3, 5), '#e6ffa8', 1.6);
}, { contorno: 0 });

// o que voa: desenhado apontando para a direita, o meio em (0, 0)
v('tiro.flecha', (g) => {
  cordao(g, [[-34, 0], [26, 0]], 4, c('#9a6a48'), 2);
  pol(g, [[22, -8], [42, 0], [22, 8]], c('#c9d3d8'), 2.4);
  for (const s of [-1, 1]) bl(g, [[-34, 0, 1], [-22, s * 2], [-32, s * 11], [-44, s * 9, 1]], c('#d23a42'), 1.8);
}, 4);
v('tiro.agulha', (g) => {
  bl(g, [[-52, 0, 1], [-20, -5], [30, -4], [56, 0, 1], [30, 4], [-20, 5]], '#dffff6', 2);
  ov(g, -36, 0, 7, 2.6, '#2fbfa8', 1.4);
}, 4);
// o bloco marcado da prévia de construir, pintado no chão
desenho('obra_bloco', (g) => {
  forma(g, [[-29, -23, 1], [29, -23, 1], [29, 23, 1], [-29, 23, 1]], 'rgba(255,255,255,0.3)');
  pesponto(g, [[-29, -23], [29, -23], [29, 23], [-29, 23], [-29, -23]], '#ffffff', 10, 5);
}, { contorno: 0 });
