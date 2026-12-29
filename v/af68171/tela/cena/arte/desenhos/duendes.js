// O que só a vila de duendes tem: as casinhas tortas (cogumelo, toco e retalho), o monte de tralha, a banca, a cerquinha e o
// lampiãozinho.
import { bl, botao, cordao, ov, pesponto, pol, risco } from '../traco.js';
import { c } from '../cores.js';
import { desenho } from '../registro.js';

const d = (nome, fn, contorno = 4.5) => desenho(`c_${nome}`, fn, { contorno });
const costura = (g, l, passo = 11, t = 3.6) => pesponto(g, l, c('#f7e7c4'), passo, t);

// porta redonda de duende, com o degrau
function porta(g, x, cor) {
  bl(g, [[x - 18, 2, 1], [x - 18, -30], [x, -46], [x + 18, -30], [x + 18, 2, 1]], c(cor), 3.4);
  for (const dx of [-6, 6]) risco(g, [[x + dx, -38], [x + dx, 0]], 2);
  botao(g, x + 9, -20, 4, c('#e8b64c'));
  ov(g, x, 4, 22, 6, c('#8b8597'), 2.4);
}
const janela = (g, x, y, r = 13) => {
  ov(g, x, y, r + 3, r + 3, c('#6f4a38'), 2.6);
  ov(g, x, y, r, r, '#ffd873', 2);
  risco(g, [[x - r, y], [x + r, y]], 2.6);
  risco(g, [[x, y - r], [x + 2, y + r]], 2.6);
};
// o chapéu de cogumelo, de banda, com pintas e a chaminé torta
function cogumelo(g, chapeu, sombra) {
  bl(g, [[-58, 0, 1], [-52, -38], [-46, -74], [40, -78], [50, -40], [60, 0, 1], [0, 8]], c('#f2e2c4'), 4);
  cordao(g, [[46, -98], [56, -138], [50, -152]], 13, c('#8a5a43'), 3);
  bl(g, [[-96, -62, 1], [-78, -112], [-22, -152], [40, -146], [84, -108], [96, -72, 1], [0, -52]], c(chapeu), 4.5);
  bl(g, [[-96, -62, 1], [0, -74], [96, -72, 1], [0, -50]], c(sombra), 3);
  for (const [x, y, r] of [[-52, -104, 13], [-8, -128, 16], [42, -108, 11], [8, -92, 8], [-70, -80, 7], [66, -88, 8]]) ov(g, x, y, r, r * 0.75, c('#fbeed6'), 2.2);
  costura(g, [[-80, -66], [0, -62], [80, -74]]);
  porta(g, -12, '#8a5a43');
  janela(g, 30, -34);
}
d('casaCogumelo', (g) => cogumelo(g, '#d9553f', '#a93a35'), 5.5);
d('casaCogumeloAzul', (g) => cogumelo(g, '#4a7fb5', '#345a86'), 5.5);

d('casaToco', (g) => {
  bl(g, [[-62, 2, 1], [-48, -18], [-46, -92], [-52, -112, 1], [-26, -104], [-10, -124, 1], [12, -106], [42, -118, 1], [46, -90], [50, -18], [64, 2, 1], [20, 8], [-22, 8]], c('#8a5a43'), 4.5);
  for (const x of [-34, 30, 40]) risco(g, [[x, -92], [x + 3, -50], [x, -14]], 3);
  ov(g, -2, -106, 40, 12, c('#d9b27a'), 3.4);
  ov(g, -2, -106, 24, 7, c('#b98a54'), 2);
  ov(g, -2, -106, 9, 3, c('#d9b27a'), 2);
  // um galho que virou chaminé e um broto
  cordao(g, [[36, -86], [62, -108], [64, -136]], 9, c('#6f4a38'), 3);
  bl(g, [[64, -134, 1], [52, -146], [46, -158, 1], [62, -154]], c('#7fae4a'), 2.4);
  bl(g, [[64, -134, 1], [78, -142], [86, -156, 1], [70, -154]], c('#9cc25a'), 2.4);
  porta(g, -6, '#b5453e');
  janela(g, 28, -66, 11);
});

d('casaRetalho', (g) => {
  bl(g, [[-78, 0, 1], [-72, -76, 1], [70, -86, 1], [82, 0, 1]], c('#e3cda0'), 4);
  for (const [x0, x1, y, cor] of [[-72, -38, -40, '#b5453e'], [36, 72, -72, '#3f7a76'], [40, 76, -30, '#d9a441'], [-70, -40, -74, '#8a5aa3']]) {
    pol(g, [[x0, y], [x1, y - 3], [x1 + 2, y + 28], [x0 + 2, y + 30]], c(cor), 2.4);
    costura(g, [[x0 + 5, y + 4], [x1 - 4, y + 2], [x1 - 3, y + 23]], 9, 3);
  }
  bl(g, [[-96, -66, 1], [-20, -148, 1], [6, -132], [24, -156, 1], [96, -78, 1], [0, -86]], c('#8a5aa3'), 4.5);
  pol(g, [[-60, -105], [-30, -137], [-12, -90], [-44, -82]], c('#d9a441'), 2.4);
  pol(g, [[26, -150], [60, -116], [44, -84], [14, -92]], c('#3f7a76'), 2.4);
  costura(g, [[-84, -72], [-20, -138], [6, -122], [24, -144], [84, -82]]);
  botao(g, 24, -160, 9, c('#e8b64c'), c('#f6d78a'));
  porta(g, -8, '#3f7a76');
  janela(g, 40, -40);
  janela(g, -48, -34, 9);
}, 5.5);

