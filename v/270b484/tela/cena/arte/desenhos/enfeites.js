// Enfeites do chão: só desenho, sem colisão. Os em pé balançam; os chapados deitam no mundo e giram junto com ele.
import { R, T, K, forma, oval, risco } from '../traco.js';
import { bl, pol, ov, cordao, pesponto, botao, xis } from '../traco.js';
import { C, c } from '../cores.js';
import { desenho } from '../registro.js';
import * as P from './plantas.js';

const folha = (k) => C().folha[k];
const d = (nome, fn, contorno = 3.4) => desenho(nome, fn, { contorno, linha: true });
const chato = (nome, fn) => desenho(nome, fn, { contorno: 0 });
// até quatro variações de cada
const quatro = (nome, fn, op = d) => {
  for (let v = 0; v < 4; v++) op(`e_${nome}${v}`, (g) => fn(g, v));
};

// ---- moitas de folhas grandes, as do esboço
const planta = { larga: P.larga, trevo: P.trevo, alto: P.altoc, samam: P.samam };
for (const [t, fn] of Object.entries(planta))
  for (let k = 0; k < 3; k++)
    for (let v = 0; v < 2; v++)
      desenho(`${t}${k}${v}`, (g) => {
        g.scale(v ? -1 : 1, 1 - v * 0.08);
        fn(g, folha(k), v === 1 && t !== 'alto' && t !== 'samam' ? 2 : 0);
      }, { linha: true });

