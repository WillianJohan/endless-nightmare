// Árvores, pedras e o que se cata. As árvores antigas vêm de plantas.js (o traço do esboço); aqui ficam as variações do mapa.
import { N, R, T, K, forma, oval, risco } from '../traco.js';
import { bl, pol, ov, cordao, pesponto, botao, xis, dentroDe } from '../traco.js';
import { C, LN, av, c } from '../cores.js';
import { desenho } from '../registro.js';
import * as P from './plantas.js';

const folha = (k) => C().folha[k];
const d = (nome, fn, op) => desenho(nome, fn, op);
const arv = (nome, fn) => d(nome, fn, { contorno: 6, linha: true });
// paleta própria de uma copa: escuro, médio, claro, brilho
const tons = (...l) => l.map(c);

// as cores da copa de cada árvore, da mais escura à mais clara; os brotos (brotos.js) usam as mesmas
export const COPAS = {
  arvore: (v) => folha(v === 2 ? 1 : 0),
  pinheiro: (v) => folha(v === 2 ? 0 : 1),
  salgueiro: (v) => folha(v === 1 ? 1 : 0),
  bordo: (v) => (v === 1 ? tons('#5a1c24', '#a33232', '#d65a36', '#f0a04a') : tons('#6b2a1c', '#b8501f', '#e58a2f', '#f7c45a')),
  betula: () => tons('#8a6a1c', '#c99a24', '#ecc43c', '#ffe680'),
  pinheiroNeve: () => tons('#12343a', '#205056', '#2f6e70', '#5b9c98'),
  arvoreGrande: (v) => folha(v === 1 ? 1 : 0),
  coqueiro: () => folha(0),
};
// a altura do corte de cada toco, onde os brotos nascem
export const corteDoToco = (v) => 27 + v * 6;

