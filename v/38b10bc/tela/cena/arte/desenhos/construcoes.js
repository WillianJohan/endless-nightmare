// As construções que se faz (PECAS): `c_<id>` é o ícone e o desenho no mundo; estados têm nome próprio. O fogo é animado à parte.
import { N, R, T, K, forma, oval, risco } from '../traco.js';
import { bl, pol, ov, cordao, pesponto, botao, xis, dentroDe } from '../traco.js';
import { C, c } from '../cores.js';
import { desenho } from '../registro.js';
import { colorida } from '../etiqueta.js';
import { FOGUEIRAS, fogueira, chamaParada as chama } from './fogueiras.js';
import * as P from './plantas.js';
import * as O from './cenario.js';

const d = (nome, fn, contorno = 5.5) => desenho(`c_${nome}`, fn, { contorno });
const LINHA = '#d23a42';
const poste = (g, x, h, w = 9, cor = '#956048') => cordao(g, [[x, 3], [x, -h]], w, c(cor), 3);
// no mundo só a base (a chama se mexe por cima, em parados.js); no ícone, com a chama
for (const [tipo, k] of [['fogueira', 1.05], ['fogueiraPedra', 1.35], ['fogueiraGigante', 2.7]]) {
  const f = FOGUEIRAS[tipo];
  d(`${tipo}.base`, (g) => fogueira(g, tipo), f.contorno);
  d(tipo, (g) => (fogueira(g, tipo), chama(g, 0, f.y + 2, k)), f.contorno);
}
d('lampiao', (g) => O.postel(g), 4.5);
d('farol', (g) => {
  bl(g, [[-30, 2, 1], [-22, -30], [22, -30], [30, 2, 1]], c('#8a8488'), 3.6);
  pesponto(g, [[-24, -14], [24, -14]], c('#f7e7c4'), 11, 4);
  cordao(g, [[0, -30], [0, -112]], 12, c('#5d6274'), 3.4);
  for (const y of [-52, -66, -80]) cordao(g, [[-9, y], [9, y - 6]], 4, c(LINHA), 1.6);
  pol(g, [[-22, -112], [22, -112], [28, -156], [-28, -156]], '#ffcf5a', 3.6);
  botao(g, 0, -134, 15, '#ff5a6a', '#ffb0a0');
  pol(g, [[-34, -154], [34, -154], [0, -186]], c('#8a2f38'), 3.6);
  ov(g, 0, -188, 6, 6, c('#e8b64c'), 2);
});
colorida('bau', (g, cores) => (g.scale(0.94, 0.94), O.bauz(g, cores)), 4.5);
colorida('bauGrande', (g, [pano, fita] = [c('#b5453e'), c('#d9a441')]) => {
  bl(g, [[-72, 4, 1], [-75, -34, 1], [75, -34, 1], [72, 4, 1]], c('#7b4b42'), 4);
  for (const y of [-10, -22]) risco(g, [[-70, y], [70, y]], 2.4);
  bl(g, [[-78, -32, 1], [-73, -58], [0, -68], [73, -58], [78, -32, 1]], pano, 4);
  for (const x of [-46, 46]) cordao(g, [[x * 0.96, -62], [x, 2]], 7, fita, 2.4);
  pesponto(g, [[-66, -38], [66, -38]], c('#f7e7c4'), 11, 4);
  botao(g, 0, -32, 12, '#e8b64c', '#f6d78a');
}, 5);
// o armazém da vila: tulha de tábua com telhado de retalho, a porta dupla aberta, e dentro sacos e toras
colorida('armazem', (g, [pano] = [c('#3f7a76')]) => {
  for (const x of [-58, 58]) pol(g, [[x - 9, -8], [x + 9, -8], [x + 12, 5], [x - 12, 5]], c('#8a8488'), 3);
  O.tab(g, -70, 70, -84, -4, 7, [C().tr[2], C().tr[1], C().tr[2]]);
  pol(g, [[-34, -2], [-34, -70], [34, -70], [34, -2]], '#2a1c2c', 3.4);
  for (const [x, y] of [[-14, -8], [12, -8], [-1, -24]]) {
    ov(g, x, y, 9, 9, c('#a8714a'), 2.4);
    ov(g, x, y, 4, 4, c('#e0b078'), 1.6);
  }
  for (const s of [-1, 1]) {
    pol(g, [[s * 34, 0], [s * 34, -72], [s * 60, -66], [s * 60, 6]], c('#b08250'), 3.2);
    cordao(g, [[s * 38, -8], [s * 56, -58]], 5, c('#7b4b42'), 2);
    cordao(g, [[s * 38, -62], [s * 56, -58]], 5, c('#7b4b42'), 2);
  }
  bl(g, [[30, 6, 1], [26, -16], [34, -30], [48, -30], [58, -14], [54, 6, 1]], c('#d9c096'), 3);
  cordao(g, [[34, -28], [49, -28]], 4, c(LINHA), 1.6);
  bl(g, [[-88, -78, 1], [-66, -128], [-34, -152], [0, -158], [34, -152], [66, -128], [88, -78, 1], [58, -86], [30, -76], [0, -86], [-30, -76], [-58, -86]], pano, 4);
  pol(g, [[-54, -94], [-46, -126], [-18, -132], [-20, -96]], c('#d9a441'), 2.8);
  pesponto(g, [[-50, -98], [-43, -122], [-22, -127], [-24, -100], [-50, -98]], c('#f7e7c4'), 9, 3);
  pol(g, [[36, -96], [32, -122], [52, -118], [60, -98]], c('#b5453e'), 2.8);
  pesponto(g, [[-78, -86], [-56, -93], [-30, -84], [0, -93], [30, -84], [56, -93], [78, -86]], c('#f7e7c4'), 11, 3.6);
  botao(g, 7, -118, 13, '#e8b64c', '#f6d78a');
}, 5.5);
d('barraca', (g) => (g.scale(0.86, 0.86), O.retalho(g)), 6);
d('casa', (g) => (g.scale(1.02, 0.95), O.gorro(g)), 6.5);
d('bancada', (g) => {
  for (const x of [-48, 48]) cordao(g, [[x, 3], [x, -34]], 11, c('#6f4a38'), 3);
  pol(g, [[-62, -48], [62, -50], [62, -32], [-62, -30]], c('#b08250'), 3.6);
  pol(g, [[-52, -26], [52, -28], [52, -18], [-52, -16]], c('#8a5a43'), 2.6);
  for (let x = -40; x < 50; x += 24) risco(g, [[x, -46], [x + 8, -36]], 2);
  cordao(g, [[-40, -52], [-18, -74]], 6, c('#956048'), 2.4);
  pol(g, [[-30, -72], [-12, -86], [-4, -74], [-18, -62]], c('#c9ced8'), 2.6);
  for (const s of [-1, 1]) cordao(g, [[8 + s * 8, -52], [8 - s * 12, -84]], 3.6, c('#c9ced8'), 2);
  botao(g, 8, -62, 4.5, c(LINHA));
  ov(g, 40, -52, 12, 5, c('#956048'), 2.4);
  pol(g, [[32, -52], [32, -70], [48, -70], [48, -52]], c('#3f7a76'), 2.4);
  ov(g, 40, -70, 12, 5, c('#a8714a'), 2.4);
});
const cerca = (g) => {
  g.save();
  g.scale(0.78, 0.9);
  semente0(g);
  g.restore();
};
const semente0 = (g) => O.cercado(g, 3);
d('cerca', cerca, 4);
// as partes da cerca e dos portões que `cena/cercas.js` monta no mundo
for (let v = 0; v < 4; v++)
  d(`cerca.e${v}`, (g) => {
    const h = [58, 48, 54, 62][v] * 0.92;
    const a = [2, -2, 0, -1][v];
    pol(g, [[-7, 3], [-7 + a, -h], [a, -h - 11], [7 + a, -h + 1], [7, 3]], C().tr[v % 2 ? 2 : 1], 2.4);
    for (const s of [-1, 1]) risco(g, [[-7 * s, -38], [7 * s, -30]], 3, N ? '#ff4562' : LINHA);
  }, 4);
