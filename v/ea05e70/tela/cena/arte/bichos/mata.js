// Sapo, cervo, javali e urso: de dia bicho de pano manso; do avesso, o mesmo pano rasgado, com dentes e olhos acesos.
import { pesponto, botao, dentroDe } from '../traco.js';
import { bicho } from './registro.js';
import { AV, olhos, boca, espinhos, rasgo, bl, pol, ov, cordao, xis, risco, oval, forma, K } from './comum.js';
import { BRASA, BREU, olhoBrasa, rachadura, presas as fileira, goela, pontos } from './comum.js';

const { pano: P, sombra: S } = BREU;

const perna = (n, x, y, w, h, cor, casco, fase) => ({
  n,
  papel: 'perna',
  fase,
  pivo: [x, -h],
  fn: (g) => {
    bl(
      g,
      [[x - w / 2, -h, 1], [x - w * 0.42, y - 6], [x - w * 0.5, y, 1], [x + w * 0.6, y, 1], [x + w * 0.4, y - 8], [x + w / 2, -h, 1]],
      cor,
      0
    );
    if (casco) pol(g, [[x - w * 0.52, y], [x - w * 0.42, y - 9], [x + w * 0.45, y - 9], [x + w * 0.62, y]], casco, 0);
  },
});

// ---- sapo
const sapo = (g, c1, c2, barriga) => {
  dentroDe(g, [[-40, -6], [-44, -30], [-22, -48], [16, -50], [42, -34], [42, -10], [16, 0], [-22, 0]], c1, () => {
    forma(g, [[-6, -18], [24, -22], [50, -8], [30, 10], [-4, 8]], barriga);
    forma(g, [[-60, -20], [-36, -16], [-14, 2], [-60, 10]], c2);
  });
  pesponto(g, [[2, -14], [36, -18]], K, 11, 4);
  for (const [x, y] of [[-24, -34], [-10, -40], [-30, -22]]) ov(g, x, y, 5, 4, c2, 1.6);
};
bicho('sapo', false, {
  e: 0.86,
  alto: 74,
  anda: 'pulo',
  pecas: [
    { n: 'pata', papel: 'perna', fn: (g) => bl(g, [[-46, -4], [-40, -28], [-18, -26], [-16, -6], [-4, 4, 1], [-46, 6, 1]], '#6a9a42', 0) },
    { n: 'corpo', papel: 'corpo', fn: (g) => sapo(g, '#8fc154', '#6a9a42', '#dbe0a0') },
    { n: 'mao', papel: 'perna', fase: 1, fn: (g) => bl(g, [[22, -16], [34, -14], [36, -2], [46, 4, 1], [20, 5, 1]], '#8fc154', 0) },
    {
      n: 'cabeca',
      papel: 'cabeca',
      pivo: [12, -40],
      fn: (g) => {
        for (const [x, y] of [[0, -54], [30, -52]]) {
          ov(g, x, y, 14, 13, '#8fc154', 3.4);
          botao(g, x + 3, y - 1, 7.6, '#3b2d4c', '#5d4a72');
        }
        risco(g, [[4, -30], [20, -25], [40, -32]], 3.4);
        for (const x of [12, 24, 34]) risco(g, [[x, -31], [x + 1, -23]], 2);
      },
    },
  ],
});
// ---- Sapo Corrosivo: uma bocarra com pernas, um olho maior que o outro e as bolhas de ácido que ele cospe
bicho('sapo', true, {
  e: 1,
  alto: 136,
  anda: 'pulo',
  contorno: 8,
  pecas: [
    {
      n: 'pata',
      papel: 'perna',
      fn: (g) => {
        bl(g, [[-72, -4], [-84, -40], [-62, -64], [-34, -46], [-30, -12], [-8, 3, 1], [-76, 4, 1]], S, 0);
        for (const x of [-30, -20]) pol(g, [[x - 5, 3], [x + 2, -8], [x + 6, 3]], BREU.dente, 1.6);
      },
    },
    {
      n: 'corpo',
      papel: 'corpo',
      fn: (g) => {
        goela(g, [[-44, -50], [72, -50], [62, -82], [0, -92], [-48, -76]], -18, -62, 26, 13);
        forma(g, [[-16, -50], [10, -64], [40, -58], [52, -48]], BREU.lingua);
        dentroDe(g, [[-68, -6], [-76, -40], [-58, -56], [-20, -50], [30, -46], [72, -52], [84, -36], [68, -10], [20, 2], [-30, 2]], P, () =>
          forma(g, [[-90, -30], [-40, -22], [0, -4], [90, -8], [90, 20], [-90, 20]], S));
        fileira(g, -10, -49, 72, -51, 6, 12, -1);
        rachadura(g, [[26, -34], [42, -24], [36, -10]], 2.8);
        for (const [x, y, r] of [[-52, -30, 9], [-36, -18, 5.5]]) {
          ov(g, x, y, r, r, BREU.acido, 2.4);
          oval(g, x - r * 0.3, y - r * 0.3, r * 0.3, r * 0.3, '#f0ffb0');
        }
      },
    },
    { n: 'mao', papel: 'perna', fase: 1, fn: (g) => bl(g, [[36, -16], [54, -14], [58, -2], [74, 4, 1], [34, 5, 1]], P, 0) },
    {
      n: 'tampa',
      papel: 'mandibula',
      pivo: [-52, -56],
      abre: -0.5,
      resto: 0.3,
      fn: (g) => {
        for (const l of [[[-58, -84], [-82, -100], [-50, -98]], [[-44, -100], [-52, -130], [-28, -106]]]) pol(g, l, S, 0);
        oval(g, -12, -110, 22, 21, P);
        oval(g, 42, -100, 14, 13, P);
        forma(g, [[-64, -50], [-68, -84], [-38, -108], [10, -112], [54, -100], [80, -76], [78, -56], [30, -54], [-20, -58]], P);
        fileira(g, -2, -56, 76, -58, 6, 13, 1);
        olhoBrasa(g, -10, -112, 14, 13);
        olhoBrasa(g, 44, -102, 7.5, 7);
        pontos(g, [[8, -106], [26, -84]], 5, 11);
        ov(g, -46, -82, 8, 8, BREU.acido, 2.4);
        oval(g, -48, -85, 2.4, 2.4, '#f0ffb0');
      },
    },
  ],
});

