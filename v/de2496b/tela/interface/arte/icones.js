// Os ícones da interface, no traço de min.js e mundo.js: cor chapada, sombra em um degrau e contorno grosso.
// Cada desenho vive num quadro de 100 x 100. Nome: o id do item ou da construção; os demais são da própria interface.
import { TRAJES } from '../../../nucleo/dados/itens/trajes.js';
import { K, comContorno, forma, oval, risco } from './traco.js';
import { FERRO, FERRO2, PAU, PAU2, amarra, cabo, carne, chama, colete, lamina, linha, pau, peca, pedras, telhado } from './icones/comum.js';
import { MATERIAIS } from './icones/materiais.js';
import { COMIDAS } from './icones/comida.js';
import { ATITUDES } from './icones/atitudes.js';
import { GOLPES } from './icones/golpes.js';
import { MAGIAS } from './icones/magias.js';
import { EQUIPAMENTOS } from './icones/equipamentos.js';
import { CONSTRUCOES } from './icones/construcoes.js';
import { ITENS, PECAS } from '../../../nucleo/dados/itens.js';
import { DESENHOS } from '../../cena/arte/registro.js';
import { pintada } from '../../cena/arte/etiqueta.js';

// curta e de dois gumes: a lâmina para em cima, o cabo enrolado sobra embaixo
function adaga(g, c, c2, l) {
  peca(g, [[50, 16, 1], [50 + l, 34], [50 + l - 3, 62, 1], [50 - l + 3, 62, 1], [50 - l, 34]], c, c2,
    [[50, 0], [80, 0], [80, 70], [50, 70]]);
  pau(g, [[50, 68], [50, 86]], 8, '#6d4544');
  pau(g, [[34, 65], [66, 65]], 5, '#d9a441');
  oval(g, 50, 90, 6, 6, '#d9a441');
}
const frutas = (g, c, c2) => {
  pau(g, [[52, 14], [44, 34], [34, 56]], 2.6, '#4d6a3a');
  pau(g, [[52, 14], [62, 36], [68, 58]], 2.6, '#4d6a3a');
  forma(g, [[52, 16, 1], [74, 8], [86, 20, 1], [68, 26]], '#6d9a4a');
  for (const [x, y] of [[32, 66], [68, 68]]) {
    oval(g, x, y, 19, 19, c2);
    oval(g, x - 2, y - 3, 15, 14, c);
    oval(g, x - 8, y - 9, 4, 5, '#ffe0c8');
  }
};
const cogumelo = (g, chapeu, c2) => {
  peca(g, [[38, 50], [62, 50], [66, 88], [34, 88]], '#f1dcb8', '#caa98c', [[54, 40], [80, 40], [80, 100], [58, 100]]);
  peca(g, [[10, 56, 1], [20, 26], [50, 12], [80, 26], [90, 56, 1], [50, 62]], chapeu, c2, [[50, 0], [100, 0], [100, 80], [62, 70]]);
  for (const [x, y] of [[30, 38], [54, 28], [68, 44]]) oval(g, x, y, 6, 5, '#f4e2bd');
  for (const [x, y] of [[40, 16], [64, 20]]) {
    linha(g, [[x, y + 8], [x + 3, y - 8]], 2, K);
    oval(g, x + 3, y - 9, 4, 4, '#f3cf72');
  }
};
const toras = (g, x, y) => {
  peca(g, [[x, y, 1], [x + 62, y - 10, 1], [x + 66, y + 14, 1], [x + 4, y + 26, 1]], '#8a5a43', PAU2, [
    [x - 9, y + 14], [x + 80, y], [x + 80, y + 40], [x, y + 40],
  ]);
  oval(g, x + 4, y + 13, 9, 13.5, '#e0b885');
  linha(g, [[x + 1, y + 13], [x + 6, y + 9], [x + 7, y + 17]], 1.6, '#8a5a43');
};
const ICONES = {
  graveto(g) {
    pau(g, [[14, 82], [46, 52], [82, 14]], 7);
    pau(g, [[46, 52], [40, 24]], 4.5);
    pau(g, [[24, 90], [56, 62], [88, 46]], 5.5, PAU2);
  },
  capim(g) {
    for (const [x, y, c] of [[14, 26, '#8a9a3f'], [30, 8, '#b7a24a'], [52, 4, '#d0bc58'], [72, 14, '#b7a24a'], [88, 32, '#8a9a3f']])
      peca(g, [[42, 88, 1], [x, y, 1], [58, 86, 1]], c);
    linha(g, [[32, 68], [68, 66]], 5, '#7a4a3a');
    linha(g, [[34, 76], [66, 74]], 4, '#7a4a3a');
  },
  pedra(g) {
    peca(g, [[12, 72, 1], [18, 38], [44, 20], [72, 28], [88, 70, 1], [50, 82]], '#8d899a', '#666378', [
      [56, 0], [110, 0], [110, 110], [20, 110], [62, 60],
    ]);
    linha(g, [[50, 28], [44, 46], [54, 58]], 2.4, K);
  },
  silex(g) {
    peca(g, [[16, 78, 1], [34, 12, 1], [54, 36, 1], [82, 20, 1], [72, 82, 1], [44, 90, 1]], '#6b7f92', '#3f4d60', [
      [34, 0], [54, 36], [48, 100], [110, 100], [110, 0],
    ]);
    linha(g, [[34, 20], [40, 74]], 3, '#cfdde8');
  },
  tora(g) {
    toras(g, 16, 22);
    toras(g, 14, 56);
  },
  resina(g) {
    peca(g, [[50, 8, 1], [68, 40], [78, 66], [50, 90], [22, 66], [32, 40]], '#f0a02e', '#b86418', [
      [62, 30], [100, 30], [100, 100], [30, 100], [62, 70],
    ]);
    oval(g, 39, 58, 6, 11, '#ffe6a8');
  },
  couro(g) {
    peca(g, [[14, 16, 1], [34, 28], [50, 10, 1], [66, 28], [86, 16, 1], [74, 48], [88, 80, 1], [62, 72], [50, 90, 1], [38, 72],
      [12, 80, 1], [26, 48]], '#b57a48', '#87512f', [[50, 0], [100, 0], [100, 100], [62, 100]]);
    for (const [x, y] of [[36, 40], [62, 58], [42, 62]]) linha(g, [[x - 6, y], [x + 6, y - 2]], 2);
  },
  navalha(g) {
    peca(g, [[20, 84, 1], [44, 40], [82, 10, 1], [74, 46], [42, 74, 1]], FERRO, FERRO2, [[20, 84], [82, 10], [90, 90]]);
    pau(g, [[14, 90], [34, 70]], 7);
  },
  glandula(g) {
    peca(g, [[40, 16], [58, 22], [80, 52], [68, 84], [34, 86], [18, 60], [28, 36]], '#a8ec2e', '#5e9a22', [
      [62, 30], [100, 30], [100, 100], [20, 100], [60, 70],
    ]);
    oval(g, 36, 50, 8, 11, '#e8ffb8');
    oval(g, 58, 66, 4, 4, '#e8ffb8');
    pau(g, [[46, 18], [52, 4]], 4, '#6d8a45');
  },
  chifre(g) {
    peca(g, [[14, 82, 1], [22, 56], [42, 34], [66, 16], [90, 10, 1], [72, 32], [58, 52], [52, 76], [42, 90]], '#e8dcc0', '#b7a382', [
      [14, 82], [52, 60], [90, 10], [100, 100], [0, 100],
    ]);
    linha(g, [[44, 40], [54, 50], [48, 60]], 2.4, K);
  },
  coracao(g) {
    peca(g, [[50, 88, 1], [16, 54], [14, 26], [34, 14], [50, 30, 1], [66, 14], [86, 26], [84, 54]], '#c0305a', '#7a1c48', [
      [56, 0], [100, 0], [100, 100], [30, 100], [68, 56],
    ]);
    oval(g, 34, 42, 12, 12, K);
    oval(g, 34, 42, 9, 9, '#ffcf3d');
    oval(g, 34, 42, 3, 8, K);
    for (const y of [36, 50, 64]) linha(g, [[52, y - 2], [70, y + 4]], 2.6);
  },
  fruta: (g) => frutas(g, '#e0453f', '#9a2436'),
  frutaAssada: (g) => frutas(g, '#c9702e', '#7c3a22'),
  cogumelo: (g) => cogumelo(g, '#d9443a', '#98243a'),
  cogumeloAssado: (g) => cogumelo(g, '#b5743a', '#7a4628'),
  carne: (g) => carne(g, '#e0565a', '#a82f48', '#fbeed6'),
  carneAssada: (g) => carne(g, '#a5602e', '#6e3a22', '#f0d09a'),
  machado(g) {
    pau(g, [[34, 92], [52, 46], [66, 10]], 7);
    peca(g, [[50, 16, 1], [78, 10, 1], [94, 36], [88, 56, 1], [66, 46], [54, 40, 1]], FERRO, FERRO2, [[60, 40], [100, 20], [100, 70]]);
    amarra(g, 56, 32);
  },
  tocha(g) {
    pau(g, [[40, 94], [52, 48]], 7);
    peca(g, [[38, 40], [68, 42], [62, 60], [40, 58]], '#b99a6a', '#8a6a46', [[54, 30], [80, 30], [80, 70]]);
    chama(g, 53, 42, 0.86);
  },
  curativo(g) {
    peca(g, [[12, 40], [30, 20], [78, 30], [90, 60], [70, 82], [22, 70]], '#f1e3c0', '#cbb891', [
      [50, 100], [70, 44], [100, 30], [100, 100],
    ]);
    linha(g, [[50, 34], [48, 66]], 7, '#b5393c');
    linha(g, [[34, 52], [66, 48]], 7, '#b5393c');
    for (const [x, y] of [[20, 42], [24, 62], [78, 42], [80, 62]]) oval(g, x, y, 2.4, 2.4, K);
  },
  espadaMadeira(g) {
    lamina(g, '#c49a6a', '#8a6540');
    linha(g, [[50, 18], [50, 52]], 2, PAU2);
  },
  espadaPedra(g) {
    lamina(g, '#b5b2bd', '#7d798c', 13);
    amarra(g, 50, 60);
  },
  espadaNavalha(g) {
    lamina(g, '#dfe8ee', '#8fa0ac', 12, 4);
    for (const y of [24, 38, 52]) {
      forma(g, [[36, y, 1], [22, y + 4, 1], [38, y + 12, 1]], FERRO);
      forma(g, [[64, y, 1], [78, y + 4, 1], [62, y + 12, 1]], FERRO2);
    }
  },
  lanca(g) {
    cabo(g, 30);
    peca(g, [[50, 2, 1], [64, 28], [50, 44, 1], [36, 28]], FERRO, FERRO2, [[50, 0], [80, 0], [80, 50], [50, 50]]);
    amarra(g, 50, 42);
  },
  arco(g) {
    pau(g, [[30, 8], [62, 24], [72, 50], [62, 76], [30, 92]], 7);
    linha(g, [[31, 10], [31, 90]], 1.6, '#f4e2bd');
    amarra(g, 71, 50);
  },
  adagaSilex(g) {
    adaga(g, '#6b7f92', '#3f4d60', 9);
    linha(g, [[46, 30], [50, 46]], 2.2, '#cfdde8');
    amarra(g, 50, 62);
  },
  adagaPedra(g) {
    adaga(g, '#b5b2bd', '#7d798c', 12);
    amarra(g, 50, 74);
  },
  adagaNavalha(g) {
    adaga(g, '#dfe8ee', '#8fa0ac', 10);
    for (const y of [28, 40]) forma(g, [[62, y, 1], [78, y + 3, 1], [61, y + 12, 1]], FERRO);
  },
  machadoSilex(g) {
    cabo(g, 12);
    for (const s of [-1, 1])
      peca(g, [[50, 16, 1], [50 + s * 30, 8, 1], [50 + s * 40, 32], [50 + s * 28, 52, 1], [50, 42, 1]], '#6b7f92', '#3f4d60',
        [[0, 32], [100, 32], [100, 70], [0, 70]]);
    amarra(g, 50, 30);
  },
  machadoPedra(g) {
    cabo(g, 20);
    peca(g, [[18, 14, 1], [82, 10, 1], [86, 46, 1], [20, 50, 1]], '#8d899a', '#666378', [[0, 34], [100, 30], [100, 70], [0, 70]]);
    linha(g, [[34, 20], [30, 34], [38, 42]], 2.4, K);
    amarra(g, 51, 30);
  },
  machadoChifre(g) {
    cabo(g, 14);
    for (const s of [-1, 1])
      peca(g, [[50, 20, 1], [50 + s * 22, 20], [50 + s * 42, 4, 1], [50 + s * 40, 36], [50 + s * 24, 52, 1], [50, 42, 1]],
        '#e8dcc0', '#b7a382', [[0, 34], [100, 34], [100, 70], [0, 70]]);
    oval(g, 50, 31, 9, 9, K);
    oval(g, 50, 31, 6, 6, '#e0453f');
  },
  lancaPedra(g) {
    cabo(g, 34);
    peca(g, [[50, 2, 1], [68, 22], [62, 46, 1], [38, 46, 1], [32, 22]], '#b5b2bd', '#7d798c', [[50, 0], [80, 0], [80, 60], [50, 60]]);
    linha(g, [[50, 10], [46, 26], [52, 36]], 2.4, K);
    amarra(g, 50, 46);
  },
  lancaChifre(g) {
    cabo(g, 36);
    peca(g, [[58, 2, 1], [64, 22], [56, 46, 1], [42, 44, 1], [44, 22]], '#e8dcc0', '#b7a382', [[54, 0], [80, 0], [80, 60], [54, 60]]);
    for (const s of [-1, 1]) forma(g, [[50 + s * 6, 44, 1], [50 + s * 24, 26, 1], [50 + s * 16, 48, 1]], '#e8dcc0');
    forma(g, [[50, 50], [70, 60, 1], [56, 62], [62, 76, 1], [48, 60]], '#e0453f');
    amarra(g, 50, 48);
  },
  arcoCouro(g) {
    pau(g, [[28, 8], [60, 22], [74, 50], [60, 78], [28, 92]], 10, '#6d4544');
    linha(g, [[29, 10], [29, 90]], 2, '#f4e2bd');
    for (const [x, y] of [[50, 18], [67, 34], [67, 66], [50, 82]]) linha(g, [[x - 7, y + 5], [x + 7, y - 5]], 5, '#b57a48');
    pau(g, [[73, 38], [73, 62]], 11, '#b57a48');
    for (const y of [44, 50, 56]) linha(g, [[68, y], [78, y - 2]], 2.2);
  },
  arcoNavalha(g) {
    linha(g, [[30, 12], [30, 88]], 1.8, '#f4e2bd');
    pau(g, [[30, 12], [58, 24], [72, 50], [58, 76], [30, 88]], 7, FERRO2);
    for (const s of [-1, 1]) {
      forma(g, [[34, 50 + s * 40, 1], [16, 50 + s * 46, 1], [30, 50 + s * 30, 1]], FERRO);
      forma(g, [[56, 50 + s * 28, 1], [82, 50 + s * 34, 1], [68, 50 + s * 14, 1]], FERRO);
    }
    amarra(g, 71, 50);
    oval(g, 72, 50, 5, 5, '#e0453f');
  },
  flecha(g) {
    pau(g, [[50, 80], [50, 20]], 4);
    forma(g, [[50, 4, 1], [62, 26, 1], [50, 22], [38, 26, 1]], FERRO);
    for (const s of [-1, 1]) forma(g, [[50, 66, 1], [50 + s * 18, 80], [50 + s * 16, 96, 1], [50, 84, 1]], s < 0 ? '#f1e3c0' : '#cbb891');
  },
  frasco(g) {
    peca(g, [[40, 30, 1], [60, 30, 1], [60, 44], [80, 66], [68, 90], [32, 90], [20, 66], [40, 44]], '#bfe6dc', '#7fb3ae', [
      [60, 30], [100, 30], [100, 100], [60, 100],
    ]);
    forma(g, [[25, 62], [50, 68], [76, 60], [66, 86], [34, 86]], '#a8ec2e');
    forma(g, [[38, 16], [62, 16], [60, 32], [40, 32]], PAU);
    oval(g, 42, 74, 4, 5, '#e8ffb8');
  },
  colete: (g) => colete(g, '#b57a48', '#87512f'),
  armadura(g) {
    colete(g, '#7d798c', '#4f4b60');
    forma(g, [[22, 22, 1], [6, 6, 1], [30, 12, 1]], '#e8dcc0');
    forma(g, [[78, 22, 1], [94, 6, 1], [70, 12, 1]], '#cbb891');
  },
  mochila(g) {
    pau(g, [[34, 24], [50, 8], [66, 24]], 5, '#6d4544');
    peca(g, [[22, 30], [50, 22], [78, 30], [86, 74], [72, 90], [28, 90], [14, 74]], '#a5683e', '#784527', [
      [60, 20], [100, 20], [100, 100], [66, 100],
    ]);
    forma(g, [[22, 32], [50, 24], [78, 32], [74, 52], [50, 58], [26, 52]], '#c4844c');
    oval(g, 50, 56, 7, 7, '#f3cf72');
    linha(g, [[30, 70], [70, 70]], 2.6);
  },
  fogueira(g) {
    pau(g, [[18, 90], [74, 72]], 8, PAU2);
    pau(g, [[82, 90], [26, 72]], 8, PAU);
    chama(g, 50, 72, 1.1);
  },
  fogueiraPedra(g) {
    chama(g, 50, 68, 1.05);
    pedras(g, [[18, 74, 13], [38, 84, 13], [62, 84, 13], [82, 74, 13]]);
  },
  fogueiraGigante(g) {
    chama(g, 50, 74, 1.5);
    pedras(g, [[10, 78, 13], [30, 88, 13], [50, 90, 13], [70, 88, 13], [90, 78, 13]]);
  },
  bauGrande(g) {
    peca(g, [[4, 50, 1], [96, 50, 1], [93, 86, 1], [7, 86, 1]], '#96503e', '#6a3230', [[66, 40], [100, 40], [100, 100], [66, 100]]);
    peca(g, [[2, 50, 1], [8, 30], [50, 22], [92, 30], [98, 50, 1]], '#b5453e', '#8a2f38', [[66, 0], [100, 0], [100, 60], [66, 60]]);
    for (const x of [20, 80]) pau(g, [[x, 28], [x, 84]], 3.4, '#d9a441');
    oval(g, 50, 52, 9, 10, '#f3cf72');
    oval(g, 50, 53, 2.6, 4, K);
  },
  bancada(g) {
    pau(g, [[22, 46], [18, 90]], 8, PAU2);
    pau(g, [[78, 46], [82, 90]], 8, PAU2);
    peca(g, [[8, 34, 1], [92, 34, 1], [90, 56, 1], [10, 56, 1]], '#a9754c', PAU2, [[0, 48], [100, 48], [100, 70], [0, 70]]);
    pau(g, [[28, 30], [52, 12]], 4);
    forma(g, [[46, 4, 1], [66, 16, 1], [58, 28, 1], [40, 16, 1]], FERRO);
    oval(g, 74, 28, 9, 8, '#3f8a80');
    linha(g, [[68, 24], [80, 32]], 2);
  },
  cerca(g) {
    for (const x of [20, 50, 80]) peca(g, [[x - 9, 90, 1], [x - 9, 28], [x, 12, 1], [x + 9, 28], [x + 9, 90, 1]], '#96624a', PAU2, [
      [x + 2, 0], [x + 20, 0], [x + 20, 100], [x + 2, 100],
    ]);
    pau(g, [[6, 46], [94, 46]], 4);
    for (const x of [20, 50, 80]) {
      linha(g, [[x - 6, 40], [x + 6, 52]], 2.6, '#e0453f');
      linha(g, [[x + 6, 40], [x - 6, 52]], 2.6, '#e0453f');
    }
  },
  portao(g) {
    pau(g, [[12, 92], [12, 20]], 9, PAU2);
    pau(g, [[88, 92], [88, 20]], 9, PAU2);
    for (const x of [30, 50, 70]) peca(g, [[x - 8, 84, 1], [x - 8, 34], [x, 24, 1], [x + 8, 34], [x + 8, 84, 1]], '#a9754c');
    pau(g, [[20, 44], [80, 44]], 4);
    pau(g, [[22, 72], [78, 48]], 4);
    oval(g, 66, 60, 5, 5, '#f3cf72');
  },
  armadilha(g) {
    peca(g, [[14, 86, 1], [20, 44], [50, 26], [80, 44], [86, 86, 1]], '#3b2533');
    for (const x of [22, 36, 50, 64, 78]) pau(g, [[x, 84], [50, 30]], 3.4);
    pau(g, [[18, 64], [82, 64]], 3.4);
    pau(g, [[10, 88], [90, 88]], 5, PAU2);
    oval(g, 50, 78, 8, 7, '#e0453f');
  },
  barraca(g) {
    pau(g, [[50, 22], [36, 6]], 4, PAU2);
    pau(g, [[50, 22], [64, 6]], 4, PAU2);
    telhado(g, [[8, 86, 1], [28, 50], [50, 18, 1], [72, 50], [92, 86, 1], [50, 90]], '#dcc79c', '#b7977a');
    forma(g, [[50, 44, 1], [36, 70], [32, 88, 1], [68, 88, 1], [64, 70]], '#251522');
    forma(g, [[66, 56, 1], [78, 60, 1], [80, 72, 1], [68, 70, 1]], '#c4584c');
  },
  casa(g) {
    peca(g, [[18, 92, 1], [16, 52, 1], [84, 52, 1], [82, 92, 1]], '#96624a', PAU2, [[64, 40], [100, 40], [100, 100], [64, 100]]);
    forma(g, [[34, 92, 1], [34, 70], [46, 60], [58, 70], [58, 92, 1]], '#ffb443');
    telhado(g, [[2, 58, 1], [24, 38], [42, 14], [56, 4, 1], [72, 22], [98, 54, 1], [72, 60], [50, 50], [28, 60]], '#b5453e', '#8a2f38');
    oval(g, 40, 36, 9, 9, '#3b2d4c');
    oval(g, 66, 40, 9, 9, '#f3cf72');
    for (const x of [40, 66]) linha(g, [[x - 4, x === 40 ? 32 : 36], [x + 4, x === 40 ? 40 : 44]], 2);
  },
  bau(g) {
    peca(g, [[14, 46, 1], [86, 46, 1], [82, 86, 1], [18, 86, 1]], '#96503e', '#6a3230', [[62, 40], [100, 40], [100, 100], [62, 100]]);
    peca(g, [[12, 46, 1], [18, 24], [50, 16], [82, 24], [88, 46, 1]], '#b5453e', '#8a2f38', [[62, 0], [100, 0], [100, 60], [62, 60]]);
    for (const x of [26, 74]) pau(g, [[x, 22], [x, 84]], 3.4, '#d9a441');
    oval(g, 50, 48, 9, 10, '#f3cf72');
    oval(g, 50, 49, 2.6, 4, K);
  },
  lampiao(g) {
    pau(g, [[30, 94], [30, 16]], 6, PAU2);
    pau(g, [[26, 18], [68, 14]], 4, PAU2);
    linha(g, [[64, 16], [64, 30]], 2, K);
    forma(g, [[50, 36, 1], [78, 36, 1], [82, 70, 1], [46, 70, 1]], '#ffb93f');
    oval(g, 64, 54, 7, 11, '#ffe58a');
    forma(g, [[44, 38, 1], [64, 24, 1], [84, 38, 1]], '#4c3038');
    forma(g, [[46, 70, 1], [82, 70, 1], [76, 78, 1], [52, 78, 1]], '#4c3038');
  },
  farol(g) {
    peca(g, [[30, 92, 1], [38, 40, 1], [62, 40, 1], [70, 92, 1]], '#8d899a', '#666378', [[54, 30], [90, 30], [90, 100], [58, 100]]);
    forma(g, [[34, 18, 1], [66, 18, 1], [68, 42, 1], [32, 42, 1]], '#ffdf6a');
    oval(g, 50, 30, 7, 9, '#c0305a');
    forma(g, [[28, 20, 1], [50, 4, 1], [72, 20, 1]], '#b5453e');
    for (const [x, y] of [[18, 30], [82, 30], [14, 14], [86, 14]]) oval(g, x, y, 4, 4, '#ffdf6a');
  },
  trouxa(g) {
    pau(g, [[20, 90], [82, 12]], 5);
    peca(g, [[36, 40], [62, 34], [88, 54], [78, 84], [48, 88], [28, 68]], '#b5453e', '#8a2f38', [
      [66, 30], [100, 30], [100, 100], [46, 100], [66, 70],
    ]);
    forma(g, [[56, 36, 1], [74, 16, 1], [72, 40, 1]], '#c4584c');
    for (const [x, y] of [[50, 60], [70, 66], [56, 76]]) oval(g, x, y, 4, 4, '#f4e2bd');
  },
  bilhete(g) {
    peca(g, [[20, 14, 1], [76, 10, 1], [82, 84, 1], [66, 80, 1], [50, 90, 1], [36, 82, 1], [22, 88, 1]], '#f1dcb0', '#cbb07e', [
      [62, 0], [100, 0], [100, 100], [58, 100],
    ]);
    for (const [y, x] of [[34, 66], [48, 70], [62, 54]]) linha(g, [[32, y], [x, y - 2]], 3, K);
    linha(g, [[44, 18], [56, 6], [66, 18]], 3.4, '#b5393c');
  },
  mapa(g) {
    peca(g, [[10, 24, 1], [36, 14, 1], [64, 24, 1], [90, 14, 1], [90, 76, 1], [64, 86, 1], [36, 76, 1], [10, 86, 1]],
      '#f1dcb0', '#cbb07e', [
      [36, 14], [64, 24], [64, 86], [36, 76],
    ]);
    linha(g, [[20, 66], [34, 48], [52, 56], [74, 36]], 3, '#b5393c');
    for (const d of [-1, 1]) linha(g, [[70, 42 - d * 6], [80, 42 + d * 6]], 3.4, K);
  },
  cama(g) {
    ICONES.barraca(g);
  },
  martelo(g) {
    pau(g, [[28, 90], [62, 40]], 7);
    peca(g, [[40, 20, 1], [58, 8, 1], [90, 36, 1], [74, 52, 1]], FERRO, FERRO2, [[60, 40], [90, 20], [100, 60]]);
  },
  menu(g) {
    for (const y of [26, 50, 74]) {
      pau(g, [[18, y], [82, y - 2]], 6, '#f4e2bd');
    }
  },
  livro(g) {
    peca(g, [[14, 14, 1], [82, 12, 1], [86, 86, 1], [18, 90, 1]], '#8d4d4d', '#6d3a3f', [[60, 0], [100, 0], [100, 100], [60, 100]]);
    forma(g, [[24, 20, 1], [76, 18, 1], [78, 80, 1], [26, 82, 1]], '#ecd6a8');
    linha(g, [[50, 22], [51, 80]], 2, K);
    for (const y of [36, 50, 64]) linha(g, [[32, y], [44, y - 1]], 2, '#8d6a4a');
    for (const y of [36, 50, 64]) linha(g, [[58, y], [70, y - 1]], 2, '#8d6a4a');
  },
  mao(g) {
    peca(g, [[30, 92], [18, 60], [12, 44], [24, 40], [34, 52], [34, 16], [46, 12], [50, 40], [54, 10], [66, 14], [64, 42],
      [74, 20], [84, 28], [76, 54], [70, 92]], '#ecc68b', '#c08c5c', [[58, 40], [100, 20], [100, 100], [50, 100]]);
  },
  golpe(g) {
    peca(g, [[80, 8, 1], [90, 20], [42, 70, 1], [30, 58, 1]], FERRO, FERRO2, [[80, 8], [95, 30], [40, 80]]);
    pau(g, [[36, 64], [16, 86]], 7);
    pau(g, [[22, 52], [48, 78]], 6, '#d9a441');
  },
  // duas pontas para a frente e o vento atrás
  dash(g) {
    for (const [x, cor] of [[34, '#c9a97c'], [58, '#f4e2bd']])
      forma(g, [[x, 22, 1], [x + 14, 22, 1], [x + 36, 50, 1], [x + 14, 78, 1], [x, 78, 1], [x + 20, 50, 1]], cor);
    for (const [x, y, l] of [[10, 36, 22], [4, 50, 34], [10, 64, 22]]) pau(g, [[x, y], [x + l, y]], 6, '#f4e2bd');
  },
  // a bolinha de nível: uma conta de vidro azul com o furo da linha
  nivel(g) {
    oval(g, 50, 50, 36, 36, '#2f86b8');
    oval(g, 47, 46, 30, 29, '#5fd3f0');
    oval(g, 50, 52, 9, 9, '#17506e');
    oval(g, 34, 32, 9, 7, '#e8fbff');
  },
  // o fio, que é a moeda ('fio' é a peça de redstone): um carretel de madeira cheio de linha azul, com a ponta solta
  metros(g) {
    peca(g, [[28, 28], [72, 28], [72, 72], [28, 72]], '#5fd3f0', '#2f86b8', [[56, 20], [80, 20], [80, 80], [56, 80]]);
    for (const y of [38, 49, 60]) linha(g, [[30, y + 4], [70, y - 3]], 4, '#17506e');
    peca(g, [[18, 12], [82, 12], [82, 28], [18, 28]], '#d9a441', '#a87428', [[18, 21], [82, 21], [82, 28], [18, 28]]);
    peca(g, [[18, 72], [82, 72], [82, 88], [18, 88]], '#d9a441', '#a87428', [[18, 81], [82, 81], [82, 88], [18, 88]]);
    linha(g, [[72, 62], [90, 58], [94, 72]], 5, '#5fd3f0');
  },
  vidaMais(g) {
    peca(g, [[50, 88, 1], [16, 54], [14, 26], [34, 14], [50, 30, 1], [66, 14], [86, 26], [84, 54]], '#dd3b45', '#98243a', [
      [56, 0], [100, 0], [100, 100], [30, 100], [68, 56],
    ]);
    linha(g, [[50, 36], [50, 64]], 8, '#fff2cf');
    linha(g, [[36, 50], [64, 50]], 8, '#fff2cf');
  },
  // o haltere: a evolução Força
  forcaMais(g) {
    pau(g, [[20, 66], [80, 34]], 8, FERRO);
    for (const [x, y] of [[24, 64], [76, 36]]) {
      peca(g, [[x - 15, y - 17, 1], [x + 1, y - 25, 1], [x + 15, y + 17, 1], [x - 1, y + 25, 1]], '#dd3b45', '#98243a', [[x + 2, y - 30], [x + 30, y - 30], [x + 30, y + 30], [x + 6, y + 30]]);
    }
  },
  roda(g) {
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      oval(g, 50 + Math.cos(a) * 32, 50 + Math.sin(a) * 32, 13, 13, K);
      oval(g, 50 + Math.cos(a) * 32, 50 + Math.sin(a) * 32, 10, 10, i ? '#8a6f8d' : '#f3cf72');
    }
  },
  alvo(g) {
    for (let i = 0; i < 4; i++) {
      g.save();
      g.translate(50, 50);
      g.rotate((i * Math.PI) / 2);
      forma(g, [[0, -24, 1], [-13, -44, 1], [13, -44, 1]], '#ff3f5c');
      g.restore();
    }
  },
  magiaAgulha(g) {
    pau(g, [[18, 86], [78, 18]], 6, FERRO);
    oval(g, 72, 25, 3, 7, K, 0.75);
    risco(g, [[72, 25], [90, 50], [66, 62], [80, 84]], 3, '#e0453f');
  },
  magiaNovelo(g) {
    oval(g, 48, 48, 34, 34, '#b5393c');
    for (const l of [[[18, 40], [48, 24], [78, 44]], [[16, 56], [48, 42], [80, 60]],
      [[28, 74], [52, 62], [70, 74]], [[36, 18], [62, 48], [58, 80]]])
      risco(g, l, 2.6, '#f08a7a');
    risco(g, [[60, 78], [76, 92], [94, 84]], 3, '#b5393c');
  },
  magiaRemendo(g) {
    peca(g, [[20, 22, 1], [80, 18, 1], [82, 78, 1], [22, 82, 1]], '#3f8a80', '#2c655e', [[60, 0], [100, 0], [100, 100], [60, 100]]);
    linha(g, [[50, 34], [50, 66]], 9, '#f4e2bd');
    linha(g, [[34, 50], [66, 50]], 9, '#f4e2bd');
    for (const [x, y] of [[30, 22], [50, 20], [70, 20], [30, 80], [50, 80], [70, 79]]) linha(g, [[x, y - 8], [x + 1, y + 8]], 2.6);
  },
};
// um arquivo por assunto em icones/
Object.assign(ICONES, MATERIAIS, COMIDAS, EQUIPAMENTOS, CONSTRUCOES, GOLPES, MAGIAS, ATITUDES);