// sem contorno nas pontas, para uma emendar na outra
const trave = (cor) => (g) => {
  g.fillStyle = K;
  g.fillRect(-32, -13, 64, 13);
  g.fillStyle = cor();
  g.fillRect(-32, -10, 64, 7);
};
d('cerca.trave', trave(() => C().tr[1]), 0);
d('portao.trave', trave(() => c('#6f4a38')), 0);
d('portaoReforcado.trave', trave(() => c('#5d6274')), 0);
for (const [nome, h, l] of [['portao', 58, 6.5], ['portaoReforcado', 82, 9]]) {
  const forte = nome !== 'portao';
  d(`${nome}.tabua`, (g) => pol(g, [[-l, 2], [-l, -h * 0.9], [0, -h], [l, -h * 0.9], [l, 2]], c('#a8714a'), 2.4), 4);
  d(`${nome}.poste`, (g) => {
    poste(g, 0, h * 1.22, forte ? 13 : 9);
    ov(g, 0, -h * 1.22 - 7, forte ? 10 : 7, forte ? 10 : 7, c(forte ? '#9aa3a8' : LINHA), 2.6);
  }, 4.5);
}
const portao = (g, aberto, forte) => {
  const h = forte ? 100 : 72;
  const w = forte ? 56 : 32;
  for (const x of [-w, w]) {
    poste(g, x, h, forte ? 13 : 9);
    ov(g, x, -h - 7, forte ? 10 : 7, forte ? 10 : 7, c(forte ? '#9aa3a8' : LINHA), 2.6);
  }
  const folhas = aberto ? [[-w, -w + 14], [w - 14, w]] : [[-w + 4, -1], [1, w - 4]];
  for (const [a, b] of folhas) {
    const n = aberto ? 1 : forte ? 3 : 2;
    for (let i = 0; i < n; i++) {
      const x = a + (i * (b - a)) / n;
      pol(
        g,
        [[x, 2], [x, -h * 0.74], [x + (b - a) / n / 2, -h * 0.84], [x + (b - a) / n, -h * 0.74], [x + (b - a) / n, 2]],
        c(i % 2 ? '#a8714a' : '#956048'),
        2.6
      );
    }
    for (const y of [-h * 0.55, -h * 0.2]) {
      cordao(g, [[a, y], [b, y - 3]], forte ? 8 : 5, c(forte ? '#5d6274' : '#6f4a38'), 2);
      if (forte) ov(g, (a + b) / 2, y - 1.5, 5, 5, c('#c9ced8'), 2);
    }
  }
  if (!aberto) botao(g, 0, -h * 0.4, forte ? 9 : 6.5, c('#e8b64c'));
};
d('portao', (g) => portao(g, false), 4.5);
d('portao.aberto', (g) => portao(g, true), 4.5);
const armadilha = (g, pegou) => {
  ov(g, 0, -10, 32, 16, c('#6f4a38'), 3);
  ov(g, 0, -12, 24, 11, c('#3a2630'), 2);
  if (pegou) {
    bl(g, [[-14, -12], [-16, -32], [0, -40], [16, -30], [14, -12]], c('#f3e4d6'), 3);
    for (const s of [-1, 1]) bl(g, [[s * 4, -36], [s * 14, -56], [s * 14, -34]], c('#f3e4d6'), 2.6);
    xis(g, -6, -26, 4, K, 2.6);
    xis(g, 7, -26, 4, K, 2.6);
    for (const x of [-20, -8, 4, 16]) cordao(g, [[x, -6], [x + 4, -46]], 3.4, c('#c9ced8'), 1.8);
  } else {
    for (let i = 0; i < 9; i++) {
      const a = (i / 9) * T;
      pol(
        g,
        [
          [Math.cos(a) * 28 - 4, -12 + Math.sin(a) * 13],
          [Math.cos(a) * 20, -24 + Math.sin(a) * 9],
          [Math.cos(a) * 28 + 4, -12 + Math.sin(a) * 13]
        ],
        c('#c9ced8'),
        2
      );
    }
    botao(g, 0, -12, 7, c(LINHA));
  }
};
d('armadilha', (g) => armadilha(g, false), 4);
d('armadilha.cheia', (g) => armadilha(g, true), 4);

