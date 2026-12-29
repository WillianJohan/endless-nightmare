// O povinho do dia: goblin, duende, ogro, cogumelinho e as fadinhas. Os três primeiros saem do mesmo molde de corpo em pé, com
// proporção, roupa e cara próprias. O que viram à noite está em monstroes.js.
import { pesponto, botao, xis, dentroDe } from '../traco.js';
import { bicho } from './registro.js';
import { bl, pol, ov, cordao, risco, oval, forma, K } from './comum.js';

// o molde: pernas, braço de trás, tronco, cabeça e, por cima, o braço que segura a arma. `quadril` e `ombro` são alturas (negativas)
// `arma` vai na mão da frente e `outra`, se houver, na de trás; as duas sobem no aviso
// `noCorpo` e `naCabeca` são peças a mais, postas logo depois do tronco e da cabeça (olhos que piscam, boca na barriga)
export function emPe(tipo, { avesso = false, e, alto, quadril, ombro, abre, perna, pe, pele, sombra, grosso, tronco, cabeca, pescoco, arma, outra, mao = [30, 10], noCorpo = [], naCabeca = [], ...resto }) {
  const p = (n, x, cor, fase) => ({
    n, papel: 'perna', fase, pivo: [x, quadril],
    fn: (g) => {
      cordao(g, [[x, quadril - 4], [x + 1, -8]], perna, cor, 2.4);
      bl(g, [[x - 9, 0, 1], [x - 9, -11], [x + 5, -13], [x + 17, -5], [x + 17, 0, 1]], pe, 2.6);
    },
  });
  const braco = (n, x, cor, fase, extra) => ({
    n, papel: 'braco', fase, arma: !!extra, pivo: [x, ombro],
    fn: (g) => {
      const [dx, dy] = mao;
      if (extra) {
        // inclinada para a frente, para não tapar a cara
        g.save();
        g.translate(x + dx, ombro + dy);
        g.rotate(0.75);
        extra(g, 0, 0);
        g.restore();
      }
      cordao(g, [[x, ombro], [x + dx * 0.4, ombro + dy + 9], [x + dx, ombro + dy]], grosso, cor, 2.6);
      ov(g, x + dx, ombro + dy, grosso * 0.72, grosso * 0.68, cor, 2.4);
    },
  });
  bicho(tipo, avesso, {
    ...resto,
    e,
    alto,
    pecas: [
      braco('b0', abre, sombra, 1, outra),
      p('p0', -abre * 0.7, sombra, 1),
      p('p1', abre * 0.7, pele, 0),
      { n: 'corpo', papel: 'corpo', fn: tronco },
      ...noCorpo,
      { n: 'cabeca', papel: 'cabeca', pivo: pescoco, fn: cabeca },
      ...naCabeca.map((p) => ({ na: 'cabeca', ...p })),
      braco('b1', -abre * 0.55, pele, 0, arma),
    ],
  });
}
const olho = (g, x, y, r, cor = '#fff3d6') => {
  ov(g, x, y, r, r * 1.05, cor, 2.4);
  oval(g, x + r * 0.28, y + 1, r * 0.42, r * 0.52, K);
};
const orelha = (g, l, cor, dentroCor) => {
  bl(g, l, cor, 3);
  const [cx, cy] = [l.reduce((s, q) => s + q[0], 0) / l.length, l.reduce((s, q) => s + q[1], 0) / l.length];
  forma(g, l.map(([x, y, k]) => [cx + (x - cx) * 0.52, cy + (y - cy) * 0.52, k]), dentroCor);
};