// ---- árvores
for (let v = 0; v < 3; v++) {
  arv(`arvore${v}`, (g) => (N ? P.seca(g) : P.frondosa(g, COPAS.arvore(v), v % 2)));
  arv(`pinheiro${v}`, (g) => (g.scale(1, 0.9 + v * 0.09), P.abeto(g, COPAS.pinheiro(v))));
  // salgueiro: copa caída em franjas
  arv(`salgueiro${v}`, (g) => {
    P.tronco(g, 96, 17);
    const f = COPAS.salgueiro(v);
    P.massa(g, -34, -134, 44, f, 0);
    P.massa(g, 36, -138, 40, f, 0);
    P.massa(g, 2, -168, 48, f, 1);
    for (let k = 0; k < 13; k++) {
      const x = -72 + k * 12 + R(-4, 4);
      const y = -130 + Math.abs(k - 6) * 3;
      const comp = R(46, 82);
      for (let i = 1; i < 6; i++) P.folhinha(
        g, x + Math.sin(i + k) * 3, y + (i * comp) / 6, 15, 1.57 + R(-0.5, 0.5), 4.4, f[1 + (i % 3)], null
      );
    }
    P.massa(g, -4, -150, 38, f, 1);
  });
  arv(`bordo${v}`, (g) => {
    P.tronco(g, 92, 15);
    const f = COPAS.bordo(v);
    const m = [[-34, -108, 36], [38, -112, 38], [0, -100, 34], [-18, -156, 42], [28, -160, 34], [4, -196, 30]];
    m.forEach(([x, y, r], i) => P.massa(g, x + (v - 1) * 4, y, r, f, i < 3 ? 1 : 0));
    pesponto(g, [[-4, -20], [-2, -74]], c('#f7e7c4'), 12, 5);
  });
  arv(`betula${v}`, (g) => {
    cordao(g, [[0, 4], [v * 3 - 3, -70], [2, -150]], 15, c('#e9e2d0'), 3);
    cordao(g, [[0, -96], [-18, -124]], 6, c('#e9e2d0'), 2.6);
    for (let k = 0; k < 9; k++) {
      const y = -14 - k * 15;
      risco(g, [[R(-8, 0), y], [R(2, 9), y - R(1, 4)]], 3.6);
    }
    const f = COPAS.betula(v);
    const m = [[-22, -148, 30], [24, -152, 32], [-6, -184, 36], [14, -214, 24]];
    m.forEach(([x, y, r], i) => P.massa(g, x + (v - 1) * 5, y, r, f, i % 2));
  });
  arv(`pinheiroNeve${v}`, (g) => {
    g.scale(1, 0.92 + v * 0.08);
    P.abeto(g, COPAS.pinheiroNeve(v));
    for (let i = 0; i < 5; i++) {
      const y = -34 - i * 45 - (82 - i * 4);
      const w = 40 - i * 4;
      bl(
        g,
        [
          [0, y - 4, 1], [w * 0.5, y + 24], [w, y + 40], [w * 0.55, y + 36], [w * 0.2, y + 46], [-w * 0.2, y + 32], [-w * 0.6, y + 42],
          [-w, y + 38], [-w * 0.5, y + 22]
        ],
        c('#f2f4fb'),
        2.6
      );
    }
  });
  arv(`arvoreGrande${v}`, (g) => {
    g.save();
    g.scale(1.5, 1.15);
    P.tronco(g, 110, 24);
    g.restore();
    const f = COPAS.arvoreGrande(v);
    if (!N) {
      const m = [
        [-86, -146, 56], [82, -152, 58], [-30, -130, 50], [34, -134, 48], [-58, -214, 60], [54, -220, 56], [0, -184, 62], [4, -262, 52]
      ];
      m.forEach(([x, y, r], i) => P.massa(g, x + (v - 1) * 6, y, r, f, i < 4 ? 1 : 0));
    } else {
      g.save();
      g.translate(0, -20);
      g.scale(1.4, 1.3);
      P.seca(g);
      g.restore();
    }
    bl(g, [[-20, -70, 1], [12, -76, 1], [16, -40, 1], [-18, -36, 1]], c('#a8714a'), 2.6);
    pesponto(g, [[-20, -70], [12, -76], [16, -40], [-18, -36], [-20, -70]], c('#f7e7c4'), 10, 4);
    botao(g, 24, -100, 9, c('#e8b64c'));
  });
  arv(`arvoreSeca${v}`, (g) => {
    const cor = c('#8a6a58');
    cordao(g, [[0, 4], [-3 + v * 3, -60], [2, -128]], 12, cor, 3.4);
    const galhos = [
      [[0, -52], [-30, -82], [-38, -112]],
      [[2, -76], [30, -100], [36, -134]],
      [[0, -104], [-20, -136], [-18, -160]],
      [[2, -120], [16, -150], [12, -168]]
    ];
    galhos.forEach((l, i) => {
      cordao(g, l, 6, cor, 2.8);
      const [x, y] = l.at(-1);
      ov(g, x, y - 3, 5, 5, c(['#d8434e', '#e8b64c', '#3f7a76', '#f1e6cc'][(i + v) % 4]), 2);
    });
  });
  arv(`arvoreQueimada${v}`, (g) => {
    const cor = c('#3c3036');
    pol(
      g,
      [[-20, 4], [-12, -14], [-11, -92 - v * 12], [-2, -78], [4, -116], [8, -84], [15, -96 - v * 6], [14, -16], [24, 5], [2, 0]],
      cor,
      3.4
    );
    cordao(g, [[-6, -54], [-30, -76], [-34, -98]], 6, cor, 2.8);
    cordao(g, [[9, -66], [30, -80], [38, -76]], 5, cor, 2.8);
    for (const [x, y] of [[-34, -100], [39, -77], [4, -117]]) for (let i = 0; i < 4; i++) risco(
      g,
      [[x, y], [x + R(-12, 12), y - R(4, 18)]],
      1.8,
      c('#a89890')
    );
    if (N) oval(g, 0, -50, 4, 6, '#ff5a3a');
    else oval(g, 1, -40, 4, 8, '#ff8a2f');
  });
  arv(`coqueiro${v}`, (g) => {
    const x = v * 8 - 8;
    for (let k = 0; k < 7; k++) {
      const qx = (x * k * k) / 36;
      ov(g, qx, -12 - k * 21, 15 - k * 0.6, 13, c(k % 2 ? '#b5453e' : '#c39a66'), 2.8);
      for (const s of [-6, 0, 6]) risco(g, [[qx - 12, -12 - k * 21 + s], [qx + 12, -15 - k * 21 + s]], 1.4);
    }
    const tx = (x * 36) / 36;
    for (const [a, l] of [[-2.9, 74], [-0.25, 76], [-2.3, 66], [-0.85, 68], [-1.6, 50], [2.7, 52], [0.45, 54]]) {
      const ex = tx + Math.cos(a) * l;
      const ey = -156 + Math.sin(a) * l * 0.7;
      bl(
        g,
        [[tx, -156, 1], [(tx + ex) / 2, (ey - 156) / 2 - 22], [ex, ey + 14, 1], [(tx + ex) / 2, (ey - 156) / 2 - 2]],
        COPAS.coqueiro(v)[2 + (l % 2)],
        3
      );
    }
    for (const dx of [-9, 8]) botao(g, tx + dx, -146, 9, c('#8a5a3c'));
  });
  arv(`cogumeloGigante${v}`, (g) => {
    g.scale(1 - v * 0.08, 1 - v * 0.05);
    pol(g, [[-22, 2], [-15, -92], [16, -92], [24, 2]], c('#ecd9ae'), 3.4);
    pesponto(g, [[0, -8], [1, -80]], c('#a8714a'), 14, 6);
    const chapeu = [[-70, -86, 1], [-62, -136], [-24, -170], [22, -172], [62, -138], [72, -86, 1], [24, -74], [-24, -76]];
    dentroDe(
      g,
      chapeu,
      c(N ? '#46c9bb' : '#c8433e'),
      () => forma(g, [[10, -220], [28, -130], [10, -40], [120, -60], [120, -220]], c('#912c3a')),
      4
    );
    for (const a of [-38, 2, 40]) risco(g, [[0, -172], [a * 0.8, -130], [a, -80]], 2.2);
    for (
      const [x, y, cor] of [
        [-44, -140, '#f5d26a'], [-10, -166, '#f2b7c4'], [34, -156, '#9fe8ff'], [50, -124, '#f5d26a'], [-52, -112, '#f4ead0']
      ]
    ) {
      cordao(g, [[x, y], [x * 1.18, y - 18]], 2.4, c('#e8e4ee'), 1.4);
      ov(g, x * 1.18, y - 20, 6.5, 6.5, c(cor), 2.2);
    }
  });
}

