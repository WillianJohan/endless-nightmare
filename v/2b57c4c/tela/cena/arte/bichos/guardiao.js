// O guardião das cavernas: blocos de rocha que só a costura acesa mantém juntos, cristais nas costas, um olho só e um queixo de pedra.
// Igual de dia e de noite.
import { dentroDe } from '../traco.js';
import { bicho } from './registro.js';
import { pol, forma } from './comum.js';
import { BREU, olhoBrasa, rachadura, presas, goela, pontos } from './comum.js';

const PEDRA = '#4b4264';
const ESCURA = '#2f2745';
const CLARA = '#655a80';
const quinas = (l) => l.map(([x, y]) => [x, y, 1]);
const perna = (n, x, y, cor, fase) => ({
  n, papel: 'perna', fase, pivo: [x, -46],
  fn: (g) => {
    pol(g, [[x - 15, -50], [x - 19, -26], [x + 18, -24], [x + 16, -50]], cor, 0);
    pol(g, [[x - 21, -21], [x - 25, y - 3], [x - 18, y], [x + 25, y], [x + 28, y - 9], [x + 20, -19]], cor, 0);
    rachadura(g, [[x - 18, -24], [x, -21], [x + 18, -22]], 2.6);
  },
});
const cristais = (g) => {
  for (const [x, y, h, i] of [[-58, -104, 40, -26], [-36, -128, 62, -16], [-8, -140, 48, 0], [16, -134, 32, 10]])
    pol(g, [[x - 10, y + 12], [x - 9 + i * 0.6, y - h * 0.6], [x + i, y - h], [x + 10 + i * 0.6, y - h * 0.55], [x + 12, y + 12]], '#7fdcf2', 3);
};
const pecas = [
  perna('p0', -40, 0, ESCURA, 1),
  perna('p1', 22, 0, ESCURA, 0),
  {
    n: 'corpo', papel: 'corpo',
    fn: (g) => {
      cristais(g);
      // três blocos, com a brasa nas frestas
      dentroDe(g, quinas([[-60, -30], [-78, -62], [-74, -108], [-46, -136], [16, -144], [56, -114], [64, -58], [40, -22], [-28, -18]]), PEDRA, () => {
        forma(g, quinas([[-100, -112], [-46, -150], [40, -156], [70, -112], [10, -122], [-50, -106]]), CLARA);
        forma(g, quinas([[-100, -58], [-40, -50], [6, -36], [70, -54], [70, 0], [-100, 0]]), ESCURA);
      });
      rachadura(g, [[-74, -70], [-46, -62], [-22, -72], [2, -56], [30, -62], [62, -54]], 4.5);
      rachadura(g, [[-24, -138], [-32, -112], [-18, -92], [-22, -72]], 4.5);
      rachadura(g, [[2, -56], [-4, -38], [6, -22]], 3.6);
      pontos(g, [[-28, -122], [-24, -84]], 9, 13);
      pontos(g, [[-58, -66], [-34, -67]], 8, 12);
    },
  },
  perna('p2', -28, 4, PEDRA, 0),
  perna('p3', 38, 4, PEDRA, 1),
  {
    n: 'cabeca', papel: 'cabeca', pivo: [26, -104],
    fn: (g) => {
      pol(g, [[14, -140], [-6, -162], [-2, -192], [12, -170], [32, -148]], BREU.osso, 3);
      pol(g, [[62, -148], [80, -168], [76, -198], [98, -166], [84, -138]], BREU.osso, 3);
      goela(g, quinas([[6, -112], [86, -112], [80, -76], [16, -74]]), 46, -92, 28, 13);
      pol(g, [[-2, -108], [4, -144], [34, -160], [70, -152], [92, -124], [90, -106], [46, -102]], CLARA, 0);
      pol(g, [[8, -146], [36, -160], [70, -152], [88, -132], [46, -138]], PEDRA, 0);
      olhoBrasa(g, 52, -124, 17, 12);
      presas(g, 12, -105, 88, -107, 5, 15, 1);
      rachadura(g, [[18, -150], [24, -136], [14, -124]], 3);
    },
  },
  {
    n: 'queixo', papel: 'mandibula', na: 'cabeca', pivo: [6, -100], abre: 0.4, resto: 0.3,
    fn: (g) => {
      presas(g, 22, -84, 84, -87, 4, 17, -1);
      pol(g, [[-4, -106], [-2, -76], [22, -58], [72, -58], [92, -76], [92, -92], [78, -84], [24, -80], [10, -102]], PEDRA, 0);
      rachadura(g, [[36, -78], [42, -68], [36, -60]], 2.6);
    },
  },
];
for (const avesso of [false, true]) bicho('guardiao', avesso, { e: 1.3, alto: 192, contorno: 9, peso: 1, passada: 7, pecas: pecas.map((p) => ({ ...p })) });