// ---- cervo
const galhada = (g, x, y, s, cor, k = 1) => {
  cordao(g, [[x, y], [x + s * 10 * k, y - 22 * k], [x + s * 4 * k, y - 44 * k]], 6 * k, cor, 3);
  cordao(g, [[x + s * 9 * k, y - 20 * k], [x + s * 28 * k, y - 32 * k]], 5 * k, cor, 3);
  cordao(g, [[x + s * 7 * k, y - 32 * k], [x + s * 22 * k, y - 48 * k]], 4.6 * k, cor, 3);
};
const lombo = (g, c1, c2, peito) => {
  dentroDe(g, [[-52, -54], [-48, -82], [-20, -92], [18, -88], [40, -74], [40, -52], [14, -42], [-28, -42]], c1, () => {
    forma(g, [[-70, -60], [-30, -58], [10, -48], [40, -56], [40, -30], [-60, -30]], c2);
    forma(g, [[22, -80], [46, -74], [44, -46], [26, -48]], peito);
  });
};
bicho('cervo', false, {
  alto: 166,
  pecas: [
    perna('p0', -34, 0, 13, 52, '#8a5a3c', '#3a2630', 1),
    perna('p1', 14, 0, 13, 52, '#8a5a3c', '#3a2630', 0),
    { n: 'rabo', papel: 'rabo', pivo: [-48, -74], fn: (g) => bl(g, [[-48, -78], [-66, -88], [-62, -66], [-46, -66]], '#f3e4d6', 0) },
    {
      n: 'corpo',
      papel: 'corpo',
      fn: (g) => {
        lombo(g, '#c4854f', '#a0663c', '#f0dcc0');
        for (const [x, y] of [[-32, -76], [-16, -80], [-24, -66]]) oval(g, x, y, 4, 4, '#f7e7c4');
        pesponto(g, [[-4, -88], [-8, -46]], '#f7e7c4', 11, 5);
      },
    },
    perna('p2', -20, 4, 14, 54, '#a0663c', '#3a2630', 0),
    perna('p3', 28, 4, 14, 54, '#c4854f', '#3a2630', 1),
    {
      n: 'cabeca',
      papel: 'cabeca',
      pivo: [30, -76],
      fn: (g) => {
        galhada(g, 30, -126, -1, '#e8dcc0');
        galhada(g, 50, -126, 1, '#e8dcc0');
        bl(g, [[20, -68], [26, -100], [42, -106], [48, -82], [40, -62]], '#c4854f', 3);
        bl(g, [[24, -112], [6, -126], [8, -108], [24, -100]], '#c4854f', 3.4);
        bl(g, [[22, -106], [30, -128], [50, -130], [64, -118], [80, -102], [76, -90], [54, -88], [32, -92]], '#d09560', 3.6);
        ov(g, 76, -101, 6, 5, '#3a2630', 1.6);
        botao(g, 46, -112, 7, '#3b2d4c', '#5d4a72');
        ov(g, 64, -112, 3.4, 4.4, K, 0);
      },
    },
  ],
});
bicho('cervo', true, {
  alto: 196,
  pecas: [
    perna('p0', -34, 0, 12, 56, AV.sombra, AV.goela, 1),
    perna('p1', 14, 0, 12, 56, AV.sombra, AV.goela, 0),
    {
      n: 'corpo',
      papel: 'corpo',
      fn: (g) => {
        lombo(g, AV.pele, AV.sombra, '#8a5ac0');
        espinhos(g, [[-40, -84, -0.5], [-22, -90, -0.2], [-4, -92], [14, -88, 0.2]], 24);
        rasgo(g, -22, -62, 1.2);
        for (const x of [0, 10, 20]) risco(g, [[x, -74], [x - 4, -52]], 3, '#e9e4f4');
      },
    },
    perna('p2', -20, 4, 13, 58, AV.pele, AV.goela, 0),
    perna('p3', 28, 4, 13, 58, AV.pele, AV.goela, 1),
    {
      n: 'cabeca',
      papel: 'cabeca',
      pivo: [30, -76],
      fn: (g) => {
        galhada(g, 30, -122, -1, '#e8dcc0', 1.5);
        galhada(g, 52, -122, 1, '#e8dcc0', 1.5);
        for (const [x, y] of [[-6, -188], [90, -188], [42, -154]]) cordao(g, [[x, y], [x + 4, y + 18]], 2.4, AV.linha, 1);
        bl(g, [[18, -68], [24, -100], [44, -106], [50, -80], [40, -60]], AV.pele, 3);
        bl(g, [[22, -100], [28, -128], [52, -132], [70, -116], [88, -94], [78, -82], [52, -84], [30, -88]], '#d8d0e4', 3.6);
        ov(g, 46, -110, 10, 11, K, 0);
        ov(g, 67, -108, 8, 9, K, 0);
        ov(g, 48, -109, 3.6, 4.4, AV.olho, 0);
        ov(g, 68, -107, 3, 3.6, AV.olho, 0);
        ov(g, 82, -92, 4, 3, K, 0);
        pesponto(g, [[52, -90], [80, -84]], K, 7, 4);
      },
    },
  ],
});

