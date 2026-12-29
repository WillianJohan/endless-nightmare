// Os monstrões da noite: o goblin gigante, o duende comprido, o ogro, o cogumelo podre e a mariposa. Cada um tem silhueta própria, em
// BREU, com a cara, a goela e a costura em BRASA. Do monstrinho do dia sobra um sinal: a orelha, o gorro, o chapéu, a asa.
import { dentroDe } from '../traco.js';
import { bicho } from './registro.js';
import { emPe } from './povo.js';
import { bl, pol, ov, risco, oval, forma } from './comum.js';
import { BRASA, BREU, olhoBrasa, rachadura, presas, goela, pontos } from './comum.js';

const { pano: P, sombra: S } = BREU;

// ---- goblin gigante: corcunda, a cabeça baixa na frente do corpo e um queixo maior que ela. As orelhas rasgaram
emPe('goblin', {
  avesso: true, e: 1.12, alto: 172, contorno: 8, peso: 0.7, passada: 7, quadril: -40, ombro: -100, abre: 26, perna: 19, pe: S, pele: P, sombra: S, grosso: 19, pescoco: [0, -112], mao: [56, 44],
  tronco: (g) => {
    for (const l of [[[-64, -106], [-92, -116], [-62, -126]], [[-58, -132], [-80, -158], [-38, -148]], [[-34, -146], [-34, -180], [-8, -146]]]) pol(g, l, BREU.osso, 2.6);
    dentroDe(g, [[-30, -30], [-46, -68], [-70, -104], [-58, -142], [-22, -154], [22, -130], [48, -100], [42, -62], [32, -30], [0, -22]], P, () =>
      forma(g, [[-100, -90], [-52, -96], [-24, -28], [-70, -10]], S));
    // o colete que não fecha mais, preso por pontos acesos
    bl(g, [[-52, -138, 1], [-30, -148], [-20, -104], [-10, -58, 1], [-20, -40], [-32, -36, 1], [-44, -72]], '#2a1c26', 3);
    pontos(g, [[-26, -138], [-18, -102], [-9, -60]], 7, 13);
    rachadura(g, [[8, -72], [20, -60], [12, -48], [24, -38]], 3);
    bl(g, [[-34, -46, 1], [0, -38], [38, -46, 1], [32, -22], [20, -8, 1], [8, -24], [-8, -6, 1], [-18, -24], [-30, -14, 1]], '#2a1420', 3);
  },
  cabeca: (g) => {
    goela(g, [[-8, -116], [70, -118], [70, -88], [40, -72], [4, -82]], 30, -97, 27, 13);
    bl(g, [[-18, -110], [-22, -138], [-2, -158], [32, -160], [60, -146], [74, -124], [68, -112], [28, -110]], BREU.claro, 0);
    presas(g, 2, -112, 70, -115, 6, 15, 1);
    olhoBrasa(g, 20, -135, 12, 7.5, 0.4);
    olhoBrasa(g, 49, -136, 8.5, 6, -0.4);
    bl(g, [[62, -126], [86, -122], [97, -102, 1], [78, -108], [62, -114]], P, 3);
    rachadura(g, [[-4, -152], [4, -142], [-2, -132]], 2.4);
    for (const [x, d] of [[4, -12], [18, 0], [32, 12]]) risco(g, [[x, -156], [x + d * 0.6, -170], [x + d, -184]], 7, S);
  },
  naCabeca: [
    {
      n: 'queixo', papel: 'mandibula', pivo: [-6, -106], abre: 0.5, resto: 0.25,
      fn: (g) => {
        presas(g, 14, -88, 80, -93, 5, 21, -1);
        bl(g, [[-16, -112], [-14, -86], [12, -66], [52, -62], [82, -78], [88, -100, 1], [70, -88], [40, -82], [12, -88], [2, -108]], P, 0);
        pontos(g, [[8, -78], [36, -71], [66, -76]], 4.5, 12);
      },
    },
    {
      n: 'o0', papel: 'orelha', pivo: [-14, -128],
      fn: (g) => {
        bl(g, [[-10, -138], [-44, -164], [-90, -172, 1], [-70, -154], [-80, -144, 1], [-56, -138], [-60, -124, 1], [-12, -114]], P, 0);
        rachadura(g, [[-22, -132], [-44, -146], [-66, -160]], 2.8);
      },
    },
    { n: 'o1', papel: 'orelha', pivo: [54, -144], fn: (g) => bl(g, [[48, -148], [64, -176], [92, -190, 1], [82, -172], [88, -164, 1], [64, -138]], S, 0) },
  ],
  arma: (g, x, y) => {
    bl(g, [[x - 9, y + 26, 1], [x - 7, y - 16], [x - 16, y - 70], [x + 4, y - 90], [x + 28, y - 76], [x + 22, y - 24], [x + 10, y + 26, 1]], '#2a1c26', 0);
    for (const [dx, dy, s] of [[-15, -68, -1], [-11, -44, -1], [27, -70, 1], [24, -46, 1]]) pol(g, [[x + dx, y + dy - 7], [x + dx + s * 19, y + dy - 5], [x + dx, y + dy + 6]], BREU.osso, 2.4);
    pol(g, [[x - 1, y - 84], [x + 7, y - 108], [x + 15, y - 84]], BREU.osso, 2.4);
    rachadura(g, [[x + 4, y - 72], [x + 10, y - 54], [x + 3, y - 38], [x + 8, y - 22]], 3);
  },
});

