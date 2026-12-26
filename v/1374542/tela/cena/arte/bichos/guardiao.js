// O guardião das cavernas: um corpo de rocha remendado com linha, cristais nas costas e um olho só. Igual de dia e de noite.
import { pesponto, dentroDe } from '../traco.js';
import { bicho } from './registro.js';
import { AV, bl, pol, ov, cordao, risco, oval, forma, K } from './comum.js';

const PEDRA = '#6b6484';
const ESCURA = '#443e5a';
const CLARA = '#8f88a8';
const perna = (n, x, y, cor, fase) => ({
  n, papel: 'perna', fase, pivo: [x, -46],
  fn: (g) => pol(g, [[x - 17, -48], [x - 21, y - 4], [x - 16, y], [x + 22, y], [x + 24, y - 8], [x + 17, -48]], cor, 0),
});
const cristais = (g) => {
  for (const [x, y, h, i] of [[-52, -104, 42, -22], [-30, -128, 62, -12], [-2, -138, 50, 2], [22, -132, 34, 12]])
    pol(g, [[x - 10, y + 12], [x - 9 + i * 0.6, y - h * 0.6], [x + i, y - h], [x + 10 + i * 0.6, y - h * 0.55], [x + 12, y + 12]], '#7fdcf2', 3);
};
const pecas = [
  perna('p0', -38, 0, ESCURA, 1),
  perna('p1', 20, 0, ESCURA, 0),
  {
    n: 'corpo', papel: 'corpo',
    fn: (g) => {
      cristais(g);
      dentroDe(g, [[-62, -34, 1], [-70, -88], [-44, -128, 1], [14, -138], [54, -108, 1], [60, -54], [34, -24, 1], [-30, -20]], PEDRA, () => {
        forma(g, [[-90, -110], [-40, -150], [40, -150], [60, -112], [6, -118], [-48, -104]], CLARA);
        forma(g, [[-90, -54], [-40, -48], [6, -34], [50, -50], [60, 0], [-80, 0]], ESCURA);
      });
      // a rachadura do peito, costurada, com o brilho por dentro
      pol(g, [[-18, -96], [-2, -84], [-10, -70], [8, -50], [-14, -62], [-10, -78]], '#ff4562', 3);
      pesponto(g, [[-30, -100], [-24, -72], [-6, -44]], AV.dente, 10, 5);
    },
  },
  perna('p2', -26, 4, PEDRA, 0),
  perna('p3', 36, 4, PEDRA, 1),
  {
    n: 'cabeca', papel: 'cabeca', pivo: [30, -100],
    fn: (g) => {
      for (const s of [-1, 1]) cordao(g, [[40 + s * 26, -138], [40 + s * 46, -158], [40 + s * 40, -182]], 9, '#e8dcc0', 3);
      pol(g, [[2, -104], [8, -142], [34, -154], [66, -146], [82, -116], [70, -88], [28, -84]], CLARA, 4);
      ov(g, 48, -120, 18, 15, K, 0);
      ov(g, 50, -120, 11, 11, AV.olho, 0);
      oval(g, 53, -119, 3.4, 8, K);
      risco(g, [[24, -140], [68, -134]], 6);
      for (const x of [38, 52, 64]) pol(g, [[x - 6, -92], [x, -76], [x + 6, -92]], AV.dente, 2.4);
    },
  },
];
for (const avesso of [false, true]) bicho('guardiao', avesso, { e: 1.3, alto: 190, pecas: pecas.map((p) => ({ ...p })) });
