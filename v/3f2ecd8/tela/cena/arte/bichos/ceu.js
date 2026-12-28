// Gavião, rato, borboleta e vaga-lume, e as versões do avesso dos dois primeiros (Gavião de Arame e Rato de Alfinete).
// A ave de rapina tem duas asas: a `fechada`, de quando está pousada, e a `aberta`, de quando está no ar.
import { pesponto, botao, dentroDe } from '../traco.js';
import { bicho } from './registro.js';
import { AV, olhos, boca, espinhos, bl, pol, ov, cordao, risco, oval, forma, K } from './comum.js';

const corpoAve = (g, c1, peito, barra) => {
  bl(g, [[-24, -34], [-60, -26, 1], [-64, -36], [-58, -46, 1], [-22, -50]], barra, 3.2);
  for (const x of [-52, -42]) risco(g, [[x, -44], [x - 2, -28]], 3, c1);
  dentroDe(g, [[-34, -36], [-22, -60], [6, -70], [28, -58], [24, -32], [0, -20], [-20, -24]], c1, () => {
    forma(g, [[2, -64], [40, -60], [30, -16], [-10, -14], [-4, -38]], peito);
    for (const [x, y] of [[8, -48], [18, -42], [8, -36], [17, -30], [2, -28]]) risco(g, [[x - 3, y], [x + 3, y + 1]], 3, barra);
  }, 3.4);
};
const cabecaAve = (g, c1, clara) => {
  dentroDe(g, [[6, -66], [10, -90], [30, -98], [48, -86], [46, -68], [26, -60]], c1, () => forma(g, [[20, -74], [60, -80], [50, -54], [14, -56]], clara), 3.4);
  bl(g, [[43, -88], [60, -84], [62, -68, 1], [54, -74], [42, -73]], '#e8b64c', 2.6);
  bl(g, [[56, -82], [62, -78], [62, -67, 1], [56, -73]], '#3a2630', 1);
};
const garras = (g, cor) => {
  for (const x of [-4, 10]) {
    cordao(g, [[x, -26], [x + 1, -5]], 4.4, cor, 2.2);
    for (const d of [-7, 0, 7]) cordao(g, [[x + 1, -6], [x + 2 + d, 0]], 3, cor, 1.8);
  }
};
const fechada = (g, c1, ponta) => {
  bl(g, [[10, -56], [2, -32], [-22, -24], [-56, -22, 1], [-34, -42], [-18, -60]], c1, 3.2);
  bl(g, [[-22, -25], [-56, -22, 1], [-36, -40]], ponta, 1.6);
};
// de lado, a asa erguida: larga, com as pontas separadas como dedos
const aberta = (g, c1, c2, ponta) => {
  bl(g, [[14, -52], [10, -88], [-6, -124], [-22, -146, 1], [-27, -128], [-42, -138, 1], [-43, -118], [-59, -122, 1], [-54, -102], [-68, -98, 1], [-52, -78], [-34, -54], [-10, -44]], c1, 3.4);
  bl(g, [[-22, -146, 1], [-27, -128], [-42, -138, 1], [-43, -118], [-59, -122, 1], [-54, -102], [-68, -98, 1], [-52, -88], [-22, -120]], ponta, 1.6);
  for (const l of [[[4, -62], [-14, -106]], [[-10, -58], [-34, -100]], [[-20, -54], [-46, -86]]]) risco(g, l, 3, c2);
};
bicho('gaviao', false, {
  e: 0.9,
  alto: 104,
  anda: 'rapina',
  pecas: [
    { n: 'longe', papel: 'aberta', fase: 1, pivo: [2, -54], fn: (g) => (g.translate(12, 4), aberta(g, '#6b4632', '#4e3226', '#3d2a26')) },
    { n: 'pes', papel: 'garra', fn: (g) => garras(g, '#e8b64c') },
    { n: 'corpo', papel: 'corpo', fn: (g) => (corpoAve(g, '#9a6844', '#f0dcb4', '#6b4632'), pesponto(g, [[-18, -56], [-14, -28]], '#f7e7c4', 9, 3.4)) },
    { n: 'fechada', papel: 'fechada', fn: (g) => fechada(g, '#7d5238', '#3d2a26') },
    { n: 'perto', papel: 'aberta', fase: 0, pivo: [2, -54], fn: (g) => aberta(g, '#8a5c3e', '#6b4632', '#3d2a26') },
    {
      n: 'cabeca',
      papel: 'cabeca',
      pivo: [20, -64],
      fn: (g) => {
        cabecaAve(g, '#8a5c3e', '#f0dcb4');
        ov(g, 34, -83, 5.6, 5.6, '#ffcf3d', 2.2);
        oval(g, 35, -83, 2.2, 3, K);
        risco(g, [[25, -93], [43, -87]], 4.4);
      },
    },
  ],
});
bicho('gaviao', true, {
  alto: 108,
  anda: 'rapina',
  pecas: [
    { n: 'longe', papel: 'aberta', fase: 1, pivo: [2, -54], fn: (g) => (g.translate(12, 4), aberta(g, AV.sombra, AV.espinho, AV.espinho)) },
    { n: 'pes', papel: 'garra', fn: (g) => garras(g, '#c9c2da') },
    { n: 'corpo', papel: 'corpo', fn: (g) => (corpoAve(g, AV.pele, '#8a5ac0', AV.sombra), espinhos(g, [[-20, -58, -0.6], [-4, -66, -0.2]], 20)) },
    { n: 'fechada', papel: 'fechada', fn: (g) => fechada(g, AV.sombra, AV.espinho) },
    {
      n: 'perto',
      papel: 'aberta',
      fase: 0,
      pivo: [2, -54],
      // só o arame da asa, com retalho pendurado
      fn: (g) => (aberta(g, AV.pele, '#c9c2da', AV.sombra), pesponto(g, [[-4, -60], [-30, -112]], AV.linha, 9, 3.4)),
    },
    { n: 'cabeca', papel: 'cabeca', pivo: [20, -64], fn: (g) => (cabecaAve(g, '#7a58b0', '#8a68bc'), olhos(g, 24, -84, 8, 16)) },
  ],
});

