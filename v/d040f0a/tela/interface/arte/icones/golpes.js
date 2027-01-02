// O desenho do especial de cada estilo de arma, para o botão e a barra: a arma e o que ela solta. `especial2_` é o segundo, da arma de nível 3.
import { K, forma, oval, risco } from '../traco.js';
import { FERRO, FERRO2, cabo, linha, pau, peca } from './comum.js';

const LUZ = '#ffd36b';
const lua = (g, x, l, c) => {
  for (const [w, cor] of [[l + 6, K], [l, c]]) risco(g, [[x, 14], [x + 20, 32], [x + 24, 52], [x + 16, 74], [x - 2, 88]], w, cor);
};
const seta = (g, a, c = LUZ) => {
  g.save();
  g.translate(16, 50);
  g.rotate(a);
  pau(g, [[0, 0], [58, 0]], 5, '#c9a97c');
  forma(g, [[54, -11, 1], [76, 0, 1], [54, 11, 1]], c);
  g.restore();
};
const punho = (g, x, y, e, c = '#ecc68b', c2 = '#c08c5c') =>
  peca(g, [[-24, -18], [0, -24], [22, -16], [26, 4], [18, 22], [-14, 24], [-26, 8]].map(([a, b]) => [x + a * e, y + b * e]), c, c2,
    [[-30, 6], [30, 6], [30, 30], [-30, 30]].map(([a, b]) => [x + a * e, y + b * e]));
// a bola do mangual, com os espinhos
const bola = (g, x, y, r) => {
  for (let i = 0; i < 8; i++) {
    const a = (i * Math.PI) / 4;
    forma(g, [[x + Math.cos(a - 0.3) * r, y + Math.sin(a - 0.3) * r, 1], [x + Math.cos(a) * (r + 10), y + Math.sin(a) * (r + 10), 1], [x + Math.cos(a + 0.3) * r, y + Math.sin(a + 0.3) * r, 1]], FERRO2);
  }
  oval(g, x, y, r, r, FERRO);
  oval(g, x + r * 0.3, y + r * 0.3, r * 0.5, r * 0.5, FERRO2);
};

