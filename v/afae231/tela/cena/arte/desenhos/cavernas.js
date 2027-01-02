// As cavernas: a boca e a saída, a rocha de dentro, o que brilha lá embaixo, o selo do guardião e os mineradores automáticos.
import { K, forma, oval, risco } from '../traco.js';
import { bl, pol, ov, cordao, pesponto, botao, dentroDe } from '../traco.js';
import { c } from '../cores.js';
import { desenho } from '../registro.js';
import * as P from './plantas.js';

const d = (nome, fn, contorno = 5.5) => desenho(nome, fn, { contorno });
const ROCHA = ['#46405a', '#332e45', '#5f5876'];
const LINHA = '#d23a42';
const FILAO = [
  ['Carvao', '#1d1a24', '#5f5a6c'], ['Ferro', '#d9763c', '#ffd0a0'], ['Prata', '#dfe8f5', '#ffffff'], ['Redstone', '#ff3b46', '#ffc0b8'],
  ['Cristal', '#8fe4f4', '#ffffff'],
];

// ---- a boca: um monte de pedra com um buraco escuro e a linha vermelha entrando por ele
d('bocaCaverna0', (g) => {
  dentroDe(g, [[-84, 4, 1], [-80, -44], [-54, -88], [-8, -112], [42, -98], [76, -56], [84, 4, 1]], c('#6d6880'), () => {
    forma(g, [[-90, -70], [-50, -100], [0, -124], [60, -110], [40, -88], [-10, -92], [-56, -62]], c('#8f8aa2'));
    forma(g, [[50, -90], [96, -60], [96, 10], [56, 10]], c('#544e68'));
  }, 4);
  bl(g, [[-46, 5, 1], [-46, -36], [-24, -68], [6, -74], [36, -56], [46, -22], [46, 5, 1]], c('#0d0a13'), 4);
  for (const [x, h] of [[-26, 16], [-6, 22], [16, 15]]) pol(g, [[x - 7, -66], [x + 1, -66 + h], [x + 8, -66]], c('#6d6880'), 2.4);
  cordao(g, [[-66, 2], [-40, -5], [-16, 0], [2, -10]], 4, c(LINHA), 1.8);
  pesponto(g, [[-66, -52], [-40, -84], [-4, -100]], c('#f7e7c4'), 12, 4);
});
// ---- a saída: o mesmo buraco visto de dentro, com a luz de fora
d('saidaCaverna0', (g) => {
  bl(g, [[-52, 4, 1], [-54, -56], [-28, -96], [12, -100], [46, -70], [52, 4, 1]], c(ROCHA[0]), 4);
  bl(g, [[-32, 4, 1], [-33, -44], [-14, -72], [12, -72], [31, -44], [32, 4, 1]], '#ffe6a8', 3.4);
  bl(g, [[-18, 4, 1], [-18, -38], [0, -58], [18, -38], [18, 4, 1]], '#fff8e0', 0);
  pesponto(g, [[-42, -30], [-40, -64], [-20, -86]], c('#a79cbc'), 11, 4);
});
for (let v = 0; v < 3; v++) {
  const h = 78 + v * 13;
  const parede = (g) =>
    dentroDe(g, [[-46, 8, 1], [-44, -h * 0.6], [-26, -h, 1], [4, -h - 6], [30, -h + 5, 1], [45, -h * 0.5], [47, 8, 1]], c(ROCHA[0]), () => {
      forma(g, [[-60, -h - 30], [60, -h - 30], [40, -h + 14], [4, -h + 18], [-36, -h + 12]], c(ROCHA[2]));
      forma(g, [[8, -h + 10], [60, -h], [60, 20], [20, 20]], c(ROCHA[1]));
    }, 4);
  d(`paredeCaverna${v}`, parede, 5);
  // a que não se cava: a linha do guardião passa por ela
  d(`rochaFirme${v}`, (g) => {
    parede(g);
    for (const y of [-h * 0.7, -h * 0.32]) {
      cordao(g, [[-34, y], [-4, y + 7], [32, y - 3]], 4, c(LINHA), 1.6);
      for (const x of [-22, -2, 18]) risco(g, [[x - 5, y - 6], [x + 5, y + 14]], 3, c(LINHA));
    }
  }, 5);
  // com minério: a mesma rocha, com lascas da cor dele
  for (const [nome, cor, luz] of FILAO) d(`rocha${nome}${v}`, (g) => {
    parede(g);
    for (const [x, y, r] of [[-20, -h * 0.62, 10], [6, -h * 0.4, 12], [-14, -h * 0.2, 8], [24, -h * 0.68, 8]]) {
      pol(g, [[x - r, y], [x - 1, y - r], [x + r, y - 2], [x + 2, y + r]], cor, 2.6);
      risco(g, [[x - r * 0.4, y - 1], [x, y - r * 0.55]], 2.4, luz);
    }
  }, 5);
  d(`veioPrata${v}`, (g) => {
    g.scale(v % 2 ? -1.1 : 1.1, 1.1);
    P.rocha(g, v % 2);
    for (const [x, y, r] of [[-22, -26, 8], [4, -44, 9], [24, -22, 7]])
      pol(g, [[x - r, y], [x - 1, y - r], [x + r, y - 2], [x + 2, y + r]], '#dfe8f5', 2.6);
  });
}
for (let v = 0; v < 2; v++) {
  const s = v ? -1 : 1;
  d(`estalagmite${v}`, (g) => {
    pol(g, [[-26 * s, 3], [-16 * s, -34], [-4 * s, 3]], c(ROCHA[1]), 3);
    pol(g, [[-14 * s, 3], [4 * s, -70 - v * 8], [20 * s, 3]], c(ROCHA[2]), 3.4);
    pol(g, [[12 * s, 3], [22 * s, -26], [32 * s, 3]], c(ROCHA[0]), 3);
  });
  d(`cristalGrande${v}`, (g) => {
    for (const [x, h, w, cor, inc] of [[-22, 48, 11, '#4aa8d0', -12], [22, 56, 12, '#5fc8e8', 14], [0, 84, 15, '#8fe4f4', 2]]) {
      const k = x * s;
      const i = inc * s;
      pol(g, [[k - w, 3], [k - w + i * 0.7, -h * 0.72], [k + i, -h], [k + w + i * 0.7, -h * 0.68], [k + w, 3]], cor, 3.2);
      risco(g, [[k + i * 0.2, -h * 0.2], [k + i * 0.7, -h * 0.72]], 3.2, '#ffffff');
    }
  });
}
// ---- o selo: duas estacas e a linha vermelha cruzada de uma à outra
d('selo0', (g) => {
  for (const x of [-62, 62]) cordao(g, [[x, 4], [x * 1.04, -92]], 11, c('#e9e2d0'), 3);
  for (const [a, b] of [[-14, -80], [-80, -14], [-34, -58], [-58, -34], [-47, -47]]) cordao(g, [[-62, a], [0, (a + b) / 2 + 5], [62, b]], 4.6, '#ff3a50', 1.8);
  botao(g, 0, -44, 15, c(LINHA), '#ff8a94');
});
const arca = (g, aberta) => {
  if (aberta) {
    bl(g, [[-46, -40, 1], [-40, -78], [40, -78], [46, -40, 1]], c('#4d3a66'), 4);
    ov(g, 0, -40, 42, 9, K, 0);
  }
  pol(g, [[-46, 2], [-46, -40], [46, -40], [46, 2]], c('#5d4680'), 4);
  if (!aberta) bl(g, [[-46, -40, 1], [-38, -68], [38, -68], [46, -40, 1]], c('#7658a0'), 4);
  for (const x of [-30, 30]) cordao(g, [[x, 0], [x, aberta ? -38 : -64]], 7, '#e8b64c', 2.4);
  if (!aberta) pol(g, [[-9, -36], [0, -50], [9, -36], [0, -20]], '#8fe4f4', 3);
};
d('arcaCaverna0', (g) => arca(g, false));
d('arcaCavernaAberto0', (g) => arca(g, true));

