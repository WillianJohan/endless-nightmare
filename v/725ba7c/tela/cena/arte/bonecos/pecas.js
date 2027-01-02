// O desenho de cada peça do boneco sorteado; a lista delas, com a ordem que vale para sempre, é PARTES em nucleo/dados/skins.js.
// Corpo com o pé em (0, 0) e o pescoço em -62; a cabeça tem o próprio zero no pescoço e vai até -103.
import { K, T, bl, forma, oval, ov, svg } from '../traco.js';

const LINHA = '#fbeed6';
const OSSO = '#fffaf0';
// risco de grossura igual do começo ao fim
export function linha(g, pontos, w, c = K) {
  g.beginPath();
  pontos.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
  g.strokeStyle = c;
  g.lineWidth = w;
  g.lineCap = g.lineJoin = 'round';
  g.stroke();
}
const curva = (g, d, w, c = K) => svg(g, d, null, w, c);

// [pano, sombra do pano, miolo da orelha]
export const PELES = {
  creme: ['#f0cf98', '#c79663', '#d4837a'],
  laranja: ['#f08a3c', '#b8542a', '#43232c'],
  noite: ['#564b69', '#352c45', '#b0596a'],
  brejo: ['#93c65a', '#5a8f45', '#d9e39a'],
  ceu: ['#86acd0', '#547099', '#d19bab'],
  neve: ['#fbf0e2', '#cdb9bd', '#e59a98'],
  uva: ['#a07ad0', '#6b4a9c', '#f0a7c4'],
  menta: ['#7fd0bb', '#46907f', '#f6e3b8'],
  areia: ['#dcc3a0', '#a48462', '#c9776c'],
  cacau: ['#96684e', '#653f33', '#e0a384'],
  rosa: ['#eba6b4', '#b46a80', '#fbe3d8'],
};
// [roupa, sombra da roupa, enfeite]
export const ROUPAS = {
  tijolo: ['#b04a4c', '#7c2c3c', '#f4d9a6'],
  petroleo: ['#2f837a', '#1e5853', '#f2c14e'],
  marinho: ['#3f4f86', '#283258', '#ffdf6a'],
  musgo: ['#6d8a45', '#475f30', '#f6e6cd'],
  mostarda: ['#e3a73a', '#aa7224', '#7c2c3c'],
  ameixa: ['#7a4a86', '#50305c', '#f3b6c8'],
  coral: ['#ea7161', '#b04848', '#fff2dc'],
  cinza: ['#5a6070', '#3b3f4d', '#a6e34a'],
};
// [fora, dentro]: o botão do olho; o de dentro também é a cor da íris
export const BOTOES = {
  roxo: ['#3b2d4c', '#65507c'],
  ouro: ['#c98a2c', '#f0c040'],
  mar: ['#28607c', '#4c9cc0'],
  sangue: ['#7c2f3c', '#d2485e'],
  folha: ['#3d6b34', '#86bb55'],
};