// ---- goblin: cabeçudo, orelhas compridas, colete de couro e porrete
emPe('goblin', {
  e: 0.88, alto: 104, quadril: -26, ombro: -48, abre: 13, perna: 9, pe: '#5b3a2c', pele: '#8fb04a', sombra: '#64803a', grosso: 9, pescoco: [2, -56], mao: [36, 14],
  tronco: (g) => {
    dentroDe(g, [[-19, -22, 1], [-22, -44], [-14, -58], [14, -58], [21, -42], [20, -22, 1], [0, -17]], '#8a5636', () => {
      forma(g, [[4, -64], [30, -60], [30, -10], [8, -10]], '#a56c44');
      forma(g, [[-30, -28], [30, -28], [30, -10], [-30, -10]], '#5b3a2c');
    }, 3.2);
    pesponto(g, [[3, -56], [4, -30]], '#f7e7c4', 8, 4);
    ov(g, 3, -27, 5, 5, '#d9a441', 2.2);
  },
  cabeca: (g) => {
    orelha(g, [[-14, -78], [-34, -96], [-58, -98, 1], [-42, -76], [-16, -64]], '#8fb04a', '#d98a72');
    dentroDe(g, [[-24, -74], [-14, -98], [12, -102], [34, -86], [36, -68], [18, -54], [-12, -54]], '#9dbf55', () =>
      forma(g, [[-40, -66], [0, -62], [44, -66], [40, -40], [-40, -40]], '#7c9c42'), 3.4);
    bl(g, [[28, -80], [50, -74], [54, -66], [44, -62], [28, -66]], '#8fb04a', 2.8);
    olho(g, 8, -80, 8.5, '#ffe07a');
    olho(g, 27, -83, 7, '#ffe07a');
    risco(g, [[-3, -92], [16, -87]], 4.6);
    risco(g, [[22, -90], [34, -94]], 4.2);
    risco(g, [[4, -63], [18, -59], [32, -63]], 3.4);
    for (const x of [11, 25]) pol(g, [[x - 3.5, -61], [x, -70], [x + 3.5, -61]], '#fff3d6', 1.8);
    // três fiapos de cabelo
    for (const [x, d] of [[-4, -9], [4, -1], [11, 8]]) risco(g, [[x, -100], [x + d, -114]], 3.6);
  },
  arma: (g, x, y) => {
    bl(g, [[x - 5, y + 13, 1], [x - 2, y - 14], [x + 2, y - 40], [x + 17, y - 44], [x + 19, y - 28], [x + 7, y + 13, 1]], '#a8794e', 3);
    pol(g, [[x + 17, y - 38], [x + 28, y - 40], [x + 18, y - 31]], '#e9e0cc', 2);
    pol(g, [[x + 1, y - 38], [x - 9, y - 43], [x + 1, y - 30]], '#e9e0cc', 2);
  },
});

// ---- duende: miúdo, gorro pontudo que cai para trás, barba e um saco nas costas
// `cor`: o gorro, a sombra dele, o pompom e o saco. Os da vila de duendes (dados/aldeias.js) mudam essas cores e o jeito da bolsa
const duende = (tipo, cor, sacola = false) => emPe(tipo, {
  e: 0.78, alto: 104, quadril: -20, ombro: -40, abre: 10, perna: 8, pe: '#3e5f8a', pele: '#e8b48c', sombra: '#b9825f', grosso: 7.5, pescoco: [2, -48], mao: [24, 6],
  tronco: (g) => {
    // o saco do que já levou, ou uma bolsinha a tiracolo
    if (sacola) {
      cordao(g, [[10, -48], [-22, -26]], 3.4, '#7a5634', 2);
      bl(g, [[-34, -30, 1], [-16, -32, 1], [-14, -16], [-24, -9], [-36, -16]], cor.saco, 3);
      botao(g, -25, -24, 4, cor.pompom);
    } else {
      bl(g, [[-14, -52], [-30, -58], [-46, -44], [-44, -22], [-26, -14], [-12, -22]], cor.saco, 3);
      pol(g, [[-40, -40], [-28, -42], [-27, -30], [-39, -28]], '#a37c48', 2);
      cordao(g, [[-20, -54], [4, -44]], 4, '#7a5634', 2);
    }
    dentroDe(g, [[-17, -14, 1], [-18, -36], [-11, -50], [12, -50], [18, -34], [18, -14, 1]], '#c9503e', () =>
      forma(g, [[-30, -26], [30, -26], [30, 0], [-30, 0]], '#9c3a34'), 3);
    risco(g, [[-17, -25], [18, -25]], 5, '#3a2630');
    pol(g, [[0, -30], [9, -30], [9, -20], [0, -20]], '#f0c04a', 2);
  },
  cabeca: (g) => {
    orelha(g, [[-10, -62], [-22, -74], [-36, -72, 1], [-26, -58], [-12, -52]], '#e8b48c', '#d98a72');
    bl(g, [[-17, -62], [-10, -80], [14, -82], [27, -66], [20, -48], [-8, -46]], '#f0c19a', 3.2);
    bl(g, [[-8, -52], [8, -56], [28, -58], [26, -42], [14, -28, 1], [0, -38]], '#f4ecd8', 2.8);
    risco(g, [[10, -51], [17, -49], [24, -52]], 3);
    ov(g, 28, -64, 7.5, 6.5, '#e08a6c', 2.6);
    olho(g, 6, -68, 5.6);
    olho(g, 19, -70, 5);
    risco(g, [[-1, -76], [11, -78]], 3.6);
    bl(g, [[-22, -72, 1], [-14, -92], [-22, -112], [-46, -118, 1], [-20, -128], [8, -108], [28, -76, 1], [2, -83]], cor.gorro, 3.2);
    risco(g, [[-20, -74], [2, -84], [27, -78]], 6, cor.beira);
    botao(g, -46, -117, 6, cor.pompom, '#d99a2e');
  },
});
duende('duende', { gorro: '#4f9a5a', beira: '#35704a', pompom: '#f0c04a', saco: '#c9a26a' });
duende('duendeAzul', { gorro: '#4a7fb5', beira: '#33597f', pompom: '#f4ecd8', saco: '#b5453e' }, true);
duende('duendeAmarelo', { gorro: '#e0a93c', beira: '#a8772a', pompom: '#d8434e', saco: '#8fa85a' });
duende('duendeRoxo', { gorro: '#8a5aa3', beira: '#5f3b74', pompom: '#8fc154', saco: '#c2803f' }, true);