// ---- pedras
const pedrona = (g, v, neve, veio) => {
  g.save();
  g.scale(v % 2 ? -1.06 : 1.06, 1 + v * 0.05);
  P.rocha(g, v % 2);
  g.restore();
  pol(g, [[-32, -34], [-8, -40], [-4, -18], [-28, -14]], c('#7d7a92'), 2.4);
  pesponto(g, [[-32, -34], [-8, -40], [-4, -18], [-28, -14], [-32, -34]], c('#f7e7c4'), 9, 3.6);
  if (neve) bl(
    g,
    [[-46, -34], [-36, -56], [-14, -54], [4, -72], [30, -62], [50, -44], [34, -38], [18, -44], [0, -36], [-20, -42]],
    c('#f4f6fd'),
    2.8
  );
  if (veio) for (const [cor, y] of [['#3d2c30', -28], ['#c87048', -14]]) risco(
    g,
    [[-22, y], [0, y - 9], [14, y + 2], [36, y - 8]],
    5,
    c(cor)
  );
};
for (let v = 0; v < 3; v++) {
  d(`pedregulho${v}`, (g) => (g.scale(1.18, 1.12), P.rocha(g, v % 2), v === 2 && oval(g, -20, -46, 10, 6, folha(0)[2])), { contorno: 5.5 });
  d(`rocha${v}`, (g) => pedrona(g, v, false), { contorno: 5.5 });
  d(`rochaNeve${v}`, (g) => pedrona(g, v, true), { contorno: 5.5 });
  d(`veio${v}`, (g) => (g.scale(1.1, 1.1), pedrona(g, v, false, true)), { contorno: 5.5 });
  // paredão: degrau alto que passa da largura do bloco para emendar com os vizinhos
  d(`paredao${v}`, (g) => {
    const h = 96 + v * 9;
    dentroDe(g, [
      [-42, 6, 1], [-40, -h * 0.6], [-30, -h, 1], [2, -h - 8 - v * 3], [30, -h + 2, 1], [42, -h * 0.55], [43, 6, 1]
    ], C().pedra[0], () => {
      forma(g, [[-60, -h - 30], [60, -h - 30], [42, -h + 16], [6, -h + 26], [-36, -h + 14]], C().pedra[2]);
      forma(g, [[-60, 20], [-44, -h], [-16, -h + 20], [-20, -30], [-6, 20]], C().pedra[1]);
    }, 4);
    risco(g, [[-20, -h + 20], [-10, -h * 0.55], [-22, -h * 0.3]], 3);
    risco(g, [[18, -h + 24], [24, -h * 0.5], [12, -18]], 3);
    pesponto(g, [[-30, -h + 14], [0, -h + 22], [32, -h + 12]], c('#f7e7c4'), 12, 4);
  }, { contorno: 5 });
}