const pezinho = (n, x, cor, fase) => ({ n, papel: 'perna', fase, pivo: [x, -8], fn: (g) => ov(g, x, -4, 8, 4.6, cor, 2.2) });
const ratinho = (g, c1, baixo) =>
  dentroDe(g, [[-34, -10], [-32, -30], [-12, -42], [14, -38], [28, -22], [22, -6], [-22, -4]], c1, () => forma(g, [[-40, -14], [0, -14], [34, -20], [26, 4], [-30, 4]], baixo), 3.2);
const cabecaRato = (g, c1, dentro) => {
  for (const [x, y, r] of [[14, -44, 11], [30, -45, 12]]) {
    ov(g, x, y, r, r, c1, 3);
    oval(g, x + 1, y + 1, r * 0.55, r * 0.55, dentro);
  }
  bl(g, [[8, -18], [10, -36], [28, -40], [46, -26], [60, -14, 1], [46, -8], [20, -8]], c1, 3.2);
  ov(g, 58, -14, 5, 4.4, '#e58a96', 2);
};
bicho('rato', false, {
  e: 0.72,
  alto: 56,
  anda: 'passo',
  pecas: [
    { n: 'rabo', papel: 'rabo', pivo: [-30, -12], fn: (g) => cordao(g, [[-28, -12], [-48, -6], [-62, -14], [-80, -8]], 4.4, '#e0a0a0', 2.2) },
    pezinho('p0', -18, '#e0a0a0', 1),
    pezinho('p1', 14, '#e0a0a0', 0),
    { n: 'corpo', papel: 'corpo', fn: (g) => (ratinho(g, '#a08a7c', '#d9c8b4'), pesponto(g, [[-20, -36], [-22, -14]], '#f7e7c4', 8, 3)) },
    {
      n: 'cabeca',
      papel: 'cabeca',
      pivo: [14, -22],
      fn: (g) => {
        cabecaRato(g, '#a08a7c', '#e9a9ae');
        botao(g, 36, -26, 5.4, '#3b2d4c', '#5d4a72');
        for (const y of [-16, -11]) risco(g, [[48, y], [66, y + (y + 13) * 1.6]], 1.6, '#f4ead6');
      },
    },
  ],
});
bicho('rato', true, {
  e: 0.95,
  alto: 66,
  anda: 'passo',
  pecas: [
    { n: 'rabo', papel: 'rabo', pivo: [-30, -12], fn: (g) => cordao(g, [[-28, -12], [-46, -22], [-60, -10], [-82, -26]], 4.4, AV.linha, 2.2) },
    pezinho('p0', -18, AV.sombra, 1),
    pezinho('p1', 14, AV.sombra, 0),
    {
      n: 'corpo',
      papel: 'corpo',
      fn: (g) => {
        // as costas são uma almofada de alfinetes
        for (const [x, y, dx] of [[-24, -34, -9], [-10, -40, -3], [4, -41, 3], [-32, -22, -14]]) {
          cordao(g, [[x, y], [x + dx, y - 22]], 2.4, '#dfe8ff', 1.6);
          ov(g, x + dx, y - 24, 5, 5, AV.espinho, 2);
        }
        ratinho(g, AV.pele, AV.sombra);
      },
    },
    { n: 'cabeca', papel: 'cabeca', pivo: [14, -22], fn: (g) => (cabecaRato(g, '#7a58b0', AV.goela), olhos(g, 26, -30, 7, 14), boca(g, 44, -13, 24, 13)) },
  ],
});