// Construções e o que no mundo tem outra cor ou outra forma: o ícone é o próprio desenho do mundo.
export const DO_MUNDO = ['navalha', 'adagaNavalha', 'espadaNavalha', 'arcoNavalha', 'espadaFerro', 'colete', 'armadura',
  'armaduraFerro', 'capaPele', 'mochila', 'mochilaGrande', 'peleGrossa', 'sucata', 'tecido', 'semente', 'muda', 'mel', 'glandula',
  'ensopado', 'sopaCogumelo', 'doceMel', 'la', 'leite', 'ovo', 'ovoFrito', 'trigo', 'pao', 'queijo', 'bolo', 'casacoLa', 'machadoPedregulho', 'adagaPedregulho', 'espadaPedregulho', 'lancaPedregulho', 'espadaSilex',
  'adagaFerro', 'marretaFerro', 'picaretaPedregulho', 'picareta', 'picaretaFerro', 'picaretaDiamante', 'diamante', 'peixe', 'peixeAssado',
  'tentaculo', 'tentaculoAssado', 'casco', 'gorro', 'capuzPele', 'elmoCasco', 'elmoFerro', 'botas', 'nadadeiras', 'botasFerro',
  'couraca', 'mantoPenas', 'armaduraPrata', 'poteFogo', 'bombaEsporo', 'rede', 'corneta', 'tonico', 'arcoPedregulho', 'kitDescida', 'tochaResistente',
  ...Object.keys(TRAJES),
  ...Object.keys(ITENS).filter((i) => /^(manopla|foice|bumerangue|bastao|mangual|varinha|cajado|cetro|escudo)|^(adaga|marreta|lanca|arco)(Prata|Cristal)$/.test(i))];
