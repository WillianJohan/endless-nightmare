// Os doze bonecos de pano e o sorteado, no traço de min.js. Serve à interface e à cena nova: `desenharBoneco` pinta no canvas recebido,
// com os pés em (0, 0); o boneco vai de y = -260 (chapéu) a 0 e de x = -110 a 130.
import { K, comContorno, dentro, forma, oval, risco } from './traco.js';
import { ehSorteado, skinValida } from '../../../nucleo/dados/skins.js';
import { DESENHOS } from '../../cena/arte/registro.js';
import { partesDoSorteado } from '../../cena/arte/bonecos/sorteado.js';

const T = Math.PI * 2;
const CAB = [[-64, -40], [-60, -78], [-30, -100], [14, -103], [54, -86], [70, -50], [60, -14], [28, 4], [-22, 4], [-54, -10]];
const CORPO = [[-22, -72, 1], [-37, -28], [-34, -12], [0, -7], [36, -12], [35, -30], [24, -72, 1]];
const par = (fn) => [-1, 1].forEach(fn);
const bolas = (g, l, r, f) => l.forEach(([x, y]) => oval(g, x, y, r, r, f));

function botao(g, x, y, fora, dentroCor, r = 1) {
  oval(g, x, y, 20 * r, 22 * r, K);
  oval(g, x, y, 16.5 * r, 18.5 * r, fora);
  oval(g, x + 1, y, 11 * r, 12.5 * r, dentroCor);
  risco(g, [[x - 7 * r, y - 7 * r], [x + 5 * r, y + 7 * r]], 3 * r, '#fbeed6');
  risco(g, [[x + 5 * r, y - 7 * r], [x - 7 * r, y + 7 * r]], 3 * r, '#fbeed6');
}
function olho(g, x, y, iris = K, a = 14, pisca = false) {
  if (pisca) return risco(g, [[x - a, y], [x, y + 4], [x + a, y]], 3.4);
  oval(g, x, y, a + 3, 26, K);
  oval(g, x, y, a, 22, '#fffaf0');
  oval(g, x + 4, y + 3, 8, 15, iris);
  if (iris !== K) oval(g, x + 4, y + 3, 4, 9, K);
  oval(g, x + 1, y - 4, 3.4, 4.6, '#fff');
}
function bocaCosida(g, cor = K, y = -11) {
  risco(g, [[-12, y - 5], [18, y + 6], [48, y - 6]], 3.2, cor);
  for (const [x, a, b] of [[-1, -5, 8], [15, -3, 7], [31, -2, 7]]) risco(g, [[x, y + a], [x, y + b]], 2, cor);
}
const nariz = (g, cor = K) => forma(g, [[18, -26], [31, -27], [25, -18]], cor);
function cachecol(g, c, c2) {
  forma(g, [[-30, -68], [0, -58], [34, -68], [38, -54], [6, -44], [-32, -54]], c);
  forma(g, [[14, -54, 1], [30, -56, 1], [34, -22, 1], [27, -28, 1], [20, -20, 1]], c2);
  risco(g, [[-30, -54], [2, -45], [37, -54]], 2);
}