emPe('ogro', {
  e: 1.35, alto: 150, quadril: -34, ombro: -84, abre: 24, perna: 19, pe: '#6f7f8c', pele: '#8b9fae', sombra: '#64778a', grosso: 17, pescoco: [16, -104], mao: [62, 34],
  tronco: (g) => {
    dentroDe(g, [[-38, -28], [-50, -62], [-40, -102], [-10, -120], [26, -112], [46, -84], [46, -48], [32, -26], [-6, -20]], '#8b9fae', () => {
      forma(g, [[2, -92], [44, -84], [60, -40], [20, -26], [-4, -50]], '#b3c2c8');
      forma(g, [[-70, -60], [-44, -58], [-30, -20], [-70, -10]], '#6f8496');
    }, 4);
    bl(g, [[-42, -46, 1], [0, -36], [45, -48, 1], [40, -24], [28, -12, 1], [16, -24], [4, -8, 1], [-10, -22], [-24, -10, 1], [-36, -26]], '#8a5636', 3.4);
    pesponto(g, [[-38, -40], [0, -31], [42, -42]], '#f7e7c4', 11, 4.5);
    xis(g, 24, -66, 6, '#5d7082', 3.4);
    risco(g, [[-34, -92], [-24, -82], [-30, -72]], 3.6, '#5d7082');
  },
  cabeca: (g) => {
    orelha(g, [[-2, -122], [-20, -132], [-26, -120], [-6, -108]], '#8b9fae', '#d98a72');
    bl(g, [[-8, -112], [-2, -138], [24, -146], [50, -132], [56, -108], [38, -92], [8, -92]], '#9bafbc', 3.8);
    bl(g, [[4, -106], [30, -110], [60, -108], [58, -92], [34, -84], [8, -90]], '#8b9fae', 3.2);
    for (const x of [18, 48]) pol(g, [[x - 5, -103], [x + 1, -122], [x + 6, -103]], '#fff3d6', 2.4);
    risco(g, [[8, -103], [32, -105], [58, -104]], 4);
    olho(g, 20, -126, 6.4, '#ffe07a');
    olho(g, 40, -128, 6, '#ffe07a');
    risco(g, [[8, -135], [28, -134], [50, -138]], 7);
    pol(g, [[0, -138], [-8, -158], [12, -144]], '#e9e0cc', 2.8);
    for (const x of [22, 30]) risco(g, [[x, -145], [x + 3, -156]], 4);
  },
  arma: (g, x, y) => {
    bl(g, [[x - 9, y + 24, 1], [x - 8, y - 14], [x - 11, y - 72], [x + 24, y - 78], [x + 25, y - 38], [x + 10, y + 24, 1]], '#7a5238', 4);
    ov(g, x + 7, y - 76, 17, 7, '#d9b27a', 3);
    ov(g, x + 7, y - 76, 8, 3, '#b98a54', 0);
    risco(g, [[x + 2, y - 60], [x + 4, y - 24]], 3, '#5b3a2c');
    bl(g, [[x + 22, y - 54], [x + 40, y - 66, 1], [x + 38, y - 50], [x + 23, y - 43]], '#7fae4a', 2.6);
  },
});