// ---- o que o mapa novo deixa construir
d('fornalha', (g) => {
  bl(g, [[-60, 2, 1], [-58, -48], [-40, -86], [0, -98], [40, -86], [58, -48], [60, 2, 1]], c('#b46a48'), 4);
  for (const [x, y] of [[-40, -20], [34, -26], [-30, -66], [28, -70], [44, -6]]) pol(
    g,
    [[x - 11, y - 6], [x + 9, y - 8], [x + 11, y + 6], [x - 9, y + 8]],
    c('#c98058'),
    2.4
  );
  bl(g, [[-26, 2, 1], [-28, -26], [0, -48], [28, -26], [26, 2, 1]], c('#2a1420'), 3.6);
  chama(g, 0, 0, 0.9);
  pol(g, [[14, -92], [18, -128], [42, -126], [42, -82]], c('#c9ced8'), 3.6);
  for (let k = 0; k < 6; k++) oval(g, 24 + (k % 2) * 10, -120 + k * 6, 2, 2, c('#8d93a4'));
  ov(g, 30, -128, 14, 5, K, 2.6);
  pesponto(g, [[-48, -40], [0, -60], [48, -40]], c('#f7e7c4'), 13, 5);
});
d('mesaImbuir', (g) => {
  for (const x of [-46, 46]) pol(g, [[x - 10, 3], [x - 8, -36], [x + 8, -36], [x + 10, 3]], c('#5d6274'), 3);
  pol(g, [[-62, -50], [62, -52], [62, -33], [-62, -31]], c('#6b5a8a'), 3.6);
  pesponto(g, [[-54, -40], [54, -42]], c('#f7e7c4'), 11, 3.4);
  ov(g, 0, -53, 26, 8, c('#3b3346'), 3);
  pol(g, [[-13, -58], [-9, -84], [2, -98], [12, -80], [11, -58]], '#b98af0', 3);
  risco(g, [[-3, -64], [1, -88]], 3, '#f4e6ff');
  for (const x of [-46, 46]) {
    cordao(g, [[x, -52], [x, -68]], 7, c('#e3cda0'), 2.4);
    ov(g, x, -75, 4, 7, '#ffb648', 2);
  }
});
d('bigorna', (g) => {
  ov(g, 0, -4, 28, 11, c('#956048'), 3);
  pol(g, [[-18, -6], [-18, -30], [18, -30], [18, -6]], c('#b5453e'), 3);
  for (const y of [-24, -16]) risco(g, [[-18, y], [0, y + 4], [18, y]], 2);
  ov(g, 0, -31, 25, 9, c('#a8714a'), 3);
  pol(g, [[-12, -34], [12, -34], [8, -46], [-8, -46]], c('#5d6274'), 3);
  bl(g, [[-40, -50, 1], [-24, -62, 1], [30, -62, 1], [32, -48, 1], [10, -44], [-20, -44]], c('#7d86a0'), 3.6);
  risco(g, [[-18, -57], [24, -57]], 3.4, c('#c9ced8'));
});
d('caldeirao', (g) => {
  fogueira(g, 'fogueira');
  chama(g, -12, -8, 0.6);
  chama(g, 14, -8, 0.5);
  cordao(g, [[14, -50], [34, -96]], 5, c('#d8dde8'), 2.4);
  oval(g, 32, -91, 2, 6, K);
  bl(g, [[-30, -54, 1], [-28, -22], [-12, -14], [12, -14], [28, -22], [30, -54, 1]], c('#8d93a4'), 4);
  for (let j = 0; j < 2; j++) for (let k = 0; k < 5; k++) oval(g, -20 + k * 10 + (j % 2) * 4, -42 + j * 12, 2.4, 2.4, c('#5d6274'));
  ov(g, 0, -55, 34, 11, c('#c9ced8'), 3.4);
  ov(g, 0, -55, 26, 7, c('#9a5a30'), 2);
});
d('varal', (g) => {
  for (const x of [-54, 54]) {
    cordao(g, [[x, 3], [x, -82]], 6, c('#d8dde8'), 3);
    ov(g, x, -88, 9, 9, c(x < 0 ? '#d8434e' : '#3f7a76'), 2.6);
  }
  cordao(g, [[-54, -76], [0, -66], [54, -76]], 3, c('#e8e0cc'), 1.6);
  for (const [x, h] of [[-30, 36], [-4, 44], [24, 32]]) bl(
    g,
    [[x - 9, -70, 1], [x + 9, -70, 1], [x + 7, -70 + h * 0.5], [x + 10, -70 + h], [x - 5, -72 + h, 1], [x - 10, -70 + h * 0.5]],
    c('#a3443c'),
    3
  );
  pesponto(g, [[-30, -60], [-30, -42]], c('#f7e7c4'), 8, 4);
});
// `fase`: 0 broto, 1 meia altura, 2 pronta
const horta = (g, fase) => {
  const pronta = fase === 2;
  O.tab(g, -58, 58, -46, 6, 4, [C().tr[0], C().tr[1]]);
  for (const y of [-34, -16, 0]) oval(g, 0, y, 48, 6, c('#7a4c44'));
  for (const [x, y, k] of [[-34, -34, 0], [0, -34, 1], [34, -34, 0], [-20, -10, 1], [20, -10, 0]]) {
    if (pronta && k) {
      for (const [dx, a] of [[-9, 9], [9, 9], [0, 11]]) ov(g, x + dx, y - 6, a, 11, c(dx ? '#d9742a' : '#ee8a30'), 2.4);
      P.folhinha(g, x, y - 16, 15, -0.7, 5, C().folha[0][2]);
    } else for (const a of pronta ? [-2.4, -0.7, -1.57] : [-2.2, -0.9]) P.folhinha(
      g, x, y, [11, 18, 25][fase], a, [4, 5.5, 7][fase], C().folha[0][2], C().folha[0][3]
    );
  }
  for (const x of [-60, -30, 0, 30, 60]) {
    cordao(g, [[x, 14], [x, -6]], 5, c('#b08250'), 2.4);
  }
  cordao(g, [[-62, 0], [62, 0]], 3, c(LINHA), 1.4);
};
d('horta', (g) => horta(g, 2), 4.5);
d('horta.meio', (g) => horta(g, 1), 4.5);
d('horta.broto', (g) => horta(g, 0), 4.5);
// ---- a fazendinha
const trigal = (g, fase) => {
  O.tab(g, -58, 58, -46, 6, 4, [C().tr[0], C().tr[1]]);
  for (const y of [-34, -16, 0]) oval(g, 0, y, 48, 6, c('#7a4c44'));
  for (const [y, xs] of [[-32, [-40, -20, 0, 20, 40]], [-14, [-30, -10, 10, 30]], [2, [-40, -20, 0, 20, 40]]])
    for (const x of xs) {
      if (fase < 2) {
        for (const a of [-2, -1.1]) P.folhinha(g, x, y, fase ? 21 : 11, a, fase ? 4.4 : 3.4, C().folha[0][2], C().folha[0][3]);
        continue;
      }
      const t = R(-4, 4);
      const alto = R(32, 40);
      cordao(g, [[x, y], [x + t, y - alto]], 3.2, c('#c9a030'), 2);
      for (let k = 0; k < 4; k++) ov(g, x + t + (k % 2 ? 3.6 : -3.6), y - alto + k * 6, 4.2, 5, c('#f2c84a'), 1.8);
    }
  for (const x of [-60, -30, 0, 30, 60]) cordao(g, [[x, 14], [x, -4]], 5, c('#b08250'), 2.4);
  cordao(g, [[-62, 2], [62, 2]], 3, c('#e8b64c'), 1.4);
};
d('trigal', (g) => trigal(g, 2), 4.5);
d('trigal.meio', (g) => trigal(g, 1), 4.5);
d('trigal.broto', (g) => trigal(g, 0), 4.5);
const cocho = (g, cheio) => {
  for (const x of [-44, 44]) {
    cordao(g, [[x - 9, 3], [x + 7, -22]], 7, c('#6f4a38'), 2.6);
    cordao(g, [[x + 9, 3], [x - 7, -22]], 7, c('#6f4a38'), 2.6);
  }
  pol(g, [[-60, -42], [60, -42], [54, -32], [-54, -32]], c('#5b3d33'), 3);
  if (cheio) {
    bl(g, [[-52, -34], [-36, -52], [-12, -48], [10, -56], [34, -48], [52, -34]], c('#e0bb55'), 2.6);
    for (const [x, y] of [[-34, -42], [-12, -40], [8, -46], [30, -40]]) risco(g, [[x, y], [x + 9, y - 7]], 2.4, c('#a8812e'));
  }
  pol(g, [[-62, -36], [62, -36], [52, -10], [-52, -10]], c('#a8714a'), 3.4);
  risco(g, [[-54, -23], [54, -23]], 2.2, c('#7a4f38'));
  for (const x of [-46, 46]) xis(g, x, -23, 4);
};
d('cocho', (g) => cocho(g, false), 4.5);
d('cocho.cheia', (g) => cocho(g, true), 4.5);
const galinheiro = (g, cheio) => {
  for (const x of [-44, 44]) cordao(g, [[x, 4], [x, -26]], 8, c('#6f4a38'), 3);
  pol(g, [[-52, -20], [52, -20], [52, -72], [-52, -72]], c('#c2803f'), 3.6);
  for (const y of [-38, -55]) risco(g, [[-50, y], [50, y]], 2.2, c('#8a5a38'));
  bl(g, [[-34, -22, 1], [-34, -50], [-20, -62], [-6, -50], [-6, -22, 1]], c('#3a2630'), 2.8);
  pol(g, [[-34, -22], [-6, -22], [-2, 6], [-38, 6]], c('#b08250'), 2.6);
  for (const y of [-14, -5]) risco(g, [[-34, y], [-6, y]], 2.2);
  pol(g, [[8, -28], [42, -28], [42, -52], [8, -52]], c('#3a2630'), 2.8);
  if (cheio) for (const [x, y] of [[17, -34], [33, -34], [25, -37]]) ov(g, x, y, 6.5, 8.5, c('#f3d9b4'), 2);
  bl(g, [[7, -27], [16, -34], [25, -29], [34, -34], [43, -27], [40, -21], [10, -21]], c('#e0bb55'), 2.4);
  pol(g, [[-64, -68], [0, -112], [64, -68], [56, -60], [0, -98], [-56, -60]], c('#b5453e'), 3.6);
  pol(g, [[-50, -70], [0, -102], [50, -70]], c('#d9a441'), 2.8);
  botao(g, 0, -80, 7, c('#f7e7c4'));
};
d('galinheiro', (g) => galinheiro(g, false), 5);
d('galinheiro.cheia', (g) => galinheiro(g, true), 5);
d('muroPedra', (g) => {
  for (const [j, l] of [[0, [-34, -2, 34]], [1, [-34, -14, 16, 34]], [2, [-34, 4, 34]]]) {
    for (let i = 0; i < l.length - 1; i++) {
      const y = -j * 27;
      pol(
        g,
        [[l[i], y + 3], [l[i] + 2, y - 24], [l[i + 1] - 2, y - 24], [l[i + 1], y + 3]],
        c(['#a39ea4', '#8a8488', '#b5aea6'][(i + j) % 3]),
        3
      );
    }
  }
  pol(g, [[-37, -78], [-34, -90], [34, -90], [37, -78]], c('#b5aea6'), 3);
  pesponto(g, [[-30, -25], [30, -25]], c('#f7e7c4'), 12, 5);
  pesponto(g, [[-30, -52], [30, -52]], c('#f7e7c4'), 12, 5);
}, 4.5);
d('portaoReforcado', (g) => portao(g, false, true), 5);
d('portaoReforcado.aberto', (g) => portao(g, true, true), 5);
d('estaca', (g) => {
  pol(g, [[-32, -4], [32, -6], [32, 6], [-32, 8]], c('#956048'), 3);
  for (const [x, t] of [[-24, -14], [-9, -5], [6, 4], [21, 13]]) {
    cordao(g, [[x, -2], [x + t, -46]], 5.5, c('#c9ced8'), 3);
    pol(g, [[x + t - 3, -44], [x + t * 1.2, -62], [x + t + 4, -44]], c('#e6ecf4'), 2);
  }
  cordao(g, [[-30, -14], [0, -8], [30, -18]], 3, c(LINHA), 1.4);
}, 4);
d('posteCristal', (g) => {
  ov(g, 0, -2, 18, 8, c('#8a8488'), 3);
  cordao(g, [[0, -2], [0, -116]], 8, c('#d8dde8'), 3);
  for (const y of [-40, -52]) cordao(g, [[-8, y], [8, y - 5]], 4, c(LINHA), 1.6);
  pol(g, [[-18, -130], [-8, -172], [2, -186], [17, -156], [14, -124], [0, -112]], '#7fe8f4', 3.6);
  risco(g, [[-8, -128], [-2, -166]], 4, '#f0ffff');
  pol(g, [[-22, -122], [-28, -146], [-14, -138]], '#b0f4ff', 2.6);
});
d('casaPedra', (g) => {
  g.scale(1.3, 1.16);
  O.gorro(g);
  for (let j = 0; j < 3; j++)
    for (let i = 0; i < 6; i++) {
      const x = -94 + i * 26 + (j % 2) * 8;
      const y = -20 - j * 18;
      if (x > -54 && x < 16) continue;
      pol(g, [[x, y + 14], [x + 2, y - 2], [x + 22, y - 3], [x + 24, y + 13]], c(['#a39ea4', '#8a8488', '#b5aea6'][(i + j) % 3]), 2.4);
    }
}, 7);
d('tapete', (g) => {
  pol(g, [[-30, -26], [30, -28], [32, 26], [-28, 28]], c('#b5453e'), 3);
  pol(g, [[-20, -17], [20, -18], [21, 17], [-19, 18]], c('#3f7a76'), 2.4);
  botao(g, 0, 0, 9, c('#d9a441'));
  pesponto(g, [[-26, -22], [26, -23], [27, 22], [-24, 23], [-26, -22]], c('#f7e7c4'), 11, 3.4);
}, 3);
d('tapeteLa', (g) => {
  bl(g, [[-30, -20], [-18, -28], [0, -24], [18, -28], [31, -19], [27, 0], [31, 19], [17, 27], [0, 23], [-18, 27], [-30, 19], [-27, 0]], c('#f8efdc'), 3);
  for (const [x, y] of [[-17, -14], [2, -13], [18, -12], [-10, 1], [10, 2], [-18, 14], [0, 14], [18, 13]]) risco(g, [[x - 5, y], [x, y - 4], [x + 5, y]], 2.6, c('#d8c4a2'));
}, 3);
d('poltrona', (g) => {
  for (const x of [-22, 22]) cordao(g, [[x, 4], [x, -8]], 7, c('#6f4a38'), 2.4);
  bl(g, [[-26, -24, 1], [-28, -62], [-14, -76], [14, -76], [28, -62], [26, -24, 1]], c('#f3e6cc'), 3.4);
  for (const [x, y] of [[-12, -58], [10, -58], [0, -46]]) botao(g, x, y, 3.6, c('#c8505a'));
  bl(g, [[-24, -8, 1], [-25, -26], [0, -32], [25, -26], [24, -8, 1]], c('#c8505a'), 3);
  for (const s of [-1, 1]) bl(g, [[s * 20, -4, 1], [s * 19, -34], [s * 28, -40], [s * 36, -32], [s * 34, -4, 1]], c('#f8efdc'), 3);
}, 4.5);
// o chão que se constrói enche o bloco inteiro (64 x 51 no desenho), para emendar com o vizinho
const LADO = 32.5;
const FUNDO = 26;
const fundo = (g, cor) => pol(g, [[-LADO, -FUNDO], [LADO, -FUNDO], [LADO, FUNDO], [-LADO, FUNDO]], c(cor), 0);
d('chaoGraveto', (g) => {
  fundo(g, '#5b3d33');
  for (let k = 0; k < 6; k++) {
    const y = -21.5 + k * 8.6;
    cordao(g, [[-31, y + R(-1, 1)], [0, y + R(-1, 1)], [31, y + R(-1, 1)]], 6.4, c(['#956048', '#a8734f', '#82523f'][k % 3]), 2);
  }
  for (const x of [-20, 20]) cordao(g, [[x, -25], [x, 25]], 3.4, c('#d9b45a'), 1.6);
}, 0);
d('chaoTabua', (g) => {
  fundo(g, '#4a3029');
  for (let k = 0; k < 4; k++) {
    const y = -25 + k * 12.75;
    pol(g, [[-32, y], [32, y], [32, y + 11.2], [-32, y + 11.2]], c(['#b08250', '#9a6a48', '#a87848', '#8f6242'][k]), 1.6);
    risco(g, [[R(-18, -6), y + 5], [R(4, 18), y + 6]], 1.4, c('#7a4f38'));
    for (const x of [-26, 26]) oval(g, x, y + 5.6, 1.9, 1.9, K);
  }
}, 0);
d('chaoPedra', (g) => {
  fundo(g, '#555064');
  for (const [x, y, w, h, k] of [[-31, -25, 29, 23, 0], [0, -25, 31, 16, 1], [-31, 0, 22, 25, 2], [-7, 0, 14, 25, 1], [0, -7, 31, 5, 2], [9, 0, 22, 25, 0]])
    pol(g, [[x + 1, y + 1], [x + w - 1, y + 1], [x + w - 1, y + h - 1], [x + 1, y + h - 1]], c(['#a7a2b2', '#928d9f', '#b5aeb8'][k]), 1.6);
}, 0);
d('vaso', (g) => {
  for (const [x, h, cor] of [[-10, 52, '#f2b7c4'], [4, 62, '#f5d26a'], [13, 46, '#d8434e']]) {
    cordao(g, [[x * 0.3, -26], [x, -h]], 3, c('#5a9a4a'), 2);
    P.flor(g, x, -h, 7, c(cor));
  }
  bl(g, [[-19, -30, 1], [-14, 0], [14, 0], [19, -30, 1]], c('#c9ced8'), 3.4);
  for (let k = 0; k < 4; k++) oval(g, -10 + k * 7, -16, 2, 2, c('#8d93a4'));
  ov(g, 0, -30, 21, 7, c('#aab4c6'), 3);
}, 4.5);
d('estandarte', (g) => {
  poste(g, 0, 120, 7);
  cordao(g, [[-30, -114], [30, -114]], 5, c('#956048'), 2.4);
  pol(g, [[-26, -110], [26, -110], [26, -48], [0, -62], [-26, -48]], c('#8a5aa3'), 3.6);
  botao(g, 0, -88, 12, c('#e8b64c'), c('#f6d78a'));
  pesponto(g, [[-21, -104], [21, -104], [21, -58]], c('#f7e7c4'), 10, 3.4);
}, 4.5);
d('placa', (g) => {
  poste(g, 0, 66, 7);
  pol(g, [[-34, -74], [30, -78], [40, -58], [32, -36], [-32, -34]], c('#c2803f'), 3.6);
  for (const [y, w] of [[-64, 40], [-54, 46], [-45, 30]]) cordao(g, [[-22, y], [-22 + w, y - 2]], 3, c('#6f4a38'), 0.1);
  botao(g, -27, -69, 3.5, c('#d8434e'));
}, 4.5);
d('mesa', (g) => {
  ov(g, 0, -4, 26, 10, c('#956048'), 3);
  pol(g, [[-15, -6], [-15, -34], [15, -34], [15, -6]], c('#d9a441'), 3);
  for (const y of [-26, -16]) risco(g, [[-15, y], [0, y + 4], [15, y]], 2);
  ov(g, 0, -37, 38, 15, c('#a8714a'), 3.4);
  ov(g, 0, -37, 8, 3.6, K, 0);
  ov(g, 16, -42, 8, 4, c('#c9ced8'), 2);
}, 4.5);
d('cadeira', (g) => {
  for (const [x, h] of [[-18, 64], [14, 70]]) {
    cordao(g, [[x, -22], [x - 2, -h]], 4.6, c('#d8dde8'), 2.4);
    ov(g, x - 2, -h - 5, 7, 7, c('#d8434e'), 2.4);
  }
  for (const x of [-20, 18]) cordao(g, [[x, 4], [x * 0.8, -24]], 4.6, c('#d8dde8'), 2.4);
  cordao(g, [[-20, -46], [14, -50]], 9, c('#3f7a76'), 2.4);
  bl(g, [[-24, -28], [20, -32], [24, -20], [-20, -16]], c('#b5453e'), 3);
}, 4.5);
d('estante', (g) => {
  for (let i = 0; i < 3; i++) {
    const y = -i * 36;
    pol(g, [[-30, y - 2], [30, y - 4], [30, y - 36], [-30, y - 34]], c(i % 2 ? '#c2803f' : '#a8714a'), 3.4);
    pol(g, [[-22, y - 8], [22, y - 10], [22, y - 28], [-22, y - 27]], c('#e3cda0'), 2.4);
    botao(g, 0, y - 18, 5.5, c(['#b5453e', '#3f7a76', '#8a5aa3'][i]));
  }
  pol(g, [[-34, -106], [34, -108], [34, -116], [-34, -114]], c('#6f4a38'), 3);
}, 5);
// o altar do golem: pedras empilhadas com uma cara de botão, musgo em cima e a linha vermelha que segura tudo
d('golem', (g) => {
  for (const [x, y, w, h, cor] of [[-20, 0, 24, 20, '#6c6878'], [18, 1, 26, 22, '#8a8690'], [0, -20, 32, 26, '#9a96a0'], [2, -46, 22, 22, '#bdb8bd']])
    pol(g, [[x - w * 0.9, y], [x - w, y - h * 0.6], [x - w * 0.55, y - h], [x + w * 0.6, y - h - 2], [x + w, y - h * 0.5], [x + w * 0.85, y + 1]], c(cor), 3);
  cordao(g, [[-30, -28], [0, -24], [31, -32]], 4.5, c(LINHA), 2);
  bl(g, [[-22, -62], [-12, -71], [4, -74], [22, -68], [27, -58], [18, -61], [11, -53], [3, -62], [-7, -52], [-13, -61]], c('#7fa646'), 2.6);
  for (const x of [-6, 11]) botao(g, x, -52, 4.6, '#ffcf5a', '#ffe99a');
  cordao(g, [[4, -72], [3, -86]], 3.6, c('#5b7d36'), 1.8);
  bl(g, [[3, -84, 1], [-9, -89], [-15, -98, 1], [-1, -97]], c('#7fa646'), 2.2);
  bl(g, [[4, -85, 1], [13, -88], [21, -97, 1], [9, -98]], c('#9cc25a'), 2.2);
}, 5);