// ---- duende comprido: um varapau torto. O gorro caiu na cara e só um olho espia por baixo; as unhas quase arrastam no chão
const unhas = (g) => {
  g.rotate(-0.75);
  for (const [a, h] of [[-0.55, 26], [-0.12, 34], [0.3, 31], [0.75, 22]]) {
    const [s, c] = [Math.sin(a), Math.cos(a)];
    pol(g, [[s * 5 - c * 4.5, c * 5 + s * 4.5], [s * h + 5, c * h], [s * 5 + c * 4.5, c * 5 - s * 4.5]], BREU.dente, 2.2);
  }
};
emPe('duende', {
  avesso: true, e: 1.05, alto: 186, contorno: 7, peso: 0.2, passada: 9, quadril: -66, ombro: -112, abre: 12, perna: 9, pe: S, pele: P, sombra: S, grosso: 9, pescoco: [8, -116], mao: [42, 66],
  tronco: (g) => {
    dentroDe(g, [[-12, -56], [-24, -80], [-28, -108], [-12, -126], [14, -122], [16, -102], [8, -82], [16, -56]], P, () =>
      forma(g, [[-50, -130], [-20, -124], [-16, -90], [-4, -50], [-50, -40]], S));
    // o peito aberto: as costelas na frente da brasa
    forma(g, [[-14, -110], [8, -112], [10, -98], [0, -78], [-10, -86]], BREU.goela);
    oval(g, -2, -98, 9, 11, BRASA);
    for (const y of [-107, -98, -89]) risco(g, [[-17, y - 2], [-2, y + 3], [12, y - 2]], 4.5, BREU.osso);
    bl(g, [[-16, -66, 1], [16, -66, 1], [24, -30, 1], [12, -46], [4, -22, 1], [-5, -46], [-20, -26, 1]], '#2a1420', 3);
    pontos(g, [[-13, -61], [15, -61]], 4, 9);
  },
  cabeca: (g) => {
    bl(g, [[-12, -122], [-8, -148], [20, -154], [40, -140], [42, -122], [32, -112], [4, -110]], BREU.claro, 0);
    goela(g, [[-2, -122], [42, -126], [40, -106], [26, -94], [6, -102]], 20, -111, 15, 7);
    presas(g, 0, -121, 42, -125, 6, 11, 1);
    bl(g, [[34, -142], [66, -138], [82, -118, 1], [58, -126], [36, -128]], P, 0);
  },
  naCabeca: [
    {
      n: 'queixo', papel: 'mandibula', pivo: [-4, -112], abre: 0.55, resto: 0.2,
      fn: (g) => {
        presas(g, 6, -100, 38, -105, 5, 10, -1);
        // a barba virou farpa
        bl(g, [[-10, -118], [-4, -98], [2, -72, 1], [8, -88], [16, -58, 1], [22, -86], [32, -72, 1], [42, -108, 1], [28, -99], [8, -98]], S, 0);
      },
    },
    {
      n: 'ponta', papel: 'rabo', pivo: [-16, -160],
      fn: (g) => {
        bl(g, [[-4, -176], [-38, -190], [-76, -168], [-92, -128], [-84, -104, 1], [-70, -134], [-50, -152], [-16, -146]], P, 0);
        pontos(g, [[-22, -166], [-52, -172], [-76, -148]], 5, 12);
        olhoBrasa(g, -84, -98, 8, 8);
      },
    },
    {
      n: 'gorro', papel: 'corpo',
      fn: (g) => {
        dentroDe(g, [[-24, -128, 1], [-26, -160], [-6, -182], [24, -176], [44, -154], [52, -136, 1], [38, -143], [28, -136, 1], [12, -145], [-2, -130, 1], [-12, -138]], P, () =>
          forma(g, [[-40, -170], [-14, -160], [-6, -120], [-40, -110]], S));
        rachadura(g, [[10, -174], [4, -162], [14, -154]], 2.6);
      },
    },
    { n: 'olho', papel: 'olhos', solta: true, pivo: [19, -136], fn: (g) => olhoBrasa(g, 19, -136, 10.5, 8, 0.15) },
  ],
  arma: unhas,
  outra: unhas,
});