// ---- javali
const presas = (g, x, y, k) => {
  for (const d of [0, 20 * k]) bl(
    g,
    [[x + d - 6, y, 1], [x + d + 2, y - 10 * k], [x + d + 12 * k, y - 26 * k, 1], [x + d + 8 * k, y - 2], [x + d + 2, y + 5]],
    '#f4ead0',
    2.6
  );
};
const barril = (g, c1, c2, crina) => {
  dentroDe(g, [[-56, -26], [-54, -62], [-28, -84], [10, -86], [40, -70], [46, -40], [26, -20], [-30, -18]], c1, () =>
    forma(g, [[-80, -40], [-40, -38], [0, -26], [44, -34], [40, 0], [-70, 0]], c2),
  );
  for (let i = 0; i < 7; i++) {
    const x = -40 + i * 11;
    pol(g, [[x - 6, -76 - (i > 0 && i < 6) * 6], [x - 3, -98 - (i % 2) * 6], [x + 7, -78 - (i > 0 && i < 6) * 6]], crina, 2.6);
  }
};
const focinho = (g, c1) => {
  bl(g, [[14, -40], [20, -66], [46, -74], [66, -58], [70, -36], [50, -22], [26, -24]], c1, 3.6);
  bl(g, [[24, -64], [20, -88, 1], [42, -70]], c1, 3.2);
  ov(g, 70, -40, 13, 16, '#d8938a', 3.4);
  for (const y of [-45, -34]) ov(g, 72, y, 3, 3.6, K, 0);
};
bicho('javali', false, {
  alto: 104,
  pecas: [
    perna('p0', -36, 0, 16, 30, '#6f4a38', '#3a2630', 1),
    perna('p1', 14, 0, 16, 30, '#6f4a38', '#3a2630', 0),
    { n: 'rabo', papel: 'rabo', pivo: [-54, -52], fn: (g) => cordao(g, [[-52, -52], [-68, -58], [-66, -70]], 4.6, '#6f4a38', 2.4) },
    {
      n: 'corpo',
      papel: 'corpo',
      fn: (g) => (barril(g, '#9a6a4a', '#7a5038', '#5a3830'), pesponto(g, [[-20, -82], [-26, -20]], '#f7e7c4', 12, 5))
    },
    perna('p2', -24, 4, 17, 32, '#7a5038', '#3a2630', 0),
    perna('p3', 28, 4, 17, 32, '#9a6a4a', '#3a2630', 1),
    {
      n: 'cabeca',
      papel: 'cabeca',
      pivo: [24, -46],
      fn: (g) => {
        focinho(g, '#a8765a');
        botao(g, 44, -52, 6.6, '#3b2d4c', '#5d4a72');
        presas(g, 46, -26, 0.8);
      },
    },
  ],
});
bicho('javali', true, {
  e: 1.08,
  alto: 116,
  pecas: [
    perna('p0', -36, 0, 16, 32, AV.sombra, AV.goela, 1),
    perna('p1', 14, 0, 16, 32, AV.sombra, AV.goela, 0),
    {
      n: 'corpo',
      papel: 'corpo',
      fn: (g) => {
        barril(g, AV.pele, AV.sombra, AV.espinho);
        forma(g, [[-30, -76, 1], [-18, -58, 1], [-26, -52, 1], [-12, -28, 1], [-20, -50, 1], [-10, -56, 1], [-22, -78, 1]], AV.goela);
        for (const [x, y] of [[-20, -66], [-19, -40]]) xis(g, x, y, 6, '#ff9aa8', 3);
        rasgo(g, 12, -46);
      },
    },
    perna('p2', -24, 4, 17, 34, AV.pele, AV.goela, 0),
    perna('p3', 28, 4, 17, 34, AV.pele, AV.goela, 1),
    {
      n: 'cabeca',
      papel: 'cabeca',
      pivo: [24, -46],
      fn: (g) => {
        focinho(g, '#7a58b0');
        olhos(g, 34, -56, 9, 20);
        boca(g, 46, -28, 40, 20);
        presas(g, 44, -24, 1.3);
      },
    },
  ],
});

