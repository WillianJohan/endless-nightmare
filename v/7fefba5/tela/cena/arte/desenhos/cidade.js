// O que só a cidade tem: o chapéu das torres, as luzes de rua, o poço e a fonte, a feira, os móveis e as placas de ofício.
// `c_<id>` é o desenho no mundo; o das peças montadas (muro, parede, telhado) é só o ícone.
import { K, bl, botao, cordao, ov, pesponto, pol, risco } from '../traco.js';
import { c } from '../cores.js';
import { desenho } from '../registro.js';

const d = (nome, fn, contorno = 4.5) => desenho(`c_${nome}`, fn, { contorno });
const COSTURA = '#f7e7c4';
const costura = (g, l, passo = 11, t = 3.6) => pesponto(g, l, c(COSTURA), passo, t);

// o chapéu de pano da torre, com a bandeirola. O pé é a beira do telhado
desenho('cidade.cone', (g) => {
  pol(g, [[-50, 8], [0, -74], [50, 8], [26, 20], [-26, 20]], c('#ad4a3c'), 3.6);
  pol(g, [[-50, 8], [0, -74], [-14, 20], [-26, 20]], c('#c25a45'), 2.4);
  costura(g, [[-40, 4], [0, -2], [40, 4]]);
  costura(g, [[-22, -26], [0, -30], [22, -26]]);
  cordao(g, [[0, -72], [0, -108]], 4, c('#8a5a43'), 2);
  pol(g, [[2, -108], [32, -100], [2, -90]], c('#e8b64c'), 2.6);
}, { contorno: 5 });

d('luzRua', (g) => {
  ov(g, 0, -2, 15, 7, c('#8b8597'), 3);
  cordao(g, [[0, -2], [0, -108]], 7, c('#4a4458'), 3);
  cordao(g, [[0, -96], [16, -108], [0, -112]], 3.6, c('#4a4458'), 2);
  pol(g, [[-16, -112], [16, -112], [20, -142], [-20, -142]], '#ffd873', 3.4);
  pol(g, [[-8, -116], [8, -116], [10, -136], [-10, -136]], '#fff0b8', 0);
  risco(g, [[0, -112], [0, -142]], 2.4);
  pol(g, [[-26, -140], [26, -140], [0, -164]], c('#4a4458'), 3.4);
  botao(g, 0, -166, 4.5, c('#d8434e'));
});

// o anel de pedra do poço e da fonte, de dois blocos
function anel(g, alto) {
  bl(g, [[-58, -8], [-52, 14], [0, 24], [52, 14], [58, -8, 1], [58, -8 - alto, 1], [-58, -8 - alto, 1]], c('#8b8597'), 4);
  for (let x = -36; x <= 36; x += 24) risco(g, [[x, -alto], [x, 12]], 2.4);
  ov(g, 0, -8 - alto, 58, 24, c('#b3aebc'), 4);
  costura(g, [[-46, 2], [0, 8], [46, 2]]);
}
d('fonteCidade', (g) => {
  anel(g, 16);
  ov(g, 0, -24, 46, 17, c('#3f8a94'), 3);
  cordao(g, [[0, -24], [0, -68]], 14, c('#a8a1ac'), 3.4);
  ov(g, 0, -70, 24, 10, c('#b3aebc'), 3.4);
  ov(g, 0, -71, 16, 6, c('#3f8a94'), 2);
  for (const s of [-1, 1]) cordao(g, [[s * 3, -76], [s * 20, -86], [s * 30, -34]], 3.4, '#d5efe2', 1.4);
  botao(g, 0, -90, 9, c('#e8b64c'), c('#f6d78a'));
}, 5.5);
d('pocoCidade', (g) => {
  anel(g, 30);
  ov(g, 0, -38, 42, 15, '#14303c', 3);
  for (const x of [-48, 48]) cordao(g, [[x, -36], [x, -104]], 9, c('#8a5a43'), 3);
  cordao(g, [[-48, -82], [48, -82]], 6, c('#956048'), 2.4);
  cordao(g, [[4, -82], [4, -58]], 2.4, c('#e8e0cc'), 1.4);
  pol(g, [[-7, -58], [15, -58], [12, -42], [-4, -42]], c('#a8714a'), 2.6);
  pol(g, [[-72, -96], [0, -142], [72, -96], [62, -90], [-62, -90]], c('#4f7a50'), 4);
  costura(g, [[-56, -97], [0, -128], [56, -97]]);
}, 5.5);