const dois = (fn) => [-1, 1].map((s) => (g, pele, roupa) => fn(g, s, pele, roupa));
// `giro`: o ponto em volta do qual cada orelha balança
export const ORELHAS = {
  coelho: {
    giro: [[-31, -94], [32, -96]],
    pecas: [
      (g, [c1, , miolo]) => {
        forma(g, [[-46, -88], [-58, -140], [-40, -172], [-20, -142], [-14, -92]], c1);
        oval(g, -37, -134, 8, 25, miolo, -0.05);
      },
      (g, [, c2]) => forma(g, [[14, -94], [18, -138], [40, -158], [66, -142], [76, -112, 1], [50, -120], [46, -88]], c2),
    ],
  },
  gato: {
    giro: [[-37, -84], [42, -86]],
    pecas: [
      (g, [c1, , miolo]) => {
        forma(g, [[-60, -66], [-60, -142, 1], [-8, -98]], c1);
        forma(g, [[-50, -86], [-51, -120, 1], [-24, -98]], miolo);
      },
      (g, [, c2, miolo]) => {
        forma(g, [[14, -98], [64, -140, 1], [68, -64]], c2);
        forma(g, [[30, -98], [57, -120, 1], [59, -84]], miolo);
      },
    ],
  },
  urso: {
    giro: [[-36, -84], [46, -82]],
    pecas: [
      (g, [c1, , miolo]) => {
        oval(g, -44, -96, 25, 25, c1);
        oval(g, -44, -96, 13, 13, miolo);
      },
      (g, [, c2, miolo]) => {
        oval(g, 54, -94, 24, 24, c2);
        oval(g, 54, -94, 12, 12, miolo);
      },
    ],
  },
  rato: {
    giro: [[-42, -76], [50, -76]],
    pecas: dois((g, s, [c1, , miolo]) => {
      oval(g, s * 62 + 4, -96, 36, 36, c1);
      oval(g, s * 63 + 4, -96, 23, 23, miolo);
    }),
  },
  chifres: {
    giro: [[-34, -84], [42, -84]],
    pecas: dois((g, s) => {
      forma(g, [[s * 20 + 4, -92, 1], [s * 40 + 4, -124], [s * 34 + 4, -158, 1], [s * 66 + 4, -128], [s * 56 + 4, -76, 1]], '#f4e4c0');
      linha(g, [[s * 38 + 4, -108], [s * 56 + 4, -112]], 3, '#b59a6c');
    }),
  },
  sapo: {
    giro: [[-34, -84], [44, -84]],
    pecas: [(g, [c1]) => oval(g, -34, -98, 25, 23, c1), (g, [c1]) => oval(g, 44, -98, 24, 22, c1)],
  },
  ovelha: {
    giro: [[-50, -58], [58, -58]],
    pecas: dois((g, s, [c1]) => forma(g, [[s * 50 + 4, -74], [s * 100 + 4, -76], [s * 104 + 4, -52], [s * 58 + 4, -44]], c1)),
  },
  juba: {
    giro: [[4, -50]],
    pecas: [
      (g, [, c2], [pano]) => {
        for (let i = 0; i < 13; i++) {
          const a = (i / 13) * T;
          oval(g, 4 + Math.cos(a) * 66, -50 + Math.sin(a) * 56, 22, 22, i % 2 ? c2 : pano);
        }
      },
    ],
  },
};

// ---- o rosto. `jeito` é o que o olho faz: normal | piscar | bravo | medo | sono
const Y = -50;
function botao(g, x, [fora, miolo]) {
  oval(g, x, Y, 20, 22, K);
  oval(g, x, Y, 16.5, 18.5, fora);
  oval(g, x + 1, Y, 11, 12.5, miolo);
  linha(g, [[x - 6, Y - 7], [x + 6, Y + 7]], 4, LINHA);
  linha(g, [[x + 6, Y - 7], [x - 6, Y + 7]], 4, LINHA);
}
const costura = (g, x) => {
  linha(g, [[x - 10, Y - 10], [x + 10, Y + 10]], 6.5);
  linha(g, [[x + 10, Y - 10], [x - 10, Y + 10]], 6.5);
};
function olho(g, x, iris, jeito, pele) {
  if (jeito === 'piscar') return curva(g, `M${x - 16} ${Y - 2}Q${x} ${Y + 14} ${x + 16} ${Y - 2}`, 5);
  const pupila = jeito === 'medo' ? 0.5 : 1;
  const alto = jeito === 'medo' ? 1.14 : jeito === 'sono' ? 0.8 : 1;
  oval(g, x, Y, 17, 21.5 * alto + 3.5, K);
  g.save();
  oval(g, x, Y, 14, 21.5 * alto, OSSO);
  g.clip();
  oval(g, x + 4, Y + 3, 8.5 * pupila, 15 * pupila, iris);
  oval(g, x + 4, Y + 3, 4.5 * pupila, 9 * pupila, K);
  if (pupila === 1) oval(g, x + 1, Y - 4, 3.6, 4.8, '#fff');
  if (jeito === 'sono') {
    g.fillStyle = pele;
    g.fillRect(x - 30, Y - 40, 60, 38);
  }
  g.restore();
  if (jeito === 'sono') linha(g, [[x - 14, Y - 1], [x + 14, Y - 1]], 5);
}
// que olho vai de cada lado, e a cor da íris de quem tem uma
const DOIS_OLHOS = {
  classico: ['botao', 'olho', () => K],
  trocado: ['olho', 'botao', (b) => b[1]],
  botoes: ['botao', 'botao'],
  atento: ['olho', 'olho', (b) => b[1]],
  costurado: ['costura', 'olho', (b) => b[0]],
};
const LADOS = [-2, 46];
export function olhar(g, qual, cores, jeito, pele) {
  const [e, d, iris] = DOIS_OLHOS[qual];
  [e, d].forEach((tipo, i) => {
    const x = LADOS[i];
    if (tipo === 'botao') botao(g, x, cores);
    else if (tipo === 'costura') costura(g, x);
    else olho(g, x, iris(cores), jeito, pele);
    if (jeito === 'bravo') linha(g, [[x - 17, i ? Y - 16 : Y - 31], [x + 17, i ? Y - 31 : Y - 16]], 8);
    if (jeito === 'medo') linha(g, [[x - 13, Y - (i ? 38 : 32)], [x + 13, Y - (i ? 32 : 38)]], 5);
  });
}
// onde acende o olho de bicho no avesso: no que não é botão nem costura, se houver
export const olhoVivo = (qual) => [DOIS_OLHOS[qual][1] !== 'olho' && DOIS_OLHOS[qual][0] === 'olho' ? LADOS[0] : LADOS[1], Y + 1];
export const nariz = (g) => forma(g, [[17, -27], [31, -28], [24, -19]], K);