// ---- a descida: o alçapão de tábua aberto no chão, com a escada de corda; e, embaixo, a mesma corda pendurada na luz lá de cima
d('c_descida', (g) => {
  ov(g, 0, -12, 46, 22, c('#956048'), 3.6);
  ov(g, 0, -12, 36, 15, c('#0d0a13'), 2.6);
  for (const x of [-34, 34]) cordao(g, [[x, 2], [x, -62]], 8, c('#956048'), 3);
  cordao(g, [[-40, -60], [40, -60]], 8, c('#a8714a'), 3);
  for (const x of [-10, 10]) cordao(g, [[x, -58], [x, -8]], 3.6, c('#d9b27a'), 1.6);
  for (const y of [-46, -32, -18]) risco(g, [[-11, y], [11, y]], 4, c('#d9b27a'));
  botao(g, 0, -61, 6, c(LINHA));
});
d('c_descida.saida', (g) => {
  ov(g, 0, -2, 34, 12, '#ffe6a8', 0);
  for (const x of [-12, 12]) cordao(g, [[x, -124], [x, 0]], 4.4, c('#d9b27a'), 2);
  for (const y of [-108, -90, -72, -54, -36, -18]) cordao(g, [[-14, y], [14, y]], 5, c('#956048'), 2.2);
  pesponto(g, [[-26, -4], [0, 4], [26, -4]], c(LINHA), 9, 3.4);
});

// ---- os mineradores: um tripé com a broca no meio e o cocho na frente
const minerador = (nome, perna, corpo, broca) =>
  d(`c_${nome}`, (g) => {
    ov(g, 0, -2, 34, 11, c('#2a2233'), 2.4);
    cordao(g, [[-4, -100], [-4, -20]], 8, c('#c9ced8'), 2.6);
    pol(g, [[-18, -30], [12, -30], [-3, 2]], c(broca), 3.2);
    risco(g, [[-12, -21], [7, -25]], 2.6);
    risco(g, [[-8, -11], [3, -14]], 2.6);
    for (const x of [-56, 52]) cordao(g, [[x, 4], [-3, -108]], 9, c(perna), 3);
    pol(g, [[-30, -72], [24, -72], [20, -50], [-26, -50]], c(corpo), 3.4);
    botao(g, -3, -61, 7, c(LINHA));
    ov(g, -3, -108, 13, 11, c(corpo), 3);
    pol(g, [[20, -22], [66, -22], [60, 5], [26, 5]], c('#956048'), 3.4);
    for (const [x, y, r] of [[32, -24, 8], [44, -28, 9], [55, -23, 7]]) ov(g, x, y, r, r * 0.85, c(broca === '#c9ced8' ? '#8f8a94' : broca), 2.4);
  });
minerador('minerador', '#956048', '#a8714a', '#8f8a94');
minerador('mineradorPedra', '#956048', '#8d899a', '#c9ced8');
minerador('mineradorFerro', '#7d86a0', '#5d6274', '#8fe4f4');
minerador('mineradorDiamante', '#e8b64c', '#3f7a76', '#e6fbff');