export const GOLPES = {
  especial_espada(g) {
    peca(g, [[44, 10, 1], [54, 24], [40, 66, 1], [28, 62, 1], [34, 24]], FERRO, FERRO2, [[44, 10], [60, 20], [42, 70]]);
    pau(g, [[22, 60], [46, 70]], 6, '#d9a441');
    pau(g, [[32, 68], [26, 88]], 7);
    lua(g, 58, 9, LUZ);
  },
  especial_adaga(g) {
    for (const [x, c] of [[8, '#c9a97c'], [20, '#f4e2bd']]) pau(g, [[x, 76], [x + 34, 42]], 5, c);
    peca(g, [[90, 10, 1], [80, 42], [60, 56, 1], [46, 42, 1], [60, 20]], FERRO, FERRO2, [[90, 10], [84, 44], [54, 52]]);
    pau(g, [[42, 36], [66, 60]], 6, '#d9a441');
    pau(g, [[50, 52], [34, 68]], 8);
  },
  especial_machado(g) {
    pau(g, [[56, 8], [46, 62]], 7);
    peca(g, [[54, 10, 1], [86, 8], [92, 34], [78, 48], [50, 36, 1]], FERRO, FERRO2, [[70, 40], [100, 10], [100, 60], [60, 60]]);
    for (const l of [[[48, 66], [30, 72], [24, 84], [6, 90]], [[48, 66], [54, 80], [48, 94]], [[48, 66], [68, 70], [76, 84], [94, 88]]]) {
      risco(g, l, 10, K);
      risco(g, l, 5, LUZ);
    }
  },
  especial_lanca(g) {
    for (const y of [30, 70]) pau(g, [[8, y], [38, y]], 5, '#f4e2bd');
    pau(g, [[6, 50], [66, 50]], 7);
    peca(g, [[62, 34, 1], [96, 50, 1], [62, 66, 1], [70, 50, 1]], FERRO, FERRO2, [[60, 50], [100, 50], [60, 70]]);
  },
  especial_manopla(g) {
    punho(g, 28, 32, 0.7, '#c9a97c', '#8a6f5a');
    punho(g, 38, 74, 0.7, '#c9a97c', '#8a6f5a');
    punho(g, 66, 50, 1.05, FERRO, FERRO2);
    for (const y of [40, 52]) linha(g, [[74, y], [88, y]], 3, K);
  },
  especial_foice(g) {
    pau(g, [[30, 90], [46, 36]], 7);
    peca(g, [[42, 34, 1], [56, 12], [82, 14], [94, 40, 1], [74, 30], [54, 40, 1]], FERRO, FERRO2, [[50, 40], [90, 26], [100, 50]]);
    risco(g, [[88, 58], [76, 82], [52, 92]], 10, K);
    risco(g, [[88, 58], [76, 82], [52, 92]], 5, LUZ);
    forma(g, [[56, 78, 1], [38, 92, 1], [58, 100, 1]], LUZ);
  },
  especial_bumerangue(g) {
    peca(g, [[26, 34, 1], [50, 26], [72, 36, 1], [68, 50, 1], [52, 44], [44, 72, 1], [30, 70, 1]], '#c98f56', '#8a5a43', [[30, 50], [60, 44], [60, 90], [30, 90]]);
    for (const l of [[[14, 60], [8, 36], [24, 14], [48, 8]], [[86, 40], [92, 64], [76, 86], [52, 92]]]) {
      risco(g, l, 9, K);
      risco(g, l, 4.5, LUZ);
    }
  },
  especial_arco(g) {
    seta(g, -0.55);
    seta(g, 0.55);
    seta(g, 0);
  },
  // a espada de pé na frente, e a faísca do golpe aparado
  especial2_espada(g) {
    peca(g, [[38, 6, 1], [50, 20], [48, 62, 1], [28, 62, 1], [26, 20]], FERRO, FERRO2, [[38, 6], [60, 20], [50, 66]]);
    pau(g, [[18, 64], [58, 64]], 6, '#d9a441');
    pau(g, [[38, 68], [38, 92]], 7);
    forma(g, [[72, 12, 1], [77, 30, 1], [95, 34, 1], [78, 42, 1], [74, 62, 1], [67, 43, 1], [52, 36, 1], [67, 29, 1]], LUZ);
  },
  // lâminas em estrela
  especial2_adaga(g) {
    for (let i = 0; i < 6; i++) {
      g.save();
      g.translate(50, 50);
      g.rotate((i * Math.PI) / 3 + 0.26);
      peca(g, [[16, -7, 1], [32, -8], [46, 0, 1], [32, 8], [16, 7, 1]], i % 2 ? LUZ : FERRO, i % 2 ? '#d9a441' : FERRO2, [[14, 0], [46, 0], [20, 10]]);
      g.restore();
    }
    oval(g, 50, 50, 10, 10, '#c9a97c');
  },
  // o arco do pulo e o machado caindo
  especial2_machado(g) {
    const pulo = [[6, 84], [12, 46], [32, 18], [54, 14]];
    risco(g, pulo, 11, K);
    risco(g, pulo, 5.5, LUZ);
    pau(g, [[90, 12], [64, 58]], 7);
    peca(g, [[74, 34, 1], [88, 54], [78, 78], [56, 78], [48, 62, 1]], FERRO, FERRO2, [[70, 56], [90, 60], [76, 84], [50, 80]]);
    for (const l of [[[40, 92], [30, 84]], [[62, 94], [62, 86]], [[84, 92], [92, 84]]]) pau(g, l, 5, LUZ);
  },
  // a lança no ar, na diagonal, com o vento atrás
  especial2_lanca(g) {
    for (const d of [0, 1]) pau(g, [[6 + d * 26, 66 + d * 26], [20 + d * 26, 52 + d * 26]], 5, LUZ);
    pau(g, [[22, 78], [68, 32]], 7);
    peca(g, [[56, 24, 1], [94, 6, 1], [76, 44, 1], [68, 32, 1]], FERRO, FERRO2, [[70, 30], [96, 6], [78, 46]]);
  },
  // o punho e os aros que ele empurra
  especial2_manopla(g) {
    punho(g, 28, 50, 1, FERRO, FERRO2);
    for (const [x, h] of [[58, 18], [74, 28], [90, 38]]) {
      const l = [[x - 6, 50 - h], [x, 50], [x - 6, 50 + h]];
      risco(g, l, 10, K);
      risco(g, l, 5, LUZ);
    }
  },
  // a foice cravada, com as gotas
  especial2_foice(g) {
    pau(g, [[14, 10], [30, 62]], 7);
    peca(g, [[22, 54, 1], [44, 46], [72, 52], [88, 82, 1], [62, 68], [30, 70, 1]], FERRO, FERRO2, [[30, 64], [70, 62], [90, 86]]);
    for (const [x, y, r] of [[66, 24, 1], [84, 40, 0.75], [48, 88, 0.8]]) {
      forma(g, [[x, y - 15 * r, 1], [x + 9 * r, y + 3 * r], [x, y + 11 * r], [x - 9 * r, y + 3 * r]], '#d23a42');
    }
  },
  // alguém no meio e o bumerangue dando a volta
  especial2_bumerangue(g) {
    const volta = Array.from({ length: 9 }, (_, i) => [50 + Math.cos(0.5 + i * 0.56) * 36, 52 + Math.sin(0.5 + i * 0.56) * 34]);
    risco(g, volta, 10, K);
    risco(g, volta, 5, LUZ);
    oval(g, 50, 42, 10, 10, '#ecc68b');
    oval(g, 50, 64, 13, 11, '#c08c5c');
    peca(g, [[62, 14, 1], [78, 8], [94, 20, 1], [92, 32, 1], [80, 26], [72, 42, 1], [62, 38, 1]], '#c98f56', '#8a5a43', [[64, 26], [90, 22], [80, 44]]);
  },
  // três flechas caindo na marca do chão
  especial2_arco(g) {
    oval(g, 50, 84, 40, 11, LUZ);
    for (const [x, y] of [[24, 0], [50, 10], [76, 0]]) {
      pau(g, [[x, 8 + y], [x, 52 + y]], 5, '#c9a97c');
      forma(g, [[x - 11, 48 + y, 1], [x, 72 + y, 1], [x + 11, 48 + y, 1]], FERRO);
    }
  },
  // a vara no meio do vento que ela faz
  especial_bastao(g) {
    for (const l of [[[10, 62], [22, 86], [54, 94], [84, 78]], [[90, 38], [78, 14], [46, 6], [16, 22]]]) {
      risco(g, l, 11, K);
      risco(g, l, 5.5, LUZ);
    }
    pau(g, [[16, 78], [84, 22]], 8);
    for (const [x, y] of [[16, 78], [84, 22]]) oval(g, x, y, 9, 9, FERRO);
  },
  // tudo sai por uma ponta só
  especial2_bastao(g) {
    forma(g, [[66, 12, 1], [72, 30, 1], [92, 22, 1], [82, 42, 1], [98, 54, 1], [78, 58, 1], [78, 80, 1], [62, 62, 1], [46, 70, 1], [54, 50, 1], [42, 32, 1], [60, 32, 1]], LUZ);
    pau(g, [[8, 88], [60, 48]], 8);
    oval(g, 64, 45, 10, 10, FERRO);
  },
  // a bola que cai no fim da corrente, e o chão rachando
  especial_mangual(g) {
    pau(g, [[10, 54], [26, 20]], 8);
    for (const [x, y] of [[32, 16], [42, 18], [51, 25], [57, 35]]) oval(g, x, y, 5, 5, '#c9a97c');
    bola(g, 62, 56, 18);
    for (const l of [[[46, 78], [28, 82], [20, 92]], [[62, 80], [60, 96]], [[78, 76], [88, 84], [96, 94]]]) {
      risco(g, l, 9, K);
      risco(g, l, 4.5, LUZ);
    }
  },
  // a corrente em volta de alguém
  especial2_mangual(g) {
    oval(g, 66, 40, 13, 13, '#ecc68b');
    oval(g, 66, 70, 18, 20, '#c08c5c');
    pau(g, [[6, 88], [20, 62]], 8);
    for (const [x, y] of [[24, 56], [33, 54], [42, 56], [50, 60], [60, 64], [71, 64], [82, 60]]) oval(g, x, y, 5.4, 5.4, FERRO);
    for (const [x, y] of [[52, 78], [63, 81], [74, 80], [83, 75]]) oval(g, x, y, 5.4, 5.4, FERRO2);
    forma(g, [[22, 20, 1], [44, 30, 1], [24, 42, 1], [29, 31, 1]], LUZ);
  },
  especial_varinha(g) {
    pau(g, [[8, 92], [38, 62]], 7);
    oval(g, 60, 40, 30, 30, LUZ);
    oval(g, 60, 40, 21, 21, '#ff9a3c');
    oval(g, 55, 35, 10, 10, '#fff6dc');
    risco(g, [[24, 52], [52, 62], [92, 34]], 7, K);
    risco(g, [[24, 52], [52, 62], [92, 34]], 3.5, '#fff6dc');
  },
  // três centelhas em curva
  especial2_varinha(g) {
    pau(g, [[6, 94], [28, 72]], 7);
    for (const l of [[[30, 64], [24, 34], [44, 14]], [[36, 64], [54, 52], [76, 30]], [[40, 72], [64, 80], [84, 66]]]) {
      risco(g, l, 8, K);
      risco(g, l, 4, LUZ);
      const [x, y] = l[2];
      forma(g, [[x, y - 14, 1], [x + 4, y - 4, 1], [x + 14, y, 1], [x + 4, y + 4, 1], [x, y + 14, 1], [x - 4, y + 4, 1], [x - 14, y, 1], [x - 4, y - 4, 1]], '#fff6dc');
    }
  },
  // a estrela descendo com o rabo atrás
  especial_cajado(g) {
    for (const [x, y] of [[74, 4], [88, 14], [92, 30]]) pau(g, [[x, y], [x - 26, y + 28]], 5, '#ff9a3c');
    forma(g, [[40, 26, 1], [48, 46, 1], [70, 46, 1], [54, 60, 1], [62, 82, 1], [42, 70, 1], [22, 84, 1], [28, 62, 1], [10, 48, 1], [32, 46, 1]], LUZ);
    oval(g, 40, 57, 8, 8, '#fff6dc');
  },
  // a mesma pedra duas vezes: a magia que se repete
  especial2_cajado(g) {
    for (const [x, c, c2] of [[66, '#8a6fd0', '#5f4a9e'], [36, '#c9a2ff', '#8a6fd0']]) {
      oval(g, x, 46, 27, 27, K);
      oval(g, x, 46, 23, 23, c);
      peca(g, [[x, 28, 1], [x + 12, 46, 1], [x, 66, 1], [x - 12, 46, 1]], '#fff6dc', c2, [[x, 28], [x + 14, 46], [x, 66]]);
    }
    for (const y of [82, 92]) risco(g, [[18, y], [50, y + 4], [82, y]], 4, LUZ);
  },
  // o cetro erguido e a luz que sai dele
  especial_cetro(g) {
    for (let i = 0; i < 7; i++) {
      const a = Math.PI + (i * Math.PI) / 6;
      pau(g, [[50 + Math.cos(a) * 28, 38 + Math.sin(a) * 26], [50 + Math.cos(a) * 42, 38 + Math.sin(a) * 36]], 5, LUZ);
    }
    pau(g, [[50, 96], [50, 56]], 8, '#d9a441');
    peca(g, [[36, 56, 1], [28, 34], [40, 20, 1], [50, 30], [60, 20, 1], [72, 34], [64, 56, 1]], FERRO, FERRO2, [[52, 20], [80, 20], [70, 60], [52, 60]]);
    oval(g, 50, 42, 9, 9, '#d23a42');
  },
  // o alvo marcado
  especial2_cetro(g) {
    oval(g, 50, 50, 42, 42, K);
    oval(g, 50, 50, 38, 38, LUZ);
    oval(g, 50, 50, 27, 27, '#8a2f38');
    oval(g, 50, 50, 15, 15, LUZ);
    for (const l of [[[50, 2], [50, 24]], [[50, 76], [50, 98]], [[2, 50], [24, 50]], [[76, 50], [98, 50]]]) pau(g, l, 7, FERRO);
    oval(g, 50, 50, 6, 6, '#d23a42');
  },
  especial_mao(g) {
    for (let i = 0; i < 5; i++) {
      const a = -1 + i * 0.5;
      pau(g, [[58 + Math.cos(a) * 26, 50 + Math.sin(a) * 30], [58 + Math.cos(a) * 38, 50 + Math.sin(a) * 44]], 6, LUZ);
    }
    punho(g, 42, 50, 1.25);
    for (const y of [40, 52]) linha(g, [[52, y], [68, y]], 3, K);
    oval(g, 28, 62, 7, 5, '#c08c5c');
  },
};