d('bancaFeira', (g) => {
  for (const x of [-56, 56]) cordao(g, [[x, 3], [x, -84]], 7, c('#8a5a43'), 3);
  pol(g, [[-58, -38], [58, -38], [54, 0], [-54, 0]], c('#a8714a'), 3.6);
  costura(g, [[-48, -18], [48, -18]]);
  for (const [x, y, cor] of [[-38, -44, '#d8434e'], [-22, -46, '#d8434e'], [-30, -54, '#ee8a30'], [4, -45, '#8fc154'], [18, -46, '#8fc154'], [40, -47, '#e8b64c']]) ov(g, x, y, 9, 8, c(cor), 2.4);
  // o toldo de retalho
  pol(g, [[-66, -82], [-52, -116], [52, -116], [66, -82]], c('#e3cda0'), 3.6);
  for (const x of [-40, 0, 40]) pol(g, [[x - 13, -82], [x * 0.8 - 8, -116], [x * 0.8 + 8, -116], [x + 13, -82]], c('#b5453e'), 2);
  for (let x = -54; x <= 54; x += 18) ov(g, x, -80, 9, 7, c(Math.abs(x % 36) === 18 ? '#e3cda0' : '#b5453e'), 2.4);
});
d('balcao', (g) => {
  pol(g, [[-32, 4], [-32, -34], [32, -34], [32, 4]], c('#8a5a43'), 3.4);
  for (const x of [-11, 11]) risco(g, [[x, -32], [x, 2]], 2.4);
  pol(g, [[-35, -32], [-35, -44], [35, -44], [35, -32]], c('#b98c5a'), 3);
  pol(g, [[8, -44], [8, -58], [20, -58], [20, -44]], c('#c9ced8'), 2.4);
  ov(g, -14, -46, 9, 5, c('#e8b64c'), 2.4);
});
d('barril', (g) => {
  bl(g, [[-18, 2, 1], [-25, -24], [-18, -50, 1], [18, -50, 1], [25, -24], [18, 2, 1]], c('#a8714a'), 3.4);
  for (const x of [-9, 9]) risco(g, [[x, -48], [x * 1.3, -24], [x, 0]], 2);
  for (const y of [-38, -10]) cordao(g, [[-22, y], [0, y + 3], [22, y]], 5, c('#5d6274'), 2);
  ov(g, 0, -50, 18, 7, c('#b98c5a'), 2.6);
});
d('armeiro', (g) => {
  for (const x of [-28, 28]) cordao(g, [[x, 3], [x, -64]], 7, c('#8a5a43'), 3);
  cordao(g, [[-30, -50], [30, -50]], 6, c('#956048'), 2.4);
  for (const x of [-16, 0]) {
    cordao(g, [[x, 0], [x + 4, -82]], 4, c('#a8714a'), 2.4);
    pol(g, [[x - 2, -80], [x + 5, -100], [x + 11, -80]], c('#c9ced8'), 2.4);
  }
  ov(g, 16, -28, 17, 20, c('#b5453e'), 3.4);
  botao(g, 16, -28, 6, c('#e8b64c'), c('#f6d78a'));
});

// a placa de ofício: um poste com a tabuleta pendurada e o que se faz ali
const placa = (fundo, fazer) => (g) => {
  cordao(g, [[-24, 3], [-24, -112]], 7, c('#6f4a38'), 3);
  cordao(g, [[-26, -108], [30, -108]], 5, c('#6f4a38'), 2.4);
  for (const x of [-12, 24]) cordao(g, [[x, -106], [x, -96]], 2.4, c('#c9ced8'), 1.4);
  pol(g, [[-18, -96], [30, -96], [30, -52], [6, -42], [-18, -52]], c(fundo), 3.6);
  costura(g, [[-13, -91], [25, -91]], 9, 3);
  fazer(g);
};
d('placaFerraria', placa('#5d6274', (g) => {
  cordao(g, [[0, -56], [12, -78]], 6, c('#b98c5a'), 2.4);
  pol(g, [[2, -84], [14, -90], [24, -72], [12, -66]], c('#c9ced8'), 2.6);
}));
d('placaMercado', placa('#3f7a76', (g) => {
  ov(g, 6, -70, 15, 15, c('#e8b64c'), 3);
  ov(g, 6, -70, 7, 7, c('#f6d78a'), 2);
}));
d('placaTaverna', placa('#8a2f38', (g) => {
  pol(g, [[-4, -82], [14, -82], [12, -56], [-2, -56]], c('#e8b64c'), 2.6);
  cordao(g, [[14, -76], [22, -72], [13, -64]], 3.4, c('#e8b64c'), 2);
  for (const x of [-2, 5, 12]) ov(g, x, -83, 5, 4, c('#f4ead0'), 2);
}));
d('placaGuarda', placa('#8a5aa3', (g) => {
  bl(g, [[-8, -84, 1], [6, -88, 1], [20, -84, 1], [18, -66], [6, -52, 1], [-6, -66]], c('#c9ced8'), 2.8);
  risco(g, [[6, -82], [6, -60]], 3.4, c('#b5453e'));
  risco(g, [[-2, -74], [14, -74]], 3.4, c('#b5453e'));
}));