// ---- Ogro do Avesso: uma montanha corcunda de cabeça miúda entre os ombros; a costura da barriga estourou e virou outra boca,
// com uma fornalha acesa lá dentro
emPe('ogro', {
  avesso: true, e: 1.46, alto: 205, contorno: 9, peso: 1, passada: 8, quadril: -38, ombro: -108, abre: 34, perna: 25, pe: S, pele: P, sombra: S, grosso: 25, pescoco: [22, -120], mao: [70, 54],
  tronco: (g) => {
    for (const l of [[[-62, -110], [-96, -128], [-58, -134]], [[-52, -140], [-70, -178], [-28, -156]], [[-20, -158], [-14, -196], [10, -152]]]) pol(g, l, S, 0);
    dentroDe(g, [[-48, -26], [-70, -70], [-66, -124], [-30, -160], [18, -152], [58, -114], [64, -60], [46, -26], [-4, -18]], P, () =>
      forma(g, [[-100, -100], [-56, -116], [-36, -26], [-90, -10]], S));
    bl(g, [[-28, -100], [20, -108], [56, -94], [52, -50], [16, -36], [-24, -52]], BREU.goela, 3.4);
    rachadura(g, [[-56, -128], [-40, -112], [-50, -96], [-36, -84]], 3);
    for (const [x, y, a] of [[-34, -78, 0.5], [-30, -60, 0.2], [60, -78, -0.4], [58, -62, -0.1]]) risco(g, [[x - 9 * Math.cos(a), y - 9 * Math.sin(a)], [x + 9 * Math.cos(a), y + 9 * Math.sin(a)]], 3.4, BRASA);
    bl(g, [[-50, -42, 1], [0, -32], [56, -44, 1], [48, -18], [34, -6, 1], [20, -20], [4, -2, 1], [-12, -18], [-30, -4, 1], [-44, -22]], '#2a1420', 3.4);
  },
  noCorpo: [
    { n: 'fornalha', papel: 'infla', solta: true, pivo: [14, -72], fn: (g) => oval(g, 14, -72, 26, 20, BRASA) },
    {
      n: 'dentes',
      papel: 'corpo',
      solta: true,
      fn: (g) => {
        presas(g, -22, -99, 54, -96, 6, 15, 1);
        presas(g, -18, -52, 50, -50, 5, 13, -1);
      },
    },
  ],
  cabeca: (g) => {
    pol(g, [[6, -150], [-12, -166], [-2, -174], [16, -160]], BREU.osso, 3);
    pol(g, [[50, -156], [66, -178], [60, -202], [84, -172], [68, -146]], BREU.osso, 3);
    bl(g, [[-2, -124], [2, -152], [28, -164], [58, -152], [68, -126], [50, -106], [12, -104]], BREU.claro, 0);
    olhoBrasa(g, 24, -138, 9.5, 6, 0.35);
    olhoBrasa(g, 50, -138, 7, 5, -0.35);
    forma(g, [[14, -120], [36, -114], [58, -122], [52, -110], [22, -108]], BREU.goela);
    presas(g, 18, -119, 56, -121, 4, 7, 1);
    rachadura(g, [[38, -162], [34, -150]], 2.4);
  },
  arma: (g, x, y) => {
    bl(g, [[x - 11, y + 28, 1], [x - 10, y - 20], [x - 20, y - 76], [x + 4, y - 96], [x + 34, y - 80], [x + 28, y - 30], [x + 12, y + 28, 1]], '#2a1c26', 0);
    for (const [dx, dy, s] of [[-19, -74, -1], [-14, -48, -1], [33, -72, 1], [30, -46, 1]]) pol(g, [[x + dx, y + dy - 8], [x + dx + s * 20, y + dy - 8], [x + dx, y + dy + 7]], BREU.osso, 2.4);
    olhoBrasa(g, x + 7, y - 64, 10, 7);
    rachadura(g, [[x + 2, y - 40], [x + 8, y - 24], [x + 3, y - 8]], 2.6);
  },
});

