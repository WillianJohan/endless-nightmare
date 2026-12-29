// O coelho e a Lebre Navalha. De dia, o coelho de pano de sempre; do avesso, uma lebre corcunda de orelhas de navalha, com a
// bocarra acesa por dentro.
import { bicho } from './registro.js';
import { BRASA, BREU, olhoBrasa, rachadura, presas, goela, pontos, bl, pol, risco, oval, forma, K } from './comum.js';
import { dentroDe, dentro } from '../traco.js';

const COELHO = {
  rabo: (g) => oval(g, -52, -26, 13, 12, '#fff'),
  corpo: (g) => dentro(g, [[-50, -4], [-54, -34], [-24, -54], [14, -46], [26, -6], [-10, 2]], '#f3e4d6',
    () => forma(g, [[-70, -40], [-40, -36], [-20, -12], [40, -6], [20, 14], [-70, 10]], '#b99aa0')),
  orelha0: (g) => forma(g, [[-4, -72], [-26, -112], [-16, -128], [0, -112], [14, -78]], '#f3e4d6'),
  orelha1: (g) => forma(g, [[20, -78], [26, -118], [42, -126], [46, -104], [34, -72]], '#b99aa0'),
  cabeca: (g) => {
    forma(g, [[-14, -50], [-8, -78], [22, -86], [48, -70], [48, -42], [22, -28], [-4, -34]], '#f3e4d6');
    oval(g, 14, -58, 5.5, 8, K); oval(g, 39, -58, 4.5, 8, K); oval(g, 16, -61, 1.8, 2.4, '#fff');
    forma(g, [[25, -48], [33, -48], [29, -43]], '#c75c62');
  }
};


bicho('coelho', false, {
  e: 0.56,
  alto: 70,
  anda: 'pulo',
  pecas: [
    { n: 'rabo', fn: COELHO.rabo, papel: 'rabo', pivo: [-48, -26] },
    { n: 'corpo', fn: COELHO.corpo, papel: 'corpo' },
    { n: 'orelha0', fn: COELHO.orelha0, papel: 'orelha', pivo: [2, -76] },
    { n: 'orelha1', fn: COELHO.orelha1, papel: 'orelha', pivo: [28, -78] },
    { n: 'cabeca', fn: COELHO.cabeca, papel: 'corpo' },
  ],
});

// ---- Lebre Navalha
const { pano: P, sombra: S } = BREU;
bicho('coelho', true, {
  e: 0.74,
  alto: 205,
  anda: 'pulo',
  contorno: 8,
  pulo: 24,
  pecas: [
    { n: 'rabo', papel: 'rabo', pivo: [-76, -34], fn: (g) => pol(g, [[-74, -44], [-104, -54], [-90, -36], [-110, -24], [-78, -22]], S, 0) },
    {
      n: 'perna',
      papel: 'perna',
      fase: 1,
      fn: (g) => bl(g, [[-76, -44], [-58, -60], [-34, -42], [-40, -16], [-14, -8], [-8, 2, 1], [-72, 2, 1], [-64, -14]], S, 0),
    },
    {
      n: 'lombo',
      papel: 'corpo',
      fn: (g) => {
        for (const l of [[[-80, -70], [-106, -92], [-70, -90]], [[-70, -92], [-84, -126], [-46, -106]], [[-40, -108], [-40, -140], [-14, -106]]]) pol(g, l, S, 0);
        dentroDe(g, [[-66, -14], [-86, -52], [-72, -92], [-34, -114], [4, -100], [20, -64], [14, -26], [-14, -8]], P, () =>
          forma(g, [[-100, -40], [-50, -32], [-20, -6], [30, -2], [30, 20], [-100, 20]], S));
        rachadura(g, [[-62, -88], [-48, -72], [-56, -58], [-38, -44], [-44, -30]], 3);
        pontos(g, [[-30, -96], [-8, -80]], 5, 11);
      },
    },
    {
      n: 'braco',
      papel: 'perna',
      fase: 0,
      fn: (g) => {
        bl(g, [[0, -54], [16, -52], [24, -24], [38, -6], [42, 2, 1], [8, 2, 1], [12, -16]], P, 0);
        for (const x of [14, 24, 34]) pol(g, [[x - 5, 2], [x + 2, -9], [x + 6, 2]], BREU.dente, 1.6);
      },
    },
    {
      n: 'orelha0',
      papel: 'orelha',
      na: 'cabeca',
      fase: 0,
      pivo: [14, -116],
      fn: (g) => {
        bl(g, [[2, -110], [-16, -168], [-10, -214, 1], [10, -178], [12, -160, 1], [24, -156, 1], [28, -114]], S, 0);
        risco(g, [[-9, -204], [-10, -170], [0, -124]], 2.6, BRASA);
      },
    },
    {
      n: 'orelha1',
      papel: 'orelha',
      na: 'cabeca',
      fase: 1,
      pivo: [50, -120],
      fn: (g) => {
        bl(g, [[36, -116], [42, -166], [68, -190, 1], [62, -160], [94, -150, 1], [66, -138], [62, -114]], P, 0);
        risco(g, [[45, -160], [64, -182]], 2.6, BRASA);
      },
    },
    {
      n: 'cabeca',
      papel: 'cabeca',
      pivo: [6, -68],
      fn: (g) => {
        goela(g, [[6, -72], [98, -84], [92, -50], [50, -34], [12, -46]], 34, -60, 20, 10);
        bl(g, [[-12, -72], [-10, -108], [20, -130], [62, -128], [92, -106], [102, -82, 1], [70, -72], [40, -68], [10, -60]], P, 0);
        presas(g, 30, -69, 98, -81, 5, 13, 1);
        olhoBrasa(g, 46, -98, 14, 11, -0.2);
        olhoBrasa(g, 82, -100, 8, 7.5);
        pol(g, [[24, -118], [66, -104], [64, -113], [30, -126]], P, 0);
        rachadura(g, [[14, -124], [22, -110], [14, -98]], 2.6);
      },
    },
    {
      n: 'queixo',
      papel: 'mandibula',
      na: 'cabeca',
      pivo: [6, -64],
      abre: 0.6,
      resto: 0.2,
      fn: (g) => {
        bl(g, [[2, -66], [40, -50], [94, -62], [98, -50], [72, -34], [30, -28], [4, -46]], S, 0);
        presas(g, 38, -51, 92, -61, 4, 12, -1);
      },
    },
  ],
});