// ---- ícones do que é montado por partes
const pedra = (g, x0, x1, alto) => {
  pol(g, [[x0, 0], [x0, -alto], [x1, -alto], [x1, 0]], c('#8b8597'), 3);
  for (let y = 18; y < alto; y += 18) risco(g, [[x0, -y], [x1, -y]], 2.4);
  costura(g, [[x0 + 4, -alto + 9], [x1 - 4, -alto + 9]]);
};
d('muroCidade', (g) => {
  pedra(g, -38, 38, 62);
  for (const x of [-38, -8, 22]) pedra(g, x, x + 16, 80);
});
d('torreCidade', (g) => {
  pedra(g, -26, 26, 80);
  pol(g, [[-36, -76], [0, -124], [36, -76]], c('#ad4a3c'), 3.4);
});
for (const [nome, aberto] of [['portaoCidade', false], ['portaoCidade.aberto', true]])
  d(nome, (g) => {
    for (const x of [-46, 30]) pedra(g, x, x + 16, 92);
    for (const [a, b] of aberto ? [[-30, -20], [20, 30]] : [[-30, -1], [1, 30]]) {
      pol(g, [[a, 0], [a, -68], [b, -68], [b, 0]], c('#a8714a'), 3);
      for (const y of [-20, -52]) cordao(g, [[a, y], [b, y]], 5, c('#5d6274'), 2);
    }
    if (!aberto) botao(g, 0, -36, 6, c('#e8b64c'));
  });
const caiada = (g) => {
  pol(g, [[-34, 0], [-34, -88], [34, -88], [34, 0]], c('#e6d3ac'), 3);
  for (const x of [-34, 26]) pol(g, [[x, 0], [x, -88], [x + 8, -88], [x + 8, 0]], c('#6f4a38'), 2);
  cordao(g, [[-32, -82], [32, -82]], 7, c('#6f4a38'), 2);
  pol(g, [[-34, 0], [-34, -16], [34, -16], [34, 0]], c('#9a93a4'), 2.6);
};
d('paredeReboco', caiada);
d('janelaReboco', (g) => {
  caiada(g);
  pol(g, [[-18, -28], [-18, -66], [18, -66], [18, -28]], c('#6f4a38'), 3);
  pol(g, [[-12, -34], [-12, -60], [12, -60], [12, -34]], '#ffd873', 2.4);
  risco(g, [[0, -34], [0, -60]], 3);
});
d('portaReboco', (g) => {
  caiada(g);
  pol(g, [[-17, 0], [-17, -68], [17, -68], [17, 0]], c('#b5453e'), 3);
  botao(g, 9, -34, 4.5, '#e8b64c', '#f6d78a');
});
for (const [nome, a, b] of [['telhadoTelha', '#c25a45', '#d06d4e'], ['telhadoArdosia', '#5a6fa0', '#6a81b2'], ['telhadoMusgo', '#5d8a5a', '#6f9c66']])
  d(nome, (g) => {
    pol(g, [[-52, -20], [-26, -72], [36, -72], [54, -20]], c(a), 3.4);
    pol(g, [[-52, -20], [-26, -72], [-14, -72], [-34, -20]], c(b), 2.4);
    for (const [y, x0, x1] of [[-37, -30, 48], [-54, -22, 42]]) risco(g, [[x0, y], [x1, y]], 3, K);
    pol(g, [[-55, -20], [57, -20], [57, -11], [-55, -11]], c('#7b4b34'), 3);
  });