const asinha = (g, c1, c2) => {
  bl(g, [[0, -14], [-14, -40], [-34, -38], [-30, -16], [-8, -10]], c1, 2.6);
  bl(g, [[-2, -11], [-26, -12], [-24, 4], [-10, 6]], c2, 2.6);
  ov(g, -20, -28, 5, 5, '#fff3d6', 0);
};
const borboleta = {
  alto: 40,
  anda: 'inseto',
  pecas: [
    { n: 'longe', papel: 'bate', fase: 1, pivo: [0, -12], fn: (g) => (g.translate(7, -2), asinha(g, '#e8794a', '#c95a6a')) },
    { n: 'perto', papel: 'bate', fase: 0, pivo: [0, -12], fn: (g) => asinha(g, '#ffb347', '#ee7a8a') },
    {
      n: 'corpo',
      papel: 'corpo',
      fn: (g) => {
        cordao(g, [[-6, 4], [2, -8], [8, -18]], 5, '#4a3550', 2);
        for (const x of [12, 18]) risco(g, [[8, -20], [x, -32]], 2, '#4a3550');
      },
    },
  ],
};
const vagalume = {
  e: 0.8,
  alto: 34,
  anda: 'inseto',
  pecas: [
    { n: 'asa', papel: 'bate', fase: 0, pivo: [0, -12], fn: (g) => bl(g, [[2, -14], [-6, -34], [-24, -30], [-12, -14]], '#dfe8d8', 2) },
    {
      n: 'corpo',
      papel: 'corpo',
      fn: (g) => {
        ov(g, -10, -7, 11, 9, '#d8ff6a', 2.4);
        ov(g, 6, -10, 9, 8, '#4a3a4c', 2.4);
        pol(g, [[2, -17], [12, -16], [14, -10], [4, -8]], '#c9504a', 1.6);
        risco(g, [[12, -16], [20, -24]], 2);
      },
    },
  ],
};
// inseto não vira: as duas folhas usam o mesmo desenho
for (const [tipo, f] of Object.entries({ borboleta, vagalume })) for (const avesso of [false, true]) bicho(tipo, avesso, { ...f, pecas: f.pecas.map((p) => ({ ...p })) });