export const BOCAS = {
  cosida(g) {
    curva(g, 'M-10 -17Q18 -2 48 -18', 4.5);
    for (const [x, a, b] of [[2, -20, -5], [19, -16, -2], [35, -20, -6]]) linha(g, [[x, a], [x + 1, b]], 3);
  },
  gatinho: (g) => curva(g, 'M8 -17Q16 -4 25 -16Q34 -4 42 -17', 4),
  dentinho(g) {
    curva(g, 'M2 -18Q22 -8 44 -19', 4.5);
    forma(g, [[16, -13, 1], [27, -13, 1], [26, -2, 1], [17, -2, 1]], OSSO);
  },
  risada(g) {
    forma(g, [[0, -20, 1], [46, -21, 1], [38, -4], [22, 1], [8, -5]], K);
    forma(g, [[14, -5], [24, -9], [34, -5], [24, -1]], '#e0607a');
  },
  presas(g) {
    curva(g, 'M0 -16Q22 -8 46 -17', 4.5);
    forma(g, [[8, -14, 1], [17, -12, 1], [12, -2, 1]], OSSO);
    forma(g, [[30, -12, 1], [39, -14, 1], [35, -2, 1]], OSSO);
  },
};
// as duas bocas de luta, iguais para todos
export function bocaReta(g) {
  linha(g, [[-4, -8], [20, -12], [44, -9]], 4.5);
  for (const x of [6, 20, 33]) linha(g, [[x, -17], [x + 1, -4]], 3);
}
export function bocaGrito(g) {
  forma(g, [[12, -15], [26, -20], [40, -14], [38, 0], [24, 3], [13, -2]], '#4a1226');
  forma(g, [[18, -3], [27, -7], [35, -3], [26, 3]], '#e0566a');
}