// uma colher, uma meia, um bule, um relógio: o que já foi de alguém
const colher = (g, x, y, dx) => {
  cordao(g, [[x, y], [x + dx, y - 30]], 4, c('#c9ced8'), 2.4);
  ov(g, x + dx, y - 35, 7, 9, c('#c9ced8'), 2.4);
};
const meia = (g, x, y, cor) => bl(g, [[x, y - 30, 1], [x + 13, y - 30, 1], [x + 13, y - 8], [x + 26, y - 2], [x + 20, y + 5], [x, y - 4]], c(cor), 2.6);
const bule = (g, x, y) => {
  ov(g, x, y - 14, 18, 15, c('#4a7fb5'), 3);
  cordao(g, [[x + 15, y - 14], [x + 30, y - 28]], 5, c('#4a7fb5'), 2.4);
  ov(g, x, y - 30, 8, 4, c('#c9ced8'), 2.4);
};
d('tralha', (g) => {
  colher(g, -8, 0, -16);
  bl(g, [[-28, 4], [-22, -18], [4, -26], [26, -12], [28, 4]], c('#c9a26a'), 3);
  meia(g, 2, -12, '#d8434e');
  botao(g, -12, -16, 9, c('#e8b64c'), c('#f6d78a'));
  botao(g, 18, -4, 6, c('#8fc154'));
});
d('monteTralha', (g) => {
  cordao(g, [[20, -40], [36, -150]], 6, c('#8a5a43'), 3);
  pol(g, [[36, -150], [70, -140], [38, -124]], c('#b5453e'), 2.6);
  bl(g, [[-62, 6], [-52, -34], [-20, -66], [16, -74], [50, -40], [62, 6], [0, 16]], c('#c9a26a'), 4);
  pol(g, [[-46, -18], [-14, -24], [-10, 4], [-42, 6]], c('#a8714a'), 3);
  costura(g, [[-42, -14], [-18, -18], [-14, -2]], 9, 3);
  colher(g, -30, -40, -22);
  colher(g, -4, -62, 6);
  bule(g, 14, -48);
  meia(g, -34, -34, '#3f7a76');
  meia(g, 30, -14, '#d9a441');
  botao(g, 2, -18, 16, c('#e8b64c'), c('#f6d78a'));
  botao(g, -20, -56, 8, c('#8a5aa3'));
  botao(g, 40, 2, 9, c('#d8434e'));
}, 5.5);

d('bancaDuende', (g) => {
  for (const [x, t] of [[-52, -62], [54, -86]]) cordao(g, [[x, 3], [x + 3, t]], 6, c('#8a5a43'), 3);
  pol(g, [[-58, -30], [56, -36], [52, 2], [-52, 0]], c('#a8714a'), 3.6);
  costura(g, [[-46, -14], [44, -18]]);
  meia(g, -44, -36, '#d8434e');
  bule(g, -4, -36);
  colher(g, 28, -38, 10);
  botao(g, 40, -44, 8, c('#e8b64c'), c('#f6d78a'));
  // o toldo torto
  pol(g, [[-70, -64], [-56, -88], [62, -112], [72, -86]], c('#d9a441'), 3.6);
  for (const x of [-30, 12, 50]) pol(g, [[x - 10, -70 - x * 0.18], [x - 4, -96 - x * 0.19], [x + 10, -98 - x * 0.19], [x + 10, -73 - x * 0.18]], c('#8a5aa3'), 2);
});

d('cercaDuende', (g) => {
  for (const [x, alto, torto] of [[-22, 40, -6], [0, 52, 3], [22, 34, 8]]) cordao(g, [[x, 3], [x + torto, -alto]], 8, c('#956048'), 3);
  cordao(g, [[-30, -18], [0, -28], [32, -16]], 3.4, c('#e0465a'), 2);
  botao(g, 3, -52, 5, c('#3f7a76'));
});

d('lanterninha', (g) => {
  cordao(g, [[-4, 3], [2, -34], [-4, -58], [12, -70]], 6, c('#6f4a38'), 3);
  cordao(g, [[12, -70], [14, -60]], 2.4, c('#c9ced8'), 1.4);
  ov(g, 14, -46, 13, 15, '#ffd873', 3);
  ov(g, 14, -46, 6, 8, '#fff0b8', 0);
  pol(g, [[1, -58], [14, -70], [27, -58]], c('#d8434e'), 2.6);
  pol(g, [[6, -33], [22, -33], [18, -27], [10, -27]], c('#4a4458'), 2.4);
});