quatro('folhinha', (g, v) => {
  const f = folha(v % 2);
  for (let i = 0; i < 5; i++) P.folhinha(g, 0, -2, R(18, 30), -1.57 + (i - 2) * 0.55 + R(-0.2, 0.2), 7, f[1 + (i % 3)], null, true);
});
quatro('samambaia', (g, v) => (g.scale(0.55 + v * 0.03, 0.55), P.samam(g, folha(v % 2))));
quatro('trevo', (g, v) => (g.scale(0.4, 0.4), P.trevo(g, folha(v % 2), v === 3 ? 2 : 0)));
quatro('flor', (g, v) => {
  const cor = c(['#f4ead0', '#f2b7c4', '#f5d26a', '#c9a0e8'][v]);
  for (const [x, y, r] of [[-10, -12, 4.4], [4, -22, 5], [13, -9, 3.8]]) {
    risco(g, [[x * 0.5, 2], [x, y]], 1.8, folha(0)[2]);
    P.flor(g, x, y, r, cor);
  }
}, (n, f) => d(n, f, 0));
const talos = (g, l, cor, w) => l.forEach(([x, dx, h]) => risco(g, [[x, 0], [x + dx * 0.4, -h * 0.6], [x + dx, -h]], w, cor));
quatro(
  'capim',
  (g, v) => talos(g, [[-9, -7, 15 + v * 3], [0, -1, 26 - v * 2], [8, 7, 17 + v], [-4 + v * 3, -3, 20]], C().tico, 4.4),
  chato
);
quatro('capimSeco', (g, v) => talos(g, [[-12, -9, 16 + v * 2], [-3, -2, 24], [6, 5, 19 + v], [13, 10, 12]], c('#d9bd6a'), 4), chato);
quatro('agulhas', (g, v) => {
  for (let i = 0; i < 11 + v; i++) {
    const x = R(-26, 26);
    const y = R(-12, 6);
    const a = R(0, T);
    risco(g, [[x, y], [x + Math.cos(a) * 14, y + Math.sin(a) * 7]], 2, c('#9a7a48'));
  }
}, chato);
quatro('pedrinha', (g, v) => {
  for (let i = 0; i < 3 + (v % 2); i++) ov(g, R(-16, 16), R(-6, 2) - 4, R(4, 9), R(3, 6), C().pedra[i % 3], 2.4);
}, (n, f) => d(n, f, 2.4));
quatro('junquinho', (g, v) => {
  talos(g, [[-9, -5, 30 + v * 3], [0, 1, 44 - v * 2], [9, 6, 34]], folha(0)[2], 4.6);
  ov(g, 1, -46 + v * 2, 3.6, 7, c('#8a5a3c'), 2);
});
quatro('poca', (g, v) => {
  ov(g, 0, 0, 28 + v * 3, 15, c('#3f6a70'), 0);
  oval(g, 3, 1, 21 + v * 2, 10, c('#2f7480'));
  risco(g, [[-14, -4], [2, -6]], 2.4, c('#d5efe2'));
}, chato);
const folhasNoChao = (cores, n = 6) => (g, v) => {
  for (let i = 0; i < n + v; i++) P.folhinha(g, R(-24, 20), R(-13, 9), R(11, 17), R(0, T), 4.6, c(cores[i % cores.length]), null);
};
quatro('folhaSeca', folhasNoChao(['#c9702a', '#e0a040', '#9a4a2a']), chato);
quatro('neve', (g, v) => {
  for (const [x, y, r] of [[-16, 0, 11], [0, -5 - v, 15], [17, 1, 10], [4, 5, 11]]) oval(g, x, y, r, r * 0.55, c('#f4f6fd'));
}, chato);
quatro('galhoNeve', (g) => {
  cordao(g, [[-22, -2], [0, -8], [22, -16]], 5, c('#6f4a38'), 2);
  cordao(g, [[0, -8], [-4, -22]], 4, c('#6f4a38'), 2);
  for (const [x, y] of [[-12, -8], [8, -15], [-4, -23]]) oval(g, x, y, 8, 5, c('#f4f6fd'));
});
quatro('esporos', (g, v) => {
  for (let i = 0; i < 5 + v; i++) {
    const x = R(-18, 18);
    const y = R(-38, -8);
    ov(g, x, y, 5, 5, i % 2 ? '#c9a0f0' : '#9fe8d8', 2);
  }
}, (n, f) => d(n, f, 2));
quatro('cogumelinho', (g, v) => (g.scale(0.34 + v * 0.02, 0.34), P.alfin(g)), (n, f) => d(n, f, 2.6));
const manchaChata = (cores) => (g, v) => {
  for (let i = 0; i < 9 + v; i++) oval(g, R(-22, 22), R(-10, 8), R(5, 13), R(3, 7), c(cores[i % cores.length]));
};
quatro('cinza', manchaChata(['#6a6068', '#554c54', '#7a707a']), chato);
quatro('brasa', (g, v) => {
  for (let i = 0; i < 4 + v; i++) risco(g, [[R(-16, 12), R(-8, 4)], [R(-12, 16), R(-12, 2)]], 4, i % 2 ? '#ff8a2f' : '#ffc04a');
}, chato);
quatro('areia', (g, v) => {
  for (let i = 0; i < 3; i++) risco(
    g,
    [[-26 + v * 3, -12 + i * 10], [-8, -16 + i * 10], [10, -10 + i * 10], [27 - v * 3, -14 + i * 10]],
    3,
    c('#e8cf96')
  );
}, chato);
quatro('conchinha', (g, v) => {
  botao(g, -9, -4, 5 + (v % 2), c('#f4ded8'));
  botao(g, 10, -8, 4, c('#cfe8ee'));
}, (n, f) => d(n, f, 2.4));
quatro('vitoriaRegia', (g, v) => {
  oval(g, 0, 0, 27, 17, K);
  oval(g, 0, 0, 24, 14.5, folha(0)[2]);
  forma(g, [[0, 0, 1], [27, -9 + v * 4, 1], [27, 6 + v, 1]], C().agua[0]);
  for (const [x, y] of [[-10, -4], [-2, 4]]) oval(g, x, y, 2.6, 2, K);
  if (v === 2) P.flor(g, -6, -8, 6, c('#f2b7c4'));
}, chato);
const laje = (g, x, y, w, h, cor) => {
  const l = Array.from({ length: 7 }, (_, i) => {
    const t = (i / 7) * T + R(-0.25, 0.25);
    return [x + Math.cos(t) * w, y + Math.sin(t) * h, 1];
  });
  forma(g, l.map(([a, b]) => [a, b + 4, 1]), K);
  forma(g, l, cor);
  g.strokeStyle = K;
  g.lineWidth = 2.4;
  g.stroke();
};
quatro('pedraPasso', (g, v) => laje(g, 0, 0, 19 + v * 2, 13, C().pedra[1 + (v % 2)]), chato);
// mourão da ponte: toco com a corda enrolada e uma volta de linha vermelha
quatro('mourao', (g, v) => {
  g.rotate((v - 1.5) * 0.045);
  pol(g, [[-7, 5], [-8, -30 - v * 2], [8, -31 - v * 2], [7, 5]], c('#8a5c40'), 3);
  ov(g, 0, -31 - v * 2, 8.5, 4.6, c('#c9986a'), 2.6);
  for (const y of [-13, -18]) cordao(g, [[-8, y], [0, y + 2], [8, y]], 3.4, c('#e3cda0'), 1.6);
  risco(g, [[-7, -23], [0, -21.5], [7, -23]], 3, c('#d23a42'));
});
quatro('rampa', (g, v) => {
  for (let i = 0; i < 5; i++) {
    const y = -26 + i * 13;
    oval(g, R(-4, 4), y, 30 - v, 6, c('#8a6a4a'));
    oval(g, R(-4, 4), y - 2, 26 - v, 4, c(['#c9a070', '#b8905f'][i % 2]));
  }
}, chato);
// terra pisada: passa um pouco do bloco, para os vizinhos se emendarem num caminho só de beira torta
quatro('chaoBatido', (g, v) => {
  const t = [0, 3, -2, 2][v];
  forma(g, [[-40, -24 + t], [-20, -33], [4, -31 - t], [26, -34], [41, -22], [39, 4 + t], [41, 25], [18, 33 - t], [-8, 31], [-30, 34], [-42, 20 - t], [-39, -2]], c('#8a6a4a'));
  for (let i = 0; i < 2; i++) oval(g, R(-20, 20), R(-14, 14), R(6, 12), R(3, 5), c('#7f6043'));
  if (v % 2) oval(g, R(-22, 22), R(-14, 14), 3.4, 2.4, c('#a3876a'));
}, chato);
// o calçamento da cidade: enche o bloco (o enfeite sai a 0,9), para um emendar no outro
quatro('calcada', (g, v) => {
  pol(g, [[-36, -29], [36, -29], [36, 29], [-36, 29]], c('#5f5a6e'), 0);
  for (let j = 0; j < 4; j++) {
    const y = -29 + j * 14.5;
    for (let x = -36 - ((j + v) % 3) * 8; x < 36; x += 24) {
      const [a, b] = [Math.max(-35, x + 1.5), Math.min(35, x + 22.5)];
      if (b - a < 5) continue;
      pol(g, [[a, y + 3], [a + 3, y + 1.4], [b - 3, y + 1.4], [b, y + 3.5], [b - 1.5, y + 13], [a + 1.5, y + 13]], c(['#9a93a4', '#8b8597', '#a8a1ac'][Math.floor(R(0, 3))]), 0);
    }
  }
}, chato);
quatro('retalho', (g, v) => {
  const cores = ['#b5453e', '#3f7a76', '#d9a441', '#8a5aa3'];
  pol(g, [[-26, -20], [22, -24], [28, 18], [-22, 22]], c(cores[v]), 2.6);
  pol(g, [[-4, -14], [18, -16], [20, 4], [-2, 6]], c(cores[(v + 1) % 4]), 2);
  pesponto(g, [[-20, -14], [16, -18], [22, 12], [-16, 16], [-20, -14]], c('#f7e7c4'), 11, 3.4);
}, chato);
quatro('velaDeCera', (g, v) => {
  pol(g, [[-7, 2], [-6, -24 - v * 3], [6, -24 - v * 3], [7, 2]], c('#f1e6cc'), 2.6);
  bl(g, [[-5, -29 - v * 3], [0, -46 - v * 3, 1], [5, -29 - v * 3], [0, -24 - v * 3]], '#ff9a2e', 2.2);
  oval(g, 0, -30 - v * 3, 2.4, 4, '#ffe99a');
}, (n, f) => d(n, f, 3));
quatro('alfinete', (g, v) => {
  cordao(g, [[0, 2], [v * 3 - 5, -44]], 3.6, c('#d8dde8'), 2);
  ov(g, v * 3 - 5, -48, 8, 8, c(['#d8434e', '#e8b64c', '#4a9ae8', '#8fc154'][v]), 2.6);
});
quatro('linhaVermelha', (g, v) => {
  const l = [[-34, 0], [-14, -4 + v * 2], [6, 4 - v * 2], [34, 0]];
  risco(g, l, 7, K);
  risco(g, l, 4.6, '#e0465a');
}, chato);
quatro('entulho', (g, v) => {
  for (let i = 0; i < 4; i++) {
    const x = R(-20, 20);
    const y = R(-12, -2);
    pol(
      g,
      [[x - R(6, 11), y + 4], [x - 2, y - R(4, 11)], [x + R(6, 11), y]],
      c(['#8a5a43', '#9a959c', '#b5453e', '#e3cda0'][(i + v) % 4]),
      2.4
    );
  }
  for (let i = 0; i < 4; i++) risco(g, [[R(-24, 20), R(-14, 0)], [R(-20, 24), R(-16, 0)]], 2, c('#d8d2c8'));
}, (n, f) => d(n, f, 2.6));
quatro('canteiro', (g, v) => {
  pol(g, [[-31, -28], [31, -30], [32, 28], [-30, 29]], c('#5a3a34'), 3);
  for (let i = 0; i < 3; i++) {
    const y = -18 + i * 19;
    oval(g, 0, y, 27, 6, c('#7a4c44'));
    for (let k = 0; k < 3; k++) for (const a of [-2.3, -0.8]) P.folhinha(g, -18 + k * 18 + v, y, 11, a, 3.6, folha(0)[2], null);
  }
}, chato);
quatro('botaoGrande', (g, v) => {
  g.save();
  g.scale(1, 0.55);
  botao(g, 0, -6, 28, c(['#b5453e', '#3f7a76', '#d9a441', '#8a5aa3'][v]), c(['#d8635a', '#5a9a94', '#f0c05f', '#a878c0'][v]));
  g.restore();
}, (n, f) => d(n, f, 4));
quatro('carretelCaido', (g, v) => {
  g.rotate(1.57 * 0.9 * (v % 2 ? -1 : 1));
  g.translate(v % 2 ? 4 : -4, 14);
  pol(g, [[-12, -6], [-12, -30], [12, -30], [12, -6]], c('#3f7a76'), 2.6);
  for (let i = 0; i < 3; i++) risco(g, [[-12, -24 + i * 7], [12, -20 + i * 7]], 1.6);
  ov(g, 0, -6, 18, 7, c('#956048'), 2.6);
  ov(g, 0, -30, 18, 7, c('#956048'), 2.6);
}, (n, f) => d(n, f, 4));
quatro('penas', (g, v) => {
  for (let i = 0; i < 3 + (v % 2); i++) P.folhinha(
    g,
    R(-16, 12),
    R(-8, 2),
    R(15, 22),
    R(-0.6, 0.6) + (i % 2 ? Math.PI : 0),
    4.6,
    c('#e9e4f4'),
    c('#b9aed0'),
    true
  );
}, (n, f) => d(n, f, 2));
quatro('ossinhos', (g, v) => {
  for (let i = 0; i < 3; i++) {
    const x = R(-16, 10);
    const y = R(-10, 2);
    const a = R(-0.8, 0.8) + v;
    const fim = [x + Math.cos(a) * 13, y + Math.sin(a) * 6];
    cordao(g, [[x, y], fim], 3.6, c('#f1e6cc'), 2);
    for (const [px, py] of [[x, y], fim]) ov(g, px, py, 3.6, 3.4, c('#f1e6cc'), 1.8);
  }
}, (n, f) => d(n, f, 0));
quatro('placaTorta', (g, v) => {
  g.rotate((v - 1.5) * 0.08);
  cordao(g, [[0, 4], [2, -44]], 7, c('#956048'), 2.4);
  pol(g, [[-28, -76], [26, -86], [30, -46], [-24, -40]], c('#c9a070'), 3.4);
  risco(g, [[-16, -68], [16, -73]], 3.4, c('#6f4a38'));
  risco(g, [[-14, -55], [8, -58]], 3.4, c('#6f4a38'));
  xis(g, 18, -55, 6, c('#d23a42'), 3.4);
});
quatro('bandeirola', (g, v) => {
  cordao(g, [[0, 3], [0, -92]], 4.6, c('#d8dde8'), 2);
  ov(g, 0, -96, 7, 7, c('#d8434e'), 2.4);
  const cores = ['#d8434e', '#e8b64c', '#3f7a76', '#8a5aa3'];
  for (let i = 0; i < 3; i++) pol(g, [[2, -88 + i * 17], [32 - i * 4, -80 + i * 17], [2, -73 + i * 17]], c(cores[(i + v) % 4]), 2.6);
});
quatro('movelQuebrado', (g, v) => {
  if (v % 2) {
    pol(g, [[-30, -22], [14, -34], [20, -24], [-24, -10]], c('#956048'), 3);
    cordao(g, [[-22, -14], [-28, 4]], 6, c('#6f4a38'), 2.4);
    cordao(g, [[10, -26], [22, 2]], 6, c('#6f4a38'), 2.4);
    cordao(g, [[24, -6], [40, 2]], 6, c('#6f4a38'), 2.4);
  } else {
    pol(g, [[-18, -28], [12, -20], [10, -8], [-20, -14]], c('#a8714a'), 3);
    cordao(g, [[-18, -28], [-24, -60]], 6, c('#956048'), 2.4);
    cordao(g, [[-4, -24], [-10, -50]], 6, c('#956048'), 2.4);
    cordao(g, [[-24, -58], [-9, -50]], 6, c('#956048'), 2.4);
    cordao(g, [[10, -10], [14, 5]], 5, c('#6f4a38'), 2.4);
    cordao(g, [[-16, -14], [-18, 4]], 5, c('#6f4a38'), 2.4);
  }
});
// lírios das lagoas
chato('lirio', (g) => {
  oval(g, 0, 0, 25, 13, K);
  oval(g, 0, 0, 22, 10.5, folha(0)[2]);
  forma(g, [[0, 0, 1], [25, -7, 1], [26, 4, 1]], C().agua[0]);
});