export const MARCAS = {
  nenhuma() {},
  remendo(g, [pano]) {
    forma(g, [[-44, -112, 1], [-4, -112, 1], [-8, -78, 1], [-44, -74, 1]], pano);
    for (const [x, y] of [[-7, -90], [-9, -80]]) linha(g, [[x - 6, y], [x + 7, y - 1]], 3);
    for (const x of [-20, -34]) linha(g, [[x, -82], [x + 1, -69]], 3);
  },
  bochechas(g) {
    oval(g, -34, -22, 11, 7, '#e8857c');
    oval(g, 62, -22, 7, 7, '#e8857c');
  },
  focinho: (g) => forma(g, [[-34, 14], [-8, -24], [22, -32], [50, -26], [80, -34], [60, 20]], LINHA),
  sardas(g) {
    for (const [x, y] of [[-34, -30], [-26, -22], [-38, -18], [62, -28]]) oval(g, x, y, 3, 3, K);
  },
};
export const CHAPEUS = {
  gorro(g, [pano, , enfeite]) {
    forma(g, [[-62, -76], [-52, -112], [4, -134], [60, -112], [70, -76], [4, -88]], pano);
    forma(g, [[-68, -86], [4, -102], [76, -86], [74, -68], [4, -82], [-66, -68]], enfeite);
    oval(g, 4, -136, 15, 15, enfeite);
  },
  fone(g, [pano, , enfeite]) {
    const arco = 'M-60 -58C-66 -132 74 -134 70 -58';
    curva(g, arco, 15);
    curva(g, arco, 8, enfeite);
    oval(g, -60, -50, 16, 24, K);
    oval(g, -60, -50, 12, 20, pano);
    oval(g, 70, -50, 12, 23, K);
    oval(g, 70, -50, 8, 19, pano);
  },
  coroa(g) {
    forma(g, [[-34, -88, 1], [-42, -134, 1], [-16, -116, 1], [4, -144, 1], [24, -116, 1], [50, -134, 1], [44, -88, 1]], '#f2c14e');
    oval(g, 4, -106, 6, 7, '#d2485e');
    for (const x of [-22, 29]) oval(g, x, -103, 4, 5, '#4c9cc0');
  },
  flor(g) {
    for (let i = 0; i < 5; i++) oval(g, -40 + Math.cos(i * 1.257) * 12, -92 + Math.sin(i * 1.257) * 12, 10, 10, '#f3778a');
    oval(g, -40, -92, 7, 7, '#ffcf52');
  },
  cartola(g, [pano]) {
    forma(g, [[-32, -94, 1], [-36, -156, 1], [44, -158, 1], [40, -94, 1]], '#3a3148');
    forma(g, [[-33, -110, 1], [41, -110, 1], [40, -94, 1], [-32, -94, 1]], pano);
    forma(g, [[-60, -92], [4, -102], [68, -92], [60, -82], [4, -90], [-54, -80]], '#3a3148');
  },
  // de aba larga: só do amigo da estrada
  palha(g) {
    ov(g, 3, -90, 96, 17, '#e8c66a', 0);
    linha(g, [[-70, -88], [-40, -80], [4, -78], [50, -80], [78, -88]], 2.6, '#b8923e');
    forma(g, [[-46, -92, 1], [-38, -126], [-4, -140], [34, -130], [50, -92, 1], [2, -86]], '#f2d481');
    forma(g, [[-47, -104, 1], [2, -97], [49, -104, 1], [51, -91, 1], [2, -84], [-48, -91, 1]], '#c8432f');
  },
  laco(g, [pano, , enfeite]) {
    forma(g, [[4, -104, 1], [-28, -126], [-32, -90], [4, -100, 1], [38, -90], [36, -126]], pano);
    oval(g, 4, -104, 9, 10, enfeite);
  },
};
// [lã, sombra] da barba e do cabelo, pelo botão do olho
export const LAS = {
  roxo: ['#40364e', '#241c30'],
  ouro: ['#cf6a30', '#8f3f22'],
  mar: ['#f0eef2', '#b3adbf'],
  sangue: ['#7a4630', '#4a281e'],
  folha: ['#e6bd64', '#a87f35'],
};
const fios = (g, l, cor) => l.forEach((p) => linha(g, p, 2.8, cor));
const trancar = (g, x, y, n, r, [la, sombra]) => {
  for (let i = 0; i < n; i++) {
    ov(g, x + (i % 2 ? 2 : -2), y + i * r * 1.5, r, r * 0.95, la, 2.6);
    linha(g, [[x - r * 0.4, y + i * r * 1.5 - 2], [x + r * 0.4, y + i * r * 1.5 + 3]], 2.2, sombra);
  }
  ov(g, x, y + n * r * 1.5 - r * 0.3, r * 0.7, 4.5, '#e8b64c', 2.4);
};
// embaixo da boca, para o rosto continuar mudando de jeito
export const BARBAS = {
  cheia(g, la) {
    bl(g, [[-60, -36, 1], [-44, -18], [-14, -3], [22, 4], [54, -4], [70, -36, 1], [70, 4], [46, 36], [8, 46], [-32, 34], [-56, 4]], la[0], 3);
    fios(g, [[[-36, 4], [-28, 22]], [[-6, 14], [-2, 32]], [[24, 14], [22, 32]], [[50, 6], [42, 22]]], la[1]);
  },
  trancada(g, la) {
    bl(g, [[-60, -36, 1], [-44, -18], [-14, -3], [22, 4], [54, -4], [70, -36, 1], [68, 6], [42, 30], [8, 34], [-30, 28], [-56, 4]], la[0], 3);
    fios(g, [[[-38, 2], [-30, 16]], [[-4, 12], [-2, 24]], [[30, 12], [28, 22]]], la[1]);
    for (const x of [-18, 26]) trancar(g, x, 32, 2, 10, la);
  },
  longa(g, la) {
    bl(g, [[-56, -30, 1], [-40, -14], [-12, -3], [22, 4], [52, -4], [66, -30, 1], [62, 6], [42, 36], [26, 56], [4, 74, 1], [-10, 52], [-34, 28], [-54, 2]], la[0], 3);
    fios(g, [[[-32, 6], [-18, 28]], [[2, 12], [4, 50]], [[34, 10], [24, 34]]], la[1]);
  },
  bigode(g, la) {
    bl(g, [[24, -18], [2, -20], [-22, -8], [-36, -14, 1], [-26, 4], [4, 2], [24, -8], [44, 0], [66, 0], [76, -16, 1], [60, -10], [44, -20]], la[0], 2.6);
  },
  cavanhaque(g, la) {
    bl(g, [[4, 0, 1], [24, 4], [42, -1, 1], [38, 16], [24, 32, 1], [10, 18]], la[0], 2.6);
    fios(g, [[[24, 10], [24, 20]]], la[1]);
  },
};
const TOPO = [[-66, -52, 1], [-64, -82], [-34, -106], [14, -110], [58, -92], [74, -54, 1], [58, -76], [40, -84], [22, -78], [4, -86], [-16, -78], [-34, -80], [-50, -66]];
const topo = (g, la) => {
  bl(g, TOPO, la[0], 3);
  fios(g, [[[-40, -92], [-30, -86]], [[-6, -102], [-4, -92]], [[30, -100], [28, -90]]], la[1]);
};
const nucaDeLa = (g, la) => {
  bl(g, [[-66, -44], [-62, -80], [-32, -106], [14, -110], [58, -92], [73, -50], [62, -14], [30, -4], [-22, -4], [-56, -16]], la[0], 3);
  fios(g, [[[-34, -70], [-30, -24]], [[2, -80], [2, -20]], [[36, -72], [34, -24]]], la[1]);
};
export const CABELOS = {
  franja: (g, la, costas) => (costas ? nucaDeLa : topo)(g, la),
  cachos(g, la, costas) {
    if (costas) nucaDeLa(g, la);
    const l = costas ? [[-56, -30], [-60, -62], [-40, -90], [-4, -104], [34, -98], [62, -70], [66, -34], [40, -10], [2, -6], [-34, -12]] : [[-62, -54], [-54, -80], [-30, -98], [0, -106], [30, -102], [56, -86], [72, -58]];
    for (const [x, y] of l) {
      ov(g, x, y, 17, 16, la[0], 3);
      linha(g, [[x - 6, y - 2], [x + 2, y + 5]], 2.6, la[1]);
    }
  },
  coque(g, la, costas) {
    ov(g, 4, -122, 22, 20, la[0], 3);
    fios(g, [[[-6, -126], [6, -118]], [[4, -132], [14, -124]]], la[1]);
    (costas ? nucaDeLa : topo)(g, la);
    linha(g, [[-10, -107], [18, -108]], 7, '#d2485e');
  },
  trancas(g, la, costas) {
    (costas ? nucaDeLa : topo)(g, la);
    for (const x of [-64, 74]) trancar(g, x, -36, 4, 10, la);
  },
  moicano(g, la, costas) {
    if (costas) return bl(g, [[-14, -4], [-20, -60], [-18, -120], [4, -146, 1], [26, -118], [24, -60], [18, -4]], la[0], 3);
    bl(g, [[-22, -84, 1], [-52, -112, 1], [-26, -112], [-24, -140, 1], [2, -120], [22, -146, 1], [28, -118], [56, -124, 1], [38, -84, 1], [8, -76]], la[0], 3);
    fios(g, [[[-8, -104], [-4, -90]], [[16, -108], [14, -92]]], la[1]);
  },
};
// o que se nota em quem chega de noite, no rosto dos dois: a pessoa perdida e o vampiro (nucleo/dados/vampiro.js)
export const TONS = {
  // sem cor no rosto e com olheira fria
  palido: {
    antes(g) {
      g.save();
      g.globalAlpha = 0.5;
      oval(g, 20, -36, 46, 32, '#dfe3ee');
      for (const x of LADOS) oval(g, x, -42, 24, 26, '#8f8aa8');
      g.restore();
    },
    mao: '#dcdde4',
  },
  // um brilho vermelho no olho e a ponta de um dente
  rubro: {
    depois(g, r) {
      if (r !== 'piscar' && r !== 'sono') for (const x of LADOS) oval(g, x + 1, Y + 1, 4, 5, '#ff3a4a');
      if (r !== 'grito' && r !== 'dor') bl(g, [[28, -13, 1], [36, -14, 1], [32, -2, 1]], '#fff6e8', 1.6);
    },
  },
};
// na roupa; `costas` é o boneco visto por trás
export const DETALHES = {
  liso() {},
  listras(g, [, , enfeite]) {
    for (const y of [-52, -36, -20]) curva(g, `M-36 ${y}Q0 ${y + 9} 38 ${y}`, 6, enfeite);
  },
  botoes(g, [, sombra, enfeite], costas) {
    if (costas) return;
    linha(g, [[4, -66], [5, -8]], 3, sombra);
    for (const y of [-48, -32]) oval(g, 4, y, 4.5, 4.5, enfeite);
  },
  bolso(g, [, sombra, enfeite], costas) {
    if (costas) return;
    forma(g, [[-12, -36, 1], [22, -36, 1], [19, -14], [-9, -14]], enfeite);
    linha(g, [[-8, -30], [18, -30]], 2.5, sombra);
  },
  estrela(g, [, , enfeite], costas) {
    if (costas) return;
    const pontas = [[4, -54], [9, -42], [22, -41], [12, -32], [16, -19], [4, -26], [-8, -19], [-4, -32], [-14, -41], [-1, -42]];
    forma(g, pontas.map((p) => [...p, 1]), enfeite);
  },
};
export const PESCOCOS = {
  nenhum() {},
  cachecol(g, [, sombra, enfeite], costas) {
    if (!costas) forma(g, [[14, -54, 1], [31, -56, 1], [36, -20, 1], [27, -26, 1], [18, -18, 1]], sombra);
    forma(g, [[-30, -68], [0, -58], [34, -68], [38, -54], [6, -44], [-32, -54]], enfeite);
  },
  gravata(g, [, sombra, enfeite], costas) {
    if (costas) return;
    forma(g, [[4, -58, 1], [-18, -68], [-18, -48], [4, -56, 1], [26, -48], [26, -68]], enfeite);
    oval(g, 4, -57, 5, 6, sombra);
  },
};
export const CAUDAS = {
  gato: (g, [c1]) => curva(g, 'M-18 -20C-70 -8 -98 -40 -74 -84', 15, c1),
  raposa(g, [c1]) {
    forma(g, [[-20, -26], [-58, -6], [-94, -28], [-100, -76, 1], [-70, -58], [-34, -50]], c1);
    forma(g, [[-100, -76, 1], [-72, -58], [-78, -40], [-96, -44]], LINHA);
  },
  pompom: (g, [, c2]) => oval(g, -40, -20, 15, 15, c2),
};