// c1 pelo ou pano, c2 a sombra dele, roupa e r2 a sombra da roupa
const FICHA = {
  remendo: {
    c1: '#ecc68b',
    c2: '#c08c5c',
    roupa: '#a9474a',
    r2: '#7a2c3c',
    orelhas(g, f) {
      dentro(g, [[-46, -88], [-56, -136], [-38, -160], [-20, -138], [-16, -92]], f.c1, () => oval(g, -36, -126, 8, 22, '#cf7f74', -0.05));
      forma(g, [[14, -94], [18, -134], [40, -152], [62, -138], [72, -112, 1], [50, -118], [46, -88]], f.c2);
    },
    cara(g) {
      forma(g, [[-40, -120, 1], [-2, -120, 1], [-6, -76, 1], [-40, -72, 1]], '#a9474a');
    },
    rosto(g, pisca) {
      for (const [x, y, a] of [[-5, -92, 1], [-7, -80, 1], [-18, -74, 0], [-32, -73, 0]])
        risco(g, a ? [[x - 6, y], [x + 7, y - 1]] : [[x, y - 6], [x + 1, y + 7]], 2);
      botao(g, -2, -50, '#3b2d4c', '#5d4a72');
      olho(g, 45, -50, K, 14, pisca);
      nariz(g);
      bocaCosida(g);
    },
  },
  breu: {
    c1: '#4a4159',
    c2: '#2e2739',
    roupa: '#3b3349',
    r2: '#282134',
    mao: '#e9dcc8',
    atras(g) {
      risco(g, [[-18, -20], [-70, -14], [-86, -46], [-70, -82]], 16);
      risco(g, [[-18, -20], [-70, -14], [-86, -46], [-70, -82]], 11, '#4a4159');
    },
    orelhas(g, f) {
      par((s) => {
        forma(g, [[s * 16 + 4, -96, 1], [s * 58 + 4, -156, 1], [s * 66 + 4, -70, 1]], f.c1);
        forma(g, [[s * 28 + 4, -96, 1], [s * 53 + 4, -133, 1], [s * 56 + 4, -84, 1]], '#b0596a');
      });
    },
    sobreCorpo(g) {
      cachecol(g, '#7a4fa3', '#573378');
    },
    rosto(g, pisca) {
      botao(g, -2, -50, '#e8b64c', '#f0c040');
      olho(g, 45, -50, '#e8b64c', 14, pisca);
      nariz(g, '#d97b85');
      risco(g, [[10, -13], [18, -7], [26, -14]], 2.6, '#e9dcc8');
      risco(g, [[26, -14], [34, -7], [42, -13]], 2.6, '#e9dcc8');
      for (const [x, y, x2, y2] of [[-36, -22, -76, -30], [-36, -12, -74, -8], [60, -22, 92, -32], [60, -12, 90, -10]])
        risco(g, [[x, y], [x2, y2]], 2, '#e9dcc8');
    },
  },
  ferrugem: {
    c1: '#ee7a35',
    c2: '#b04a28',
    roupa: '#2f7a72',
    r2: '#1f5452',
    mao: '#43232c',
    atras(g, f) {
      dentro(g, [[-20, -26], [-58, -8], [-92, -30], [-98, -72, 1], [-70, -56], [-34, -50]], f.c1, () =>
        forma(g, [[-110, -100], [-70, -90], [-66, -48], [-100, -20]], '#fbeed6'),
      );
    },
    orelhas(g, f) {
      forma(g, [[-60, -70], [-60, -138, 1], [-14, -96]], f.c1);
      forma(g, [[-50, -86], [-52, -118, 1], [-28, -96]], '#43232c');
      forma(g, [[20, -98], [58, -136, 1], [64, -70]], f.c2);
    },
    cara(g) {
      forma(g, [[-30, 14], [-6, -22], [24, -30, 1], [48, -26], [80, -34], [60, 20]], '#fbeed6');
    },
    sobreCorpo(g) {
      cachecol(g, '#3f8a80', '#2c655e');
    },
    rosto(g, pisca) {
      botao(g, -2, -50, '#e8b64c', '#c98a2c');
      olho(g, 45, -50, K, 14, pisca);
      nariz(g);
      bocaCosida(g);
    },
  },
  novelo: {
    c1: '#5a4658',
    c2: '#3d2e3e',
    roupa: '#f0e6d4',
    r2: '#c9b9a8',
    orelhas(g, f) {
      par((s) => forma(g, [[s * 50 + 4, -72], [s * 102 + 4, -74], [s * 104 + 4, -54], [s * 60 + 4, -42]], f.c1));
    },
    sobre(g) {
      const l = [[-42, -86], [-20, -102], [6, -110], [34, -103], [54, -88], [-8, -92], [22, -92]];
      bolas(g, l, 23, K);
      bolas(g, l, 20, '#f0e6d4');
      for (const [x, y] of [[-36, -88], [2, -106], [36, -92]]) risco(g, [[x, y], [x + 8, y - 7], [x + 14, y + 1]], 2, '#b8a593');
    },
    sobreCorpo(g) {
      for (const [x, y] of [[-24, -50], [2, -36], [-16, -22], [18, -54]])
        risco(g, [[x, y], [x + 7, y - 7], [x + 13, y]], 2, '#b8a593');
    },
    rosto(g, pisca) {
      botao(g, -2, -50, '#e3d8c4', '#f8f0e0');
      risco(g, [[-9, -57], [3, -43]], 3, '#4a3a48');
      risco(g, [[3, -57], [-9, -43]], 3, '#4a3a48');
      olho(g, 45, -50, K, 14, pisca);
      nariz(g, '#d99a94');
      bocaCosida(g, '#e6d8c4');
    },
  },
  brejeiro: {
    c1: '#8fc154',
    c2: '#568a42',
    roupa: '#a5523a',
    r2: '#743328',
    olhoAlto: true,
    orelhas(g, f) {
      oval(g, -30, -92, 27, 25, f.c1);
      oval(g, 38, -92, 25, 24, f.c1);
    },
    cara(g) {
      forma(g, [[-50, 20], [-20, -8], [40, -12], [80, -20], [50, 20]], '#d9e39a');
    },
    sobreCorpo(g) {
      forma(g, [[2, -72, 1], [16, -72, 1], [14, -9, 1], [2, -9, 1]], '#d8c49a');
      bolas(g, [[9, -52], [8, -32]], 3.4, K);
    },
    rosto(g, pisca) {
      botao(g, -24, -88, '#3b2d4c', '#e8b64c');
      olho(g, 42, -88, K, 14, pisca);
      bolas(g, [[16, -48], [30, -49]], 3, K);
      risco(g, [[-30, -22], [10, -4], [56, -24]], 3.4);
      for (const x of [-10, 12, 34]) risco(g, [[x, -18], [x + 1, -4]], 2);
    },
  },
  palha: {
    c1: '#e2c48a',
    c2: '#b0915c',
    roupa: '#9a4238',
    r2: '#6a2a30',
    mao: '#e8c65a',
    perna: '#46526b',
    orelhas(g) {
      par((s) => {
        for (const [x, y] of [[92, -58], [96, -40], [88, -24]]) risco(g, [[s * 46 + 4, -52], [s * x + 4, y]], 5, '#e8c65a');
      });
    },
    sobreCorpo(g) {
      for (const y of [-52, -30]) risco(g, [[-30, y], [0, y + 5], [32, y]], 3, '#c9695a');
      for (const x of [-14, 12]) risco(g, [[x, -68], [x - 2, -12]], 3, '#5e2830');
      par((s) => risco(g, [[s * 34, -34], [s * 52, -22]], 4, '#e8c65a'));
    },
    sobre(g) {
      forma(g, [[-84, -78], [-30, -96], [40, -98], [92, -84], [76, -70], [4, -76], [-66, -68]], '#7a5636');
      forma(g, [[-44, -88], [-32, -130], [8, -164, 1], [26, -126], [50, -90], [2, -84]], '#8a6440');
      risco(g, [[-42, -94], [2, -100], [46, -96]], 6, '#a83f3a');
      risco(g, [[4, -142], [20, -130]], 2);
    },
    rosto(g, pisca) {
      botao(g, -2, -44, '#3b2d4c', '#5d4a72', 0.95);
      olho(g, 45, -44, '#7c2f3c', 13, pisca);
      forma(g, [[14, -24, 1], [34, -26, 1], [25, -12, 1]], '#d9703a');
      bocaCosida(g, K, -5);
    },
  },
  lilica: {
    c1: '#f2d2b0',
    c2: '#cf9f83',
    roupa: '#d86f8a',
    r2: '#a54a68',
    perna: '#f0e6d4',
    orelhas(g) {
      par((s) => {
        bolas(g, [[s * 68 + 4, -48], [s * 76 + 4, -28], [s * 72 + 4, -8]], 18, K);
        bolas(g, [[s * 68 + 4, -48], [s * 76 + 4, -28], [s * 72 + 4, -8]], 15, '#8d3f38');
        forma(g, [[s * 60 + 4, 2, 1], [s * 86 + 4, 4, 1], [s * 82 + 4, 14, 1], [s * 62 + 4, 12, 1]], '#e8b64c');
      });
    },
    sobreCorpo(g) {
      forma(g, [[-28, -70], [0, -56], [32, -70], [4, -72]], '#f6e6cd');
    },
    sobre(g) {
      forma(g, [[-68, -40], [-70, -84], [-36, -108], [14, -114], [58, -98], [76, -54], [58, -74], [30, -84], [6, -70], [-40, -68]],
        '#8d3f38');
      risco(g, [[-50, -82], [-24, -102], [4, -106]], 2.4, '#c2685a');
      risco(g, [[-20, -76], [4, -94], [30, -96]], 2.4, '#c2685a');
    },
    rosto(g, pisca) {
      botao(g, -2, -44, '#35506a', '#46617e', 0.92);
      olho(g, 45, -44, '#46617e', 13, pisca);
      oval(g, -30, -22, 11, 7, '#e0847c');
      oval(g, 60, -24, 8, 7, '#e0847c');
      risco(g, [[10, -15], [22, -6], [36, -16]], 3);
      for (const x of [18, 28]) risco(g, [[x, -13], [x, -3]], 1.8);
    },
  },
  moranga: {
    c1: '#ec8f2e',
    c2: '#b4561f',
    roupa: '#55693c',
    r2: '#39492b',
    perna: '#2f3f2b',
    cara(g) {
      for (const [x, d] of [[-30, -26], [6, 0], [42, 24]]) risco(g, [[x, -106], [x + d, -50], [x, 8]], 3, '#b4561f');
    },
    sobreCorpo(g) {
      cachecol(g, '#6d8a45', '#567236');
    },
    sobre(g) {
      forma(g, [[-4, -98, 1], [-6, -118], [-20, -128, 1], [-2, -140, 1], [14, -124], [16, -98, 1]], '#6d8a45');
      forma(g, [[14, -106, 1], [40, -130], [70, -118, 1], [40, -104]], '#86a852');
      risco(g, [[22, -108], [44, -118], [60, -118]], 1.8);
    },
    rosto(g, pisca) {
      botao(g, -4, -50, '#3b2d4c', '#5d4a72');
      if (pisca) risco(g, [[32, -48], [60, -48]], 4);
      else {
        forma(g, [[28, -34, 1], [46, -76, 1], [62, -34, 1]], K);
        oval(g, 46, -46, 5, 8, '#ffdf6a');
      }
      forma(
        g,
        [[-18, -20, 1], [-4, -12, 1], [4, -20, 1], [16, -10, 1], [28, -20, 1], [40, -10, 1], [56, -22, 1], [40, 0], [4, 1]],
        K,
      );
    },
  },
  ossinho: {
    c1: '#f6eede',
    c2: '#b9aebb',
    roupa: '#4b3a6e',
    r2: '#30244c',
    mao: '#f6eede',
    perna: '#d8cfc4',
    sobreCorpo(g) {
      risco(g, [[4, -68], [4, -16]], 3.4, '#ece3d2');
      for (const y of [-54, -40, -26]) risco(g, [[-20, y - 4], [4, y + 3], [28, y - 4]], 3.2, '#ece3d2');
    },
    sobre(g) {
      risco(g, [[-14, -100], [-20, -84], [-8, -78], [-14, -64]], 2.6);
      for (let i = 0; i < 5; i++) oval(g, -44 + Math.cos((i / 5) * T) * 10, -84 + Math.sin((i / 5) * T) * 10, 8, 8, '#e0465a');
      oval(g, -44, -84, 6, 6, '#ffcf52');
    },
    rosto(g, pisca) {
      for (const [x, a] of [[0, 19], [45, 16]]) {
        oval(g, x, -48, a, 24, K);
        if (!pisca) oval(g, x + 5, -46, 7, 9, '#7af0dc');
      }
      forma(g, [[18, -18, 1], [24, -30, 1], [30, -18, 1], [24, -22, 1]], K);
      risco(g, [[-6, -7], [20, -13], [44, -8]], 3.2);
      for (const x of [4, 18, 32]) risco(g, [[x, -17], [x + 1, -4]], 2);
    },
  },
  pio: {
    c1: '#96765f',
    c2: '#6a5044',
    roupa: '#8a6c58',
    r2: '#5e463e',
    mao: '#5e463e',
    perna: '#e0a03c',
    orelhas(g, f) {
      forma(g, [[-58, -68, 1], [-70, -140, 1], [-14, -96, 1]], f.c1);
      forma(g, [[20, -98, 1], [76, -134, 1], [66, -62, 1]], f.c2);
    },
    cara(g) {
      oval(g, -2, -50, 33, 36, '#ecd9b8');
      oval(g, 45, -50, 29, 34, '#ecd9b8');
    },
    sobreCorpo(g) {
      oval(g, 6, -38, 22, 28, '#ecd9b8');
      for (const [x, y] of [[-6, -48], [12, -46], [0, -32], [16, -30]])
        risco(g, [[x - 6, y], [x, y + 6], [x + 6, y]], 2, '#8a6c58');
    },
    rosto(g, pisca) {
      botao(g, -2, -50, '#e8b64c', '#3b2d4c');
      if (pisca) risco(g, [[30, -50], [46, -46], [60, -50]], 3.4);
      else {
        oval(g, 45, -50, 20, 22, K);
        oval(g, 45, -50, 16.5, 18.5, '#e8b64c');
        oval(g, 48, -48, 7, 9, K);
        oval(g, 45, -52, 3, 3.6, '#fff');
      }
      forma(g, [[12, -34, 1], [34, -35, 1], [24, -10, 1]], '#e0a03c');
    },
  },
  rubi: {
    c1: '#fbeee0',
    c2: '#d6b8b0',
    roupa: '#c0303a',
    r2: '#80202a',
    mao: '#fbeee0',
    perna: '#fbeee0',
    orelhas(g) {
      dentro(g, [[-42, -92], [-56, -150], [-40, -180], [-22, -154], [-14, -98]], '#fbeee0',
        () => oval(g, -36, -144, 8, 24, '#e08f8a', -0.1));
      forma(g, [[14, -96], [20, -140], [40, -164], [78, -144, 1], [54, -140], [46, -90]], '#e8dcd0');
      forma(g, [[-84, -30], [-76, -82], [-40, -112], [10, -120], [58, -108], [86, -68], [84, -24], [62, 6], [-58, 6]], '#c0303a');
    },
    cara(g) {
      forma(g, [[-90, -110, 1], [90, -110, 1], [90, -40, 1], [56, -78], [6, -88], [-44, -74], [-70, -30, 1], [-90, -30, 1]], '#c0303a');
    },
    sobreCorpo(g) {
      risco(g, [[4, -60], [5, -12]], 2.6, '#80202a');
      forma(g, [[-8, -70], [16, -70], [9, -58], [-1, -58]], '#f0b94a');
    },
    rosto(g, pisca) {
      botao(g, -2, -44, '#7c2f3c', '#c2445a', 0.95);
      olho(g, 45, -44, K, 13, pisca);
      nariz(g, '#d9707a');
      bocaCosida(g);
    },
  },
  astro: {
    c1: '#7a9abc',
    c2: '#4f6a92',
    roupa: '#36446e',
    r2: '#242d50',
    orelhas(g, f) {
      par((s) => {
        forma(g, [[s * 40 + 4, -86], [s * 106 + 4, -100], [s * 116 + 4, -48], [s * 84 + 4, -14], [s * 50 + 4, -28]], f.c1);
        forma(g, [[s * 66 + 4, -72], [s * 98 + 4, -80], [s * 102 + 4, -48], [s * 80 + 4, -30]], '#c98f9c');
      });
    },
    sobreCorpo(g) {
      for (const [x, y] of [[-18, -48], [18, -38], [-8, -20]]) {
        forma(g, [[x, y - 9, 1], [x + 3, y - 2, 1], [x + 9, y - 2, 1], [x + 4, y + 2, 1], [x + 6, y + 9, 1], [x, y + 5, 1],
          [x - 6, y + 9, 1], [x - 4, y + 2, 1], [x - 9, y - 2, 1], [x - 3, y - 2, 1]], '#ffdf6a');
      }
    },
    sobre(g) {
      forma(g, [[-36, -92, 1], [-20, -138], [34, -166, 1], [28, -134], [46, -94, 1], [6, -102]], '#36446e');
      oval(g, 36, -166, 11, 11, K);
      oval(g, 36, -166, 8, 8, '#ffdf6a');
    },
    rosto(g, pisca) {
      botao(g, -6, -52, '#3b2d4c', '#5d4a72', 0.92);
      olho(g, 49, -52, '#e8b64c', 13, pisca);
      risco(g, [[22, -46], [22, -20], [14, -2], [28, 8], [38, -2]], 10);
      risco(g, [[22, -46], [22, -20], [14, -2], [28, 8], [37, -2]], 7, '#7a9abc');
      for (const y of [-30, -16]) risco(g, [[16, y], [28, y + 1]], 2);
    },
  },
};