// ---- o que se cata (cheio e vazio)
const vara = (g, l, w = 5) => cordao(g, l, w, C().tr[2], 2.6);
for (let v = 0; v < 2; v++) {
  d(`arbusto${v}`, (g) => {
    for (const [x, y] of [[-30, -46], [-12, -62], [14, -58], [32, -40], [2, -70]]) vara(g, [[0, 0], [x * 0.5, y * 0.55], [x, y]]);
    for (
      const [x, y] of [[-30, -46], [32, -40], [-12, -62], [14, -58], [2, -70], [-20, -30], [22, -26]]
    ) P.folhinha(g, x, y, 22, R(-3, 0.3), 7, folha(v)[2], folha(v)[3]);
    pesponto(g, [[-10, -12], [12, -14]], c('#d23a42'), 8, 6);
  });
  d(`arbustoVazio${v}`, (g) => {
    for (const [x, y] of [[-16, -22], [2, -28], [18, -18]]) vara(g, [[0, 0], [x * 0.5, y * 0.6], [x, y]], 4);
  });
  d(`moita${v}`, (g) => {
    for (const [a, h] of [[-0.85, 50], [0.85, 52], [-0.45, 66], [0.45, 64], [-0.15, 78], [0.18, 74]])
      bl(
        g,
        [[a * 14 - 7, 0, 1], [a * 36 - 6, -h * 0.6], [Math.sin(a) * h * 1.05, -h, 1], [a * 36 + 6, -h * 0.55], [a * 14 + 7, 0, 1]],
        c(v ? '#cdb34a' : '#b9b84e'),
        3
      );
    cordao(g, [[-18, -22], [0, -18], [19, -23]], 7, c('#d23a42'), 2.4);
  });
  d(`moitaVazia${v}`, (g) => {
    for (const a of [-12, -4, 4, 12]) pol(g, [[a - 4, 0], [a - 3, -14 - v * 3], [a + 3, -12], [a + 4, 0]], c('#b9a04e'), 2.4);
  });
  const pe = (g, frutas) => {
    P.tronco(g, 22, 9);
    const f = folha(v ? 1 : 0);
    P.massa(g, -20, -38, 24, f, 0);
    P.massa(g, 22, -40, 23, f, 0);
    P.massa(g, 0, -54, 30, f, 1);
    if (frutas) for (const [x, y] of [[-28, -40], [-8, -62], [16, -56], [28, -34], [0, -34]]) botao(g, x, y, 8, c('#e0465a'), c('#ff7a80'));
  };
  d(`frutinha${v}`, (g) => pe(g, true), { linha: true });
  d(`frutinhaVazia${v}`, (g) => pe(g, false), { linha: true });
  d(`toco${v}`, (g) => {
    P.tronco(g, 24 + v * 6, 19);
    ov(g, 0, -corteDoToco(v), 18, 9, C().pele[0]);
    ov(g, 0, -corteDoToco(v), 8, 4, C().pele[1], 1.6);
  });
  d(`cogumelo${v}`, (g) => (g.scale(0.55 + v * 0.06, 0.55 + v * 0.06), P.alfin(g)), { contorno: 4.6 });
  d(`pedra${v}`, (g) => {
    for (const [x, y, k] of [[-12, -8, 0.5], [13, -7, 0.42], [1, -17, 0.56]])
      bl(
        g,
        [
          [x - 24 * k, y + 14 * k, 1], [x - 20 * k, y - 14 * k], [x + 6 * k, y - 22 * k], [x + 26 * k, y - 4 * k],
          [x + 22 * k, y + 16 * k, 1]
        ],
        c(v ? '#b5aea6' : '#a39ea4'),
        3
      );
  });
  d(`silex${v}`, (g) => {
    pol(g, [[-18, 0], [-12, -30], [-1, -18], [10, -38], [19, -4], [2, 3]], c('#64758a'));
    risco(g, [[-11, -25], [-7, -4]], 3, c('#cfe0ec'));
    risco(g, [[9, -32], [6, -8]], 3, c('#cfe0ec'));
    xis(g, -24 + v * 46, -22, 5, c('#f7e7c4'));
  });
}
d('graveto0', (g) => {
  vara(g, [[-30, -2], [-2, -12], [28, -20]], 6);
  vara(g, [[-4, -12], [-10, -27]], 4);
  vara(g, [[-20, 6], [8, -2], [26, -6]], 5);
}, { contorno: 4 });
d('graveto1', (g) => {
  vara(g, [[-26, -16], [2, -7], [30, -2]], 6);
  vara(g, [[2, -7], [8, -23]], 4);
  vara(g, [[-14, 4], [-2, -16]], 4);
}, { contorno: 4 });
d('capim0', (g) => {
  for (const [a, h] of [[-0.6, 34], [0, 44], [0.6, 32], [-0.25, 40], [0.3, 38]])
    bl(
      g,
      [[a * 8 - 5, 0, 1], [a * 22 - 4, -h * 0.6], [Math.sin(a) * h, -h, 1], [a * 22 + 4, -h * 0.5], [a * 8 + 5, 0, 1]],
      c('#d5c25a'),
      2.6
    );
});