let atlas = null;
export function usarAtlas(a) {
  atlas = a;
  cache.clear();
}
// o nome do desenho do mundo que serve de ícone, ou null
export const desenhoDoMundo = (nome) => (PECAS[nome] ? `c_${nome}` : DO_MUNDO.includes(nome) ? `i_${nome}` : null);
function doMundo(desenho) {
  const feito = atlas.assar(DESENHOS.get(desenho), false, 2);
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  const q = 124 / Math.max(feito.w, feito.h);
  c.getContext('2d').drawImage(feito.img, (128 - feito.w * q) / 2, (128 - feito.h * q) / 2, feito.w * q, feito.h * q);
  return c;
}

export const temIcone = (nome) => Object.hasOwn(ICONES, nome) || DESENHOS.has(desenhoDoMundo(nome));
const cache = new Map();
export function iconeDe(nome) {
  if (!cache.has(nome)) {
    const fn = ICONES[nome] ?? ICONES.trouxa;
    const desenho = atlas && desenhoDoMundo(nome);
    const c = desenho ? doMundo(desenho) : comContorno(128, 128, 9, 9, 1.1, 4.6, (g) => fn(g));
    cache.set(nome, c.toDataURL());
  }
  return cache.get(nome);
}
// uma peça com `etiqueta` na cor escolhida; null é a de sempre
export function iconeNaCor(tipo, cor) {
  const nome = pintada(`c_${tipo}`, cor);
  if (!cor || !atlas || nome === `c_${tipo}`) return iconeDe(tipo);
  if (!cache.has(nome)) cache.set(nome, doMundo(nome).toDataURL());
  return cache.get(nome);
}
// o retrato de um Pontinho: o tamanho e as peças. Montado com as peças soltas do desenho dele (../../cena/arte/desenhos/pontinhos.js)
const RETRATOS = {
  novelo: [2.2, ['pt_novelo.bola', 0, 4], ['pt_novelo.rosto', 0, 4], ['pt_novelo.laco', 0, -16]],
  pavio: [1.4, ['pt_pavio', 0, 40], ['pt_chama', 0, -14]],
  dedal: [2.2, ['pt_dedal', 0, 18]],
  agulheta: [1.5, ['pt_agulheta', 0, 32]],
  tesourinha: [1.6, ['pt_tesourinha.lamina', 0, 0, 0.26], ['pt_tesourinha.lamina', 0, 0, -0.26, true], ['pt_tesourinha.rosto', 0, 0]],
};
export function iconeDoPontinho(tipo, desfeito = false) {
  const nome = `pt|${tipo}|${desfeito}`;
  if (!cache.has(nome)) {
    const [e, ...partes] = desfeito || !RETRATOS[tipo] ? [2, [`pt_solto.${tipo}`, -9, 13]] : RETRATOS[tipo];
    const c = comContorno(128, 128, 64, 64, e, 4, (g) => {
      for (const [d, x, y, rot = 0, vira] of partes) {
        g.save();
        g.translate(x, y);
        g.rotate(rot);
        if (vira) g.scale(-1, 1);
        DESENHOS.get(d)?.fn(g);
        g.restore();
      }
    });
    cache.set(nome, c.toDataURL());
  }
  return cache.get(nome);
}
export const nomesDeIcones = () => Object.keys(ICONES);