// a ficha do sorteado, com as mesmas partes que ele tem no mundo
function fichaDoSorteado(codigo) {
  const { partes: p, veste, mao, perna, manga } = partesDoSorteado(codigo);
  return {
    r2: manga,
    mao,
    perna,
    atras: (g) => p.rabo?.(g),
    corpo: p.corpo,
    orelhas: (g) => [p.orelha0, p.orelha1].forEach((fn) => fn?.(g)),
    cabeca: p.cabeca,
    rosto: (g, pisca) => p[pisca ? 'rosto_piscar' : 'rosto_normal'](g),
    chapeu: p.chapeu,
    barba: p.barba,
    cabelo: p.cabelo,
    veste,
  };
}

// `veste`: { mochila, capa, corpo, cabeca, pes } com o nome do item; o desenho é o mesmo que o boneco usa no mundo
export function desenharBoneco(g, skin, { pisca = false, veste: usa = {} } = {}) {
  const id = skinValida(skin);
  const f = FICHA[id] ?? fichaDoSorteado(id);
  const veste = { ...f.veste, ...Object.fromEntries(Object.entries(usa).filter(([, i]) => i)) };
  // cada roupa pinta no seu canto: o que ela desloca (a mochila faz isso) não pode sobrar para o resto do boneco
  const poe = (lugar, parte = '') => {
    g.save();
    DESENHOS.get(`veste.${veste[lugar]}${parte}`)?.fn(g);
    g.restore();
  };
  // o que se segura: o mesmo desenho da cena, inclinado para fora do corpo; o escudo fica de frente
  const segura = (i, x, y, gira) => {
    const d = i && DESENHOS.get(`arma.${i}`);
    if (!d) return;
    g.save();
    g.translate(x, y);
    g.rotate(gira);
    d.fn(g);
    g.restore();
  };
  poe('capa', '.atras');
  poe('mochila');
  f.atras?.(g, f);
  for (const x of [-15, 17]) forma(g, [[x - 9, -22, 1], [x - 10, -2], [x, 3], [x + 13, -1], [x + 9, -22, 1]], f.perna ?? f.c2);
  for (const x of [-15, 17]) {
    g.save();
    g.translate(x, 0);
    poe('pes');
    g.restore();
  }
  risco(g, [[-18, -60], [-30, -44], [-36, -30]], 8, f.r2);
  oval(g, -38, -28, 9.5, 9.5, f.mao ?? f.c1);
  if (f.corpo) f.corpo(g);
  else dentro(g, CORPO, f.roupa, () => forma(g, [[-50, -80], [-16, -76], [-14, -30], [8, 0], [-50, 4]], f.r2));
  f.sobreCorpo?.(g, f);
  poe('corpo');
  poe('capa');
  if (veste.esquerda) segura(veste.esquerda, -38, -28, /^escudo/.test(veste.esquerda) ? 0 : -0.5);
  segura(veste.mao, 39, -30, 0.5);
  risco(g, [[20, -60], [34, -46], [38, -32]], 8, f.r2);
  oval(g, 39, -30, 9.5, 9.5, f.mao ?? f.c1);
  g.save();
  g.translate(2, -62);
  f.orelhas?.(g, f);
  if (f.cabeca) f.cabeca(g);
  else dentro(g, CAB, f.c1, () => {
    forma(g, [[-80, -80], [-56, -76], [-46, -32], [-8, 0], [10, 12], [-80, 20]], f.c2);
    f.cara?.(g, f);
  });
  f.sobre?.(g, f);
  f.rosto(g, pisca);
  f.barba?.(g);
  if (!veste.cabeca || veste.cabeca === 'lenco') f.cabelo?.(g);
  if (!veste.cabeca) f.chapeu?.(g);
  poe('cabeca');
  g.restore();
}

const cache = new Map();
const LEMBRA = 48; // retratos de sorteado guardados: quem sorteia sem parar não enche a memória
const sorteados = [];
// Imagem pronta, com contorno: o corpo inteiro ou só o rosto. Devolve um endereço data: para usar num <img>.
export function retratoBoneco(skin, lado = 256, rosto = false, pisca = false, veste = {}) {
  const chave = `${skin}|${lado}|${rosto}|${pisca}|${Object.values(veste)}`;
  if (!cache.has(chave)) {
    const e = lado / (rosto ? 172 : veste.cabeca ? 300 : veste.pes ? 268 : 262); // chapéu pede espaço em cima; bota, embaixo
    const c = comContorno(lado, lado, lado / 2 - 3 * e, rosto ? lado * 0.5 + 112 * e : lado - (veste.pes ? 15 : 10) * e, e, e * 4.6, (g) =>
      desenharBoneco(g, skin, { pisca, veste }),
    );
    cache.set(chave, c.toDataURL());
    if (ehSorteado(skin) && sorteados.push(chave) > LEMBRA) cache.delete(sorteados.shift());
  }
  return cache.get(chave);
}