// ---- o que o mapa novo traz para catar
const par = (nome, cheio, vazio, op) => {
  d(`${nome}0`, cheio, op);
  if (vazio) d(`${nome}Vazio0`, vazio, op);
};
const toquinhos = (g, cor) => {
  for (const x of [-14, -5, 5, 13]) pol(g, [[x - 3, 0], [x - 2, -11], [x + 3, -9], [x + 3, 0]], c(cor), 2.2);
};
par('tronco', (g) => {
  pol(g, [[-42, -4], [-38, -30], [38, -36], [44, -8]], c('#9a6a48'), 3.4);
  for (let x = -22; x < 30; x += 11) risco(g, [[x, -30], [x + 3, -6]], 2.4, c('#c9a060'));
  ov(g, -40, -17, 11, 16, c('#d9b27a'), 3.4);
  ov(g, -40, -17, 4, 6, K, 0);
  ov(g, 42, -22, 9, 16, c('#b08a58'), 3);
});
par('capimAlto', (g) => {
  for (const [a, h] of [[-0.8, 56], [0.8, 60], [-0.5, 78], [0.5, 74], [-0.2, 92], [0.2, 86], [0, 70]])
    bl(
      g,
      [[a * 16 - 7, 0, 1], [a * 34 - 6, -h * 0.6], [Math.sin(a) * h * 0.85, -h, 1], [a * 34 + 6, -h * 0.55], [a * 16 + 7, 0, 1]],
      c(a < 0 ? '#a8b852' : '#c8c05c'),
      3
    );
}, (g) => toquinhos(g, '#a8b852'));
par('junco', (g) => {
  for (const [x, h, i] of [[-18, 70, 0], [-6, 96, 1], [7, 82, 2], [18, 62, 3]]) {
    cordao(g, [[x * 0.4, 0], [x, -h * 0.5], [x * 1.3, -h]], 4.6, c('#5f8a4a'), 2.6);
    botao(g, x * 1.3, -h - 6, 8, c(['#8a5a3c', '#a8714a', '#8a5a3c', '#b5453e'][i]));
  }
  for (const s of [-1, 1]) bl(g, [[s * 4, 0, 1], [s * 24, -26], [s * 34, -46, 1], [s * 16, -20]], c('#6f9a52'), 2.6);
}, (g) => toquinhos(g, '#5f8a4a'));
par('trigo', (g) => {
  for (const [x, h] of [[-20, 50], [-8, 66], [6, 58], [19, 48], [0, 44]]) {
    cordao(g, [[x * 0.3, 0], [x, -h]], 3.4, c('#c9a030'), 2.4);
    for (let k = 0; k < 4; k++) ov(g, x + (k % 2 ? 4 : -4), -h + k * 7, 4.6, 5.4, c('#f2c84a'), 2);
  }
}, (g) => toquinhos(g, '#c9a030'));
const dedal = (g, comMel) => {
  cordao(g, [[24, 4], [20, -40], [2, -74], [-18, -78]], 8, c('#8a5a3c'), 3);
  cordao(g, [[-14, -76], [-14, -60]], 2.6, c('#c9b46a'), 1.4);
  bl(g, [[-32, -22, 1], [-29, -52], [-14, -62], [1, -52], [4, -22, 1]], c('#c9ced8'), 3);
  for (let j = 0; j < 3; j++) for (let k = 0; k < 4; k++) oval(g, -26 + k * 8 + (j % 2) * 4, -48 + j * 8, 2, 2, c('#8d93a4'));
  ov(g, -14, -22, 18, 6, K, 2);
  if (comMel) {
    bl(g, [[-30, -22], [-24, -10], [-16, -20], [-9, -2], [-4, -18], [2, -22]], '#ffbf3a', 2.4);
    for (const [x, y] of [[-44, -52], [14, -34], [-2, -74]]) {
      botao(g, x, y, 6, c('#f2b02c'), c('#3d2c30'));
      oval(g, x - 5, y - 8, 4, 3, '#ffffff');
      oval(g, x + 5, y - 8, 4, 3, '#ffffff');
    }
  }
};
par('colmeia', (g) => dedal(g, true), (g) => dedal(g, false));
par('abobora', (g) => {
  for (const [x, a] of [[-17, 15], [17, 15], [0, 20]]) ov(g, x, -19, a, 20, c(x ? '#d9742a' : '#ee8a30'), 3);
  cordao(g, [[0, -38], [-3, -48], [-13, -50]], 6, c('#6d8a45'), 2.6);
  P.folhinha(g, 4, -38, 22, -0.3, 8, folha(0)[2], folha(0)[3]);
  pesponto(g, [[0, -34], [0, -6]], c('#f7c98a'), 9, 3.6);
});
const barro = (g, cheio) => {
  bl(g, [[-32, 0, 1], [-28, -12], [-12, -22], [8, -20], [28, -12], [33, 0, 1], [4, 6]], c('#b46a48'), 3.2);
  if (cheio) bl(g, [[-14, -18], [-4, -30], [12, -28], [18, -16]], c('#c98058'), 3);
  for (const x of [-8, 0, 8]) ov(g, x, -11, 3, 5, c('#8a4a34'), 1.4);
};
par('argila', (g) => barro(g, true), (g) => barro(g, false));
par('cogumeloAzul', (g) => {
  for (const [x, k] of [[-15, 0.7], [11, 1]]) {
    pol(g, [[x - 5 * k, 2], [x - 4 * k, -22 * k], [x + 5 * k, -22 * k], [x + 6 * k, 2]], c('#d8d0ea'), 2.6);
    bl(
      g,
      [[x - 20 * k, -18 * k, 1], [x - 16 * k, -34 * k], [x, -42 * k], [x + 16 * k, -34 * k], [x + 20 * k, -18 * k, 1], [x, -13 * k]],
      '#4a9ae8',
      3
    );
    for (const dx of [-8, 3]) oval(g, x + dx * k, -30 * k + dx * 0.3, 3.4 * k, 3.4 * k, '#d8faff');
  }
});
par('concha', (g) => {
  bl(g, [[-18, -10], [-12, -24], [0, -28], [12, -24], [18, -10], [6, 2, 1], [-6, 2, 1]], c('#f4ded8'), 2.8);
  for (const a of [-0.7, 0, 0.7]) risco(g, [[0, 0], [a * 19, -23]], 1.8, c('#c9959a'));
  botao(g, 0, -10, 4.4, c('#cfe8ee'));
}, null, { contorno: 4 });
par('madeiraBoia', (g) => {
  cordao(g, [[-36, -6], [-10, -16], [14, -10], [36, -18]], 13, c('#d8cbb0'), 3);
  cordao(g, [[-6, -15], [-14, -30]], 6, c('#d8cbb0'), 3);
  for (const x of [-22, 4, 22]) ov(g, x, -12, 3, 2, c('#8a7a68'), 0);
});
par('ossada', (g) => {
  for (const l of [[[-30, -4], [2, -20]], [[-8, -2], [26, -12]]]) {
    cordao(g, l, 7, c('#f1e6cc'), 3);
    for (const [x, y] of l) ov(g, x, y, 7, 7, c('#f1e6cc'), 2.4);
  }
  ov(g, 12, -20, 15, 14, c('#f1e6cc'), 3);
  oval(g, 7, -21, 3.6, 4.4, K);
  oval(g, 18, -21, 3.6, 4.4, K);
  for (let i = 0; i < 6; i++) ov(g, -18 + R(-8, 8), -24 + R(-6, 6), 6, 5, c('#d8d2c8'), 1.6);
});
const ninho = (g, penas) => {
  ov(g, 0, -12, 30, 15, c('#a8824a'), 3);
  ov(g, 0, -16, 19, 8, c('#6f4a38'), 2);
  for (let i = 0; i < 16; i++) risco(g, [[R(-30, 26), R(-18, -2)], [R(-26, 30), R(-22, 0)]], 2, c(i % 2 ? '#d9b27a' : '#8a5a3c'));
  if (penas) for (const [x, a] of [[-12, -1.9], [8, -1.2], [16, -0.8]]) P.folhinha(g, x, -16, 28, a, 6.5, c('#f1ead8'), c('#c9b9d8'), true);
};
par('ninho', (g) => ninho(g, true), (g) => ninho(g, false));
// um montinho de terra com o buraco escuro e palha na boca
par('tocaRato', (g) => {
  bl(g, [[-38, 0], [-32, -18], [-10, -32], [18, -29], [36, -12], [38, 0]], c('#8a6444'), 3.2);
  ov(g, 2, -9, 16, 11, c('#2a1c22'), 2.6);
  for (let i = 0; i < 7; i++) risco(g, [[R(-26, 26), R(-6, 2)], [R(-30, 30), R(-9, 3)]], 2.2, c('#d9b27a'));
});
// o monte de terra da toupeira, com o buraco no alto
par('montinho', (g) => {
  bl(g, [[-42, 0], [-30, -16], [-12, -28], [12, -28], [30, -15], [42, 0], [0, 5]], c('#8a6244'), 3.4);
  bl(g, [[-34, -3], [-16, -12], [4, -9], [24, -12], [36, -2], [0, 3]], c('#a87c58'), 0);
  ov(g, 0, -26, 13, 6, c('#2a1c22'), 2.6);
  for (const [x, y, r] of [[-26, -8, 5], [22, -7, 6], [-6, -14, 4], [40, 1, 4]]) ov(g, x, y, r, r * 0.75, c('#6f4a34'), 1.8);
});
// duas lajes encostadas, com o vão escuro onde o lagarto se mete
par('fresta', (g) => {
  bl(g, [[-40, 0], [-38, -14], [-20, -24], [2, -22], [8, -8], [4, 0]], c('#9a93a4'), 3.2);
  bl(g, [[-6, 0], [2, -20], [24, -26], [40, -10], [40, 0]], c('#837c90'), 3.2);
  bl(g, [[-10, 0], [-2, -15], [8, -13], [12, 0]], c('#2a1c22'), 2.4);
  for (const [x, y] of [[-28, -13], [-16, -17], [26, -15]]) risco(g, [[x, y], [x + 8, y - 2]], 2.4, c('#c9c4d6'));
});
// o toco oco onde o esquilo mora, com o estoque de bolotas na boca
par('tocoOco', (g) => {
  bl(g, [[-36, 0], [-26, -14], [-26, -50], [-14, -58], [18, -58], [28, -48], [27, -14], [38, 0]], c('#8a5a3c'), 3.4);
  ov(g, 1, -54, 26, 9, c('#d9b27a'), 3);
  ov(g, 1, -54, 14, 4.6, c('#b98a54'), 1.8);
  ov(g, 2, -26, 12, 15, c('#2a1c22'), 2.6);
  for (const [x, y] of [[-14, -2], [16, -3], [24, 0]]) {
    ov(g, x, y - 4, 5, 6, c('#c4854f'), 2);
    ov(g, x, y - 9, 5.6, 3, c('#6f4a38'), 1.6);
  }
});
// a barraquinha torta dos goblins, com o osso na ponta e, enquanto ninguém pega, o espeto de carne
const acampamento = (g, cheio) => {
  cordao(g, [[-46, 0], [-4, -84]], 6, c('#7a5238'));
  cordao(g, [[40, 0], [-14, -84]], 6, c('#7a5238'));
  bl(g, [[-52, 0, 1], [-34, -36], [-9, -74, 1], [16, -42], [38, 0, 1]], c('#b98a54'), 3.4);
  pol(g, [[-22, 0], [-8, -46], [10, 0]], c('#3a2630'), 2.8);
  pol(g, [[14, -30], [27, -26], [24, -12], [12, -16]], c('#8fb04a'), 2.2);
  pesponto(g, [[-34, -30], [-14, -62]], c('#f7e7c4'), 9, 4);
  ov(g, -9, -88, 9, 7.5, c('#f1ead8'), 2.6);
  for (const x of [-12, -5]) oval(g, x, -88, 2, 2.4, c('#2a1c22'));
  if (!cheio) return;
  cordao(g, [[50, 2], [58, -34]], 4, c('#7a5238'));
  bl(g, [[46, -28], [52, -46], [68, -44], [68, -26], [56, -20]], c('#a8553a'), 2.8);
};
par('acampamento', (g) => acampamento(g, true), (g) => acampamento(g, false));
par('sucata', (g) => {
  pol(g, [[-28, -26], [-4, -32], [0, -10], [-24, -4]], c('#9aa3a8'));
  pol(g, [[-21, -22], [-10, -25], [-8, -14], [-20, -11]], c('#5d5a66'), 2);
  ov(g, 14, -14, 15, 9, c('#b08a58'), 3);
  ov(g, 14, -14, 7, 4, K, 0);
  for (let k = 0; k < 5; k++) pol(
    g,
    [[-2 + k * 5, -4 - k * 4], [3 + k * 5, -6 - k * 4], [5 + k * 5, -1 - k * 4], [k * 5, 1 - k * 4]],
    c('#c9ced8'),
    1.6
  );
});
par('cristal', (g) => {
  pol(g, [[-20, 0], [-25, -28], [-12, -48], [0, -26], [-2, 0]], '#5fc8e8', 3);
  pol(g, [[-4, 0], [0, -34], [12, -62], [24, -30], [16, 0]], '#8fe4f4', 3);
  risco(g, [[5, -20], [11, -50]], 3.4, '#ffffff');
  risco(g, [[-17, -20], [-13, -38]], 3, '#eaffff');
});
par('carvaoSolto', (g) => {
  for (const [x, y, k] of [[-14, -8, 0.6], [14, -6, 0.5], [0, -18, 0.62]]) {
    bl(
      g,
      [
        [x - 22 * k, y + 12 * k, 1], [x - 18 * k, y - 14 * k, 1], [x + 8 * k, y - 20 * k, 1], [x + 24 * k, y, 1],
        [x + 12 * k, y + 16 * k, 1]
      ],
      c('#423a48'),
      3
    );
    risco(g, [[x - 10 * k, y - 8 * k], [x + 6 * k, y - 12 * k]], 2.6, c('#9a90a8'));
  }
});
par('peleSeca', (g) => {
  for (const x of [-30, 30]) {
    cordao(g, [[x, 4], [x * 0.94, -60]], 5, c('#c9ced8'), 2.4);
    ov(g, x * 0.94, -63, 6, 6, c('#d8434e'), 2);
  }
  pol(g, [[-23, -52], [-6, -46], [8, -54], [24, -50], [17, -34], [24, -12], [6, -18], [-12, -10], [-22, -16], [-15, -32]], c('#b4825a'));
  pesponto(g, [[-23, -52], [-28, -58]], c('#f7e7c4'), 6, 4);
  pesponto(g, [[24, -50], [28, -58]], c('#f7e7c4'), 6, 4);
  pesponto(g, [[-10, -40], [10, -28]], c('#8a5a44'), 10, 4);
});