// ---- cogumelo podre: o chapéu rachou de ponta a ponta e virou a bocarra; as pintas viraram olhos e o podre pinga da aba
bicho('cogumelinho', true, {
  e: 1.4,
  alto: 134,
  anda: 'pulo',
  contorno: 8,
  peso: 0.6,
  pulo: 13,
  pecas: [
    ...[-24, -2, 20].map((x, k) => ({ n: `p${k}`, papel: 'perna', fase: k, pivo: [x, -14], fn: (g) => bl(g, [[x - 9, -20, 1], [x - 11, -5], [x - 16, 2, 1], [x + 18, 2, 1], [x + 10, -8], [x + 9, -20, 1]], S, 0) })),
    {
      n: 'pe', papel: 'corpo',
      fn: (g) => {
        goela(g, [[-58, -52], [66, -52], [62, -84], [4, -96], [-56, -82]], 6, -66, 36, 15);
        dentroDe(g, [[-34, -8], [-28, -46], [30, -46], [38, -8], [0, -2]], BREU.claro, () => forma(g, [[-50, -60], [-12, -54], [-16, 6], [-50, 6]], P), 0);
        rachadura(g, [[6, -32], [16, -24], [8, -14], [18, -6]], 3);
        pontos(g, [[-20, -34], [-22, -10]], 5, 9);
        // a metade de baixo do chapéu, com as lamelas
        dentroDe(g, [[-60, -40], [-72, -58, 1], [-36, -52], [6, -48], [44, -52], [78, -60, 1], [68, -40], [36, -28], [-28, -28]], P, () =>
          forma(g, [[-90, -42], [0, -36], [90, -44], [90, -10], [-90, -10]], S), 0);
        presas(g, -50, -53, 66, -55, 8, 15, -1);
      },
    },
    {
      n: 'chapeu', papel: 'mandibula', pivo: [-62, -56], abre: -0.42, resto: 0.32,
      fn: (g) => {
        for (const [x, h] of [[-44, 12], [70, 20]]) bl(g, [[x - 5, -64], [x + 5, -64], [x + 4, -58 + h], [x, -54 + h], [x - 4, -58 + h]], BREU.acido, 2.2);
        dentroDe(g, [[-74, -54, 1], [-70, -86], [-36, -120], [-8, -118], [2, -128], [32, -122], [68, -92], [82, -58, 1], [44, -62], [4, -58], [-36, -60]], P, () =>
          forma(g, [[-90, -80], [-30, -72], [90, -82], [90, -40], [-90, -40]], S), 0);
        presas(g, -48, -61, 72, -62, 8, 16, 1);
        olhoBrasa(g, 16, -92, 15, 13);
        olhoBrasa(g, 50, -84, 9.5, 8.5);
        olhoBrasa(g, -22, -96, 7, 6);
        for (const [x, y, r] of [[-50, -80, 7], [-6, -108, 5], [38, -108, 6]]) ov(g, x, y, r, r * 0.85, BREU.acido, 2.4);
        rachadura(g, [[-36, -112], [-40, -98], [-30, -88], [-38, -76]], 2.8);
      },
    },
  ],
});