// ---- cogumelinho: parado, é só um cogumelo grande; `rosto` e `perna` só aparecem quando ele larga o disfarce
bicho('cogumelinho', false, {
  e: 0.8,
  alto: 66,
  anda: 'pulo',
  pecas: [
    ...[-9, 9].map((x, k) => ({ n: `p${k}`, papel: 'perna', fase: k, some: true, pivo: [x, -8], fn: (g) => ov(g, x + 3, -3, 9, 6, '#a3673f', 2.4) })),
    { n: 'pe', papel: 'corpo', fn: (g) => dentroDe(g, [[-17, -3], [-14, -34], [14, -34], [18, -3], [0, 0]], '#f2e2c4', () => forma(g, [[-30, -40], [-6, -36], [-8, 4], [-30, 4]], '#d3b995'), 3) },
    {
      n: 'chapeu', papel: 'cabeca', pivo: [0, -32],
      fn: (g) => {
        dentroDe(g, [[-42, -30, 1], [-36, -54], [-8, -72], [22, -66], [42, -44], [44, -28, 1], [0, -23]], '#d9553f', () =>
          forma(g, [[-50, -40], [-10, -34], [50, -36], [50, -10], [-50, -10]], '#b03c38'), 3.4);
        for (const [x, y, r] of [[-20, -50, 7], [6, -58, 8.5], [28, -45, 6.5], [-4, -38, 4.5]]) ov(g, x, y, r, r * 0.8, '#fbeed6', 2);
      },
    },
    {
      n: 'rosto', papel: 'corpo', some: true, solta: true,
      fn: (g) => {
        olho(g, -1, -20, 5.6);
        olho(g, 12, -20, 5.2);
        risco(g, [[-8, -28], [4, -25]], 3.4);
        risco(g, [[9, -25], [18, -28]], 3.4);
        bl(g, [[-2, -10], [7, -12], [15, -10], [7, -5]], '#5a1f2c', 2);
      },
    },
  ],
});

// ---- as fadinhas: iguais, menos a cor. A boa é de mel e verde; a torta puxa para o roxo e tem a asa rasgada
const asa = (n, fase, cor, veia, rasgada) => ({
  n, papel: 'bate', fase, pivo: [-3, -34],
  fn: (g) => {
    if (fase) g.translate(9, -3);
    bl(g, rasgada
      ? [[-3, -34], [-16, -66], [-38, -72, 1], [-33, -58], [-46, -52, 1], [-32, -42], [-14, -30]]
      : [[-3, -34], [-14, -66], [-36, -74], [-46, -56], [-32, -40], [-14, -30]], cor, 2.4);
    bl(g, [[-4, -32], [-26, -30], [-36, -16], [-24, -8], [-8, -20]], cor, 2.2);
    risco(g, [[-5, -36], [-30, -60]], 2, veia);
    risco(g, [[-6, -30], [-27, -18]], 2, veia);
  },
});
const fadinha = (tipo, c) => bicho(tipo, false, {
  e: 0.72,
  alto: 100,
  anda: 'inseto',
  sombra: 0.4,
  pecas: [
    asa('a0', 1, c.asa2, c.veia, c.rasgada),
    {
      n: 'corpo', papel: 'corpo',
      fn: (g) => {
        for (const x of [-2, 6]) cordao(g, [[x, -14], [x - 3, 1]], 4, '#f3c9a4', 2);
        bl(g, [[-3, -38], [7, -38], [18, -14, 1], [10, -17], [4, -10, 1], [-3, -17], [-12, -12, 1]], c.roupa, 2.6);
        cordao(g, [[7, -34], [18, -30], [25, -36]], 4, '#f3c9a4', 2);
      },
    },
    {
      n: 'cabeca', papel: 'cabeca', pivo: [3, -40],
      fn: (g) => {
        bl(g, [[-12, -44], [-16, -62], [-2, -76], [18, -70], [21, -56], [-2, -38]], c.cabelo, 2.8);
        ov(g, -4, -76, 7, 6.5, c.cabelo, 2.6);
        bl(g, [[-3, -56], [8, -62], [20, -58], [20, -46], [10, -40], [-1, -44]], '#f8d6b4', 2.4);
        for (const x of [7, 16]) oval(g, x, -51, 2.6, 3.8, K);
        oval(g, 4, -45.5, 3, 2, '#ec8f7e');
        risco(g, c.rasgada ? [[9, -45], [14, -44.5], [19, -48]] : [[10, -45.5], [13, -44], [17, -45.5]], 2);
      },
    },
    asa('a1', 0, c.asa, c.veia, c.rasgada),
  ],
});
fadinha('fada', { asa: '#fff0b8', asa2: '#ecd68e', veia: '#d9a441', roupa: '#7dbb5e', cabelo: '#e8a83e' });
fadinha('fadaTorta', { asa: '#e6cdf2', asa2: '#c3a3d8', veia: '#8a5ab0', roupa: '#7d5a9c', cabelo: '#5a3b6e', rasgada: true });