// ---- urso
const corpao = (g, c1, c2, peito) => {
  dentroDe(g, [[-58, -34], [-62, -92], [-34, -128], [14, -132], [48, -104], [52, -52], [30, -22], [-30, -20]], c1, () => {
    forma(g, [[-90, -60], [-44, -52], [-10, -28], [-20, 10], [-80, 10]], c2);
    forma(g, [[2, -88], [30, -92], [44, -62], [28, -34], [0, -44]], peito);
  });
};
const cara = (g, c1, focinhoCor) => {
  for (const [x, y] of [[0, -158], [58, -154]]) {
    ov(g, x, y, 17, 17, c1, 3.8);
    ov(g, x, y + 2, 8, 8, focinhoCor, 2);
  }
  ov(g, 28, -124, 46, 40, c1, 4);
  ov(g, 44, -110, 24, 19, focinhoCor, 3);
  ov(g, 54, -118, 10, 7, '#3a2630', 2);
};
bicho('urso', false, {
  alto: 178,
  pecas: [
    perna('p0', -38, 0, 24, 40, '#6a4434', '#3a2630', 1),
    perna('p1', 16, 0, 24, 40, '#6a4434', '#3a2630', 0),
    {
      n: 'corpo',
      papel: 'corpo',
      fn: (g) => (corpao(g, '#96664a', '#6f4a38', '#c79a72'), pesponto(g, [[-22, -122], [-34, -28]], '#f7e7c4', 14, 6))
    },
    perna('p2', -26, 4, 26, 42, '#80553e', '#3a2630', 0),
    perna('p3', 32, 4, 26, 42, '#96664a', '#3a2630', 1),
    {
      n: 'cabeca',
      papel: 'cabeca',
      pivo: [16, -104],
      fn: (g) => {
        cara(g, '#a2704f', '#d9b08a');
        botao(g, 14, -130, 8.6, '#3b2d4c', '#5d4a72');
        ov(g, 46, -134, 4.6, 6, K, 0);
        risco(g, [[34, -102], [46, -98], [60, -103]], 3);
      },
    },
  ],
});
bicho('urso', true, {
  e: 1.16,
  alto: 188,
  pecas: [
    perna('p0', -38, 0, 24, 42, AV.sombra, AV.goela, 1),
    perna('p1', 16, 0, 24, 42, AV.sombra, AV.goela, 0),
    {
      n: 'corpo',
      papel: 'corpo',
      fn: (g) => {
        corpao(g, AV.pele, AV.sombra, '#8a5ac0');
        espinhos(g, [[-50, -108, -0.8], [-34, -128, -0.4], [-12, -136], [12, -134, 0.3]], 34);
        // o peito aberto, costurado, com o coração do avesso
        bl(g, [[4, -84], [24, -92], [40, -66], [22, -38], [6, -58]], AV.goela, 3);
        ov(g, 21, -66, 11, 13, '#ff4562', 3);
        oval(g, 18, -70, 4, 5, '#ffb0b8');
        pesponto(g, [[2, -84], [6, -56], [22, -36]], AV.dente, 10, 6);
      },
    },
    perna('p2', -26, 4, 27, 44, AV.pele, AV.goela, 0),
    perna('p3', 32, 4, 27, 44, AV.pele, AV.goela, 1),
    {
      n: 'cabeca',
      papel: 'cabeca',
      pivo: [16, -104],
      fn: (g) => {
        cara(g, '#7a58b0', '#8a68bc');
        olhos(g, 14, -134, 11, 32);
      },
    },
    { n: 'boca', papel: 'boca', pivo: [42, -102], solta: true, fn: (g) => boca(g, 40, -100, 50, 30) },
    {
      n: 'garras',
      papel: 'perna',
      fase: 1,
      solta: true,
      fn: (g) => [18, 30, 42].forEach((x) => pol(g, [[x, -6], [x + 12, 7], [x + 9, -8]], AV.dente, 2.4))
    },
  ],
});