// ---- a mariposa: asas rasgadas com um olho aceso em cada, e a barriga que abriu na costura e criou dentes. A que sai da fadinha
// torta tem a asa em tiras
const asaGrande = (n, fase, torta) => ({
  n, papel: 'bate', fase, pivo: [-4, -58],
  fn: (g) => {
    if (fase) g.translate(16, -5);
    const c = fase ? S : P;
    bl(g, torta
      ? [[-4, -60], [-14, -104], [-44, -146, 1], [-44, -118], [-78, -138, 1], [-66, -110], [-104, -112, 1], [-76, -92], [-98, -74, 1], [-50, -56]]
      : [[-4, -60], [-20, -108], [-66, -138, 1], [-72, -118], [-98, -112, 1], [-88, -90], [-98, -70, 1], [-50, -56]], c, 0);
    bl(g, torta
      ? [[-6, -56], [-44, -54], [-84, -44, 1], [-54, -34], [-74, -8, 1], [-42, -20], [-38, 6, 1], [-14, -36]]
      : [[-6, -56], [-46, -54], [-78, -36, 1], [-60, -26], [-64, -2, 1], [-36, -12], [-14, -36]], c, 0);
    olhoBrasa(g, -56, -93, torta ? 10 : 14, torta ? 14 : 12, 0.3);
    rachadura(g, [[-10, -64], [-24, -72], [-36, -84]], 2.8);
    rachadura(g, [[-10, -52], [-30, -44], [-48, -30]], 2.8);
    if (torta) pontos(g, [[-24, -104], [-40, -122]], 5, 9);
  },
});
for (const tipo of ['fada', 'fadaTorta']) bicho(tipo, true, {
  e: 1.12,
  alto: 150,
  anda: 'voo',
  sombra: 0.6,
  contorno: 7,
  pecas: [
    asaGrande('a0', 1, tipo === 'fadaTorta'),
    {
      n: 'corpo', papel: 'corpo',
      fn: (g) => {
        for (const [x, y, d] of [[-6, -34, -14], [6, -30, 2], [20, -40, 20]]) risco(g, [[x, y], [x + d, y + 14], [x + d + 9, y + 32]], 7, S);
        dentroDe(g, [[-14, -74], [-22, -62, 1], [-18, -54], [-26, -42, 1], [-18, -34], [-16, -16], [-4, 2, 1], [14, -16], [28, -36], [30, -58], [18, -76]], P, () =>
          forma(g, [[-40, -80], [-10, -76], [-12, -10], [-40, 0]], S));
      },
    },
    {
      n: 'barriga', papel: 'boca', solta: true, pivo: [8, -42],
      fn: (g) => {
        goela(g, [[8, -68, 1], [22, -52], [20, -32], [6, -14, 1], [-6, -32], [-4, -54]], 8, -42, 7, 17);
        for (const [y, a, b] of [[-56, -2, 18], [-45, -5, 22], [-34, -5, 20], [-24, 0, 14]]) {
          pol(g, [[a - 2, y - 5], [a + 10, y + 1], [a - 2, y + 5]], BREU.dente, 1.8);
          pol(g, [[b + 2, y - 7], [b - 8, y - 2], [b + 2, y + 3]], BREU.dente, 1.8);
        }
      },
    },
    {
      n: 'cabeca', papel: 'cabeca', pivo: [6, -72],
      fn: (g) => {
        for (const l of [[[6, -98], [-6, -114], [-2, -134]], [[24, -98], [40, -112], [48, -132]]]) {
          risco(g, l, 6, S);
          for (const q of [0.4, 0.75]) risco(g, [[l[1][0] + (l[2][0] - l[1][0]) * q, l[1][1] + (l[2][1] - l[1][1]) * q], [l[1][0] + 12, l[1][1] - 18 * q]], 3.5, S);
          oval(g, l[2][0], l[2][1], 4.5, 4.5, BRASA);
        }
        bl(g, [[-14, -78], [-18, -90, 1], [-8, -96], [-4, -106, 1], [16, -106], [38, -96], [42, -80], [26, -66], [16, -58, 1], [4, -66]], BREU.claro, 0);
        olhoBrasa(g, 6, -87, 10, 8, 0.45);
        olhoBrasa(g, 29, -87, 8, 7, -0.45);
        presas(g, 10, -70, 28, -71, 3, 9, 1);
      },
    },
    asaGrande('a1', 0, tipo === 'fadaTorta'),
  ],
});
