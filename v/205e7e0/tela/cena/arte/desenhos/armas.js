// Armas e o que mais se segura na mão. Cada uma é desenhada em pé, com o punho em (0, 0) e a ponta para cima; a mão usa o
// desenho como está (`arma.<item>`) e o ícone usa o mesmo desenho deitado em diagonal.
import { K, oval, risco } from '../traco.js';
import { bl, pol, ov, cordao, pesponto, botao, xis } from '../traco.js';
import { c } from '../cores.js';
import { desenho } from '../registro.js';

const PAU = '#9a6a48';
const PAU2 = '#6f4a38';
const FERRO = '#8f98a8';
const ACO = '#c9d3d8';
const PEDRA = '#9a959c';
const SILEX = '#5d6b7a';
const OSSO = '#f1e6cc';
const LINHA = '#d23a42';
const PRATA = '#e6ecf4';

const cabo = (g, ate, w = 9, cor = PAU) => cordao(g, [[0, 26], [-1, -10], [0, ate]], w, c(cor), 3);
const amarra = (g, y, cor = LINHA, n = 3) => {
  for (let i = 0; i < n; i++) cordao(g, [[-9, y + i * 6 + 2], [9, y + i * 6 - 3]], 3.2, c(cor), 1.6);
};
const punho = (g) => amarra(g, -6, '#c9b46a', 3);
const guarda = (g, y, cor, larg = 20) => pol(g, [[-larg, y - 3], [larg, y - 7], [larg + 1, y + 3], [-larg, y + 7]], c(cor));
const lamina = (g, y0, comp, larg, cor, brilho = '#ffffff') => {
  bl(g, [[-larg, y0, 1], [-larg * 0.95, y0 - comp * 0.7], [0, y0 - comp, 1], [larg * 0.95, y0 - comp * 0.7], [larg, y0, 1]], c(cor), 3);
  risco(g, [[-larg * 0.35, y0 - 6], [-larg * 0.3, y0 - comp * 0.75]], 3, brilho);
};
const lascada = (g, y0, comp, larg, cor) => {
  pol(
    g,
    [
      [-larg, y0], [-larg - 3, y0 - comp * 0.35], [-larg * 0.55, y0 - comp * 0.55], [-larg * 0.8, y0 - comp * 0.72], [2, y0 - comp],
      [larg * 0.6, y0 - comp * 0.75], [larg + 3, y0 - comp * 0.42], [larg, y0]
    ],
    c(cor)
  );
  risco(g, [[2, y0 - comp * 0.9], [-4, y0 - comp * 0.55], [3, y0 - comp * 0.2]], 2.4, c('#a9bac6'));
};
const machadinha = (g, y, cor, larg = 34, alto = 40) => {
  pol(
    g,
    [
      [-4, y - alto * 0.35], [larg * 0.7, y - alto * 0.75], [larg, y], [larg * 0.72, y + alto * 0.6], [-4, y + alto * 0.25], [-16, y + 4],
      [-16, y - 12]
    ],
    c(cor)
  );
  risco(g, [[larg - 7, y - alto * 0.4], [larg - 6, y + alto * 0.35]], 3.4, c(ACO));
};
const bico = (g, y, cor, larg, alto) => {
  pol(
    g,
    [[-larg, y + alto * 1.6], [-larg * 0.55, y - alto * 0.5], [0, y - alto], [larg * 0.55, y - alto * 0.5], [larg, y + alto * 1.6], [larg * 0.45, y + alto], [0, y + alto * 0.8],
      [-larg * 0.45, y + alto]],
    c(cor)
  );
  risco(g, [[-larg * 0.6, y], [0, y - alto * 0.5], [larg * 0.55, y]], 3, c(ACO));
};
const CIPO = '#8fa05a';
const CRISTAL = '#6fe0ef';
const CARMIM = '#e0465a';
// o que muda de uma arma para outra do mesmo estilo: a cor do gume, a luz nele, o cabo e a amarra
const MATERIA = {
  Pedregulho: { cor: PEDRA, luz: '#d8d3da', pau: PAU2, fio: CIPO },
  Silex: { cor: SILEX, luz: '#a9bac6', pau: PAU, fio: LINHA },
  Pedra: { cor: PEDRA, luz: '#d8d3da', pau: PAU2, fio: LINHA, guarda: '#8a5a3c' },
  Navalha: { cor: CARMIM, luz: '#ffd9d0', pau: '#4a2a44', fio: '#c9b46a', guarda: '#2f2438' },
  Chifre: { cor: OSSO, luz: '#ffffff', pau: '#5a3448', fio: LINHA, guarda: '#8a2f38' },
  Ferro: { cor: FERRO, luz: ACO, pau: PAU2, fio: LINHA, guarda: '#4f5668' },
  Prata: { cor: PRATA, luz: '#ffffff', pau: '#33406b', fio: LINHA, guarda: '#e8b64c' },
  Cristal: { cor: CRISTAL, luz: '#eaffff', pau: '#2f2438', fio: '#8d97ab', guarda: '#4a7fd0' },
};
const tinta = (q) => (q === CRISTAL ? q : c(q));
// cabo comprido e a lâmina curva para um lado
const foice = (m) => (g) => {
  cordao(g, [[0, 58], [-3, 0], [2, -112]], 9, c(m.pau), 3);
  bl(g, [[-10, -104, 1], [-6, -124], [22, -142], [56, -130], [80, -92, 1], [54, -108], [28, -112], [6, -98, 1]], tinta(m.cor), 3);
  risco(g, [[4, -120], [28, -130], [56, -118]], 3, m.luz);
  if (m.guarda) botao(g, 0, -108, 8, c(m.guarda));
  amarra(g, -98, m.fio);
  punho(g);
};
// a luva por cima da mão, com o material nos nós dos dedos
const manopla = (m) => (g) => {
  pol(g, [[-20, 12], [20, 12], [23, 30], [-23, 30]], c(m.guarda ?? m.pau), 3);
  bl(g, [[-24, 14], [-28, -8], [-20, -26], [4, -31], [24, -22], [27, 0], [22, 14]], c(m.pau === PAU ? '#a8714a' : m.pau), 3);
  for (const [x, y] of [[-18, -24], [0, -30], [18, -24]]) {
    if (m.cor === OSSO) bl(g, [[x - 7, y + 4, 1], [x + x * 0.35, y - 26, 1], [x + 8, y + 4, 1]], c(OSSO), 2.6);
    else if (m.cor === CRISTAL) pol(g, [[x - 8, y + 6], [x - 5, y - 12], [x + 1, y - 22], [x + 8, y - 8], [x + 8, y + 6]], CRISTAL, 2.6);
    else if (m.cor === SILEX) pol(g, [[x - 8, y + 6], [x, y - 17], [x + 9, y + 5]], c(SILEX), 2.6);
    else ov(g, x, y, 10, 9, c(m.cor), 2.6);
    risco(g, [[x - 3, y - 4], [x + 2, y - 5]], 2.4, m.luz);
  }
  pesponto(g, [[-18, 20], [18, 20]], c(m.fio), 8, 4);
};
// um cotovelo de madeira com as pontas do material
const bumerangue = (m) => (g) => {
  const inteiro = [PRATA, FERRO, CRISTAL].includes(m.cor);
  bl(g, [[-9, 16, 1], [-15, -18], [-10, -52], [14, -74], [54, -84, 1], [58, -68, 1], [28, -56], [12, -38], [8, -12], [10, 16, 1]], inteiro ? tinta(m.cor) : c(m.pau), 3);
  risco(g, [[-6, 0], [-3, -40], [18, -62]], 3, inteiro ? m.luz : c('#e8cfa0'));
  if (!inteiro) {
    const dente = m.cor === OSSO ? 18 : 10;
    pol(g, [[36, -84], [62 + dente, -90], [58, -66], [38, -64]], c(m.cor), 2.6);
    pol(g, [[-14, -4], [10, -4], [9, 18], [-4, 18 + dente], [-11, 16]], c(m.cor), 2.6);
  }
  if (m.guarda) botao(g, -2, -48, 7, c(m.guarda));
  cordao(g, [[-16, -26], [10, -30]], 4, c(m.fio), 1.6);
  cordao(g, [[18, -78], [24, -56]], 4, c(m.fio), 1.6);
};
// o que vai na ponta das armas abaixo: uma lasca, uma bola ou um cristal, conforme o material
const pedaco = (g, m, x, y, r) => {
  if (m.cor === CRISTAL) pol(g, [[x - r * 0.75, y + r * 0.7], [x - r, y - r * 0.3], [x, y - r * 1.5], [x + r, y - r * 0.4], [x + r * 0.7, y + r * 0.8]], CRISTAL, 3);
  else if (m.cor === SILEX) pol(g, [[x - r, y + r * 0.5], [x - r * 0.7, y - r * 0.7], [x + r * 0.2, y - r * 1.1], [x + r, y - r * 0.2], [x + r * 0.6, y + r * 0.9]], c(SILEX), 3);
  else ov(g, x, y, r, r, c(m.cor), 3);
  risco(g, [[x - r * 0.45, y - r * 0.1], [x - r * 0.1, y - r * 0.55]], 3, m.luz);
};
// uma ponta em bico (navalha, chifre) saindo de (x, y) no ângulo `a`
const espinho = (g, m, x, y, a, comp, larg = 7) => {
  g.save();
  g.translate(x, y);
  g.rotate(a);
  pol(g, [[-larg, 2], [0, -comp], [larg, 2]], tinta(m.cor), 2.6);
  g.restore();
};
// uma vara comprida com as duas pontas do material
const bastao = (m) => (g) => {
  cordao(g, [[0, 52], [-2, -20], [0, -96]], 10, c(m.pau), 3);
  for (const [y, s] of [[-98, 1], [54, -1]]) {
    if (m.cor === OSSO) espinho(g, m, 0, y, s > 0 ? 0 : Math.PI, 32, 9);
    else if (m.cor === SILEX || m.cor === CRISTAL || m.cor === PEDRA) pedaco(g, m, 0, y - s * 5, 13);
    else {
      pol(g, [[-9, y + s * 16], [9, y + s * 16], [11, y - s * 10], [-11, y - s * 10]], tinta(m.cor), 3);
      risco(g, [[-4, y + s * 10], [-5, y - s * 5]], 3, m.luz);
    }
    if (m.guarda) cordao(g, [[-8, y + s * 20], [8, y + s * 20]], 5, c(m.guarda), 1.8);
  }
  amarra(g, -18, m.fio, 4);
  punho(g);
};
// cabo curto, a corrente (corda, nas do começo) e a bola
const mangual = (m) => (g) => {
  cabo(g, -52, 11, m.pau);
  const elos = [[3, -60], [14, -70], [27, -74], [38, -68]];
  if (m.guarda) for (const [x, y] of elos) ov(g, x, y, 6, 5, c(m.guarda), 2.4);
  else cordao(g, [[0, -52], [14, -72], [40, -66]], 4.4, c(m.fio), 1.8);
  const [x, y] = [48, -46];
  for (let i = 0; i < 8; i++) if (m.cor !== PEDRA || m.guarda) espinho(g, m, x + Math.sin(i * 0.785) * 14, y - Math.cos(i * 0.785) * 14, i * 0.785, m.cor === CARMIM ? 19 : 13, 6);
  pedaco(g, m, x, y, 19);
  amarra(g, -50, m.fio, 2);
  punho(g);
};
// um graveto torto com a pedra na ponta
const varinha = (m) => (g) => {
  cordao(g, [[0, 24], [3, 0], [-3, -26], [1, -52]], 7, c(m.pau), 2.6);
  cordao(g, [[-2, -30], [9, -40], [12, -54]], 4, c(m.pau), 2);
  if (m.cor === CARMIM) espinho(g, m, 0, -54, 0.1, 34, 9);
  else pedaco(g, m, 1, -62, 12);
  if (m.guarda) botao(g, 0, -46, 6, c(m.guarda));
  amarra(g, -50, m.fio, 1);
  cordao(g, [[-6, 6], [7, 3]], 3.6, c('#c9b46a'), 1.6);
};
// da altura de quem segura: a ponta se enrola em volta da pedra
const cajado = (m) => (g) => {
  cordao(g, [[0, 58], [-3, 0], [0, -84]], 10, c(m.pau), 3);
  pedaco(g, m, 4, -114, 14);
  cordao(g, [[0, -82], [-18, -98], [-18, -126], [4, -140], [25, -126], [24, -106]], 8, c(m.guarda && m.cor !== OSSO ? m.guarda : m.pau), 2.8);
  if (m.cor === OSSO) for (const s of [-1, 1]) espinho(g, m, s * 17, -130, s * 0.7, 26, 7);
  amarra(g, -80, m.fio, 2);
  cordao(g, [[5, -70], [18, -58], [14, -42]], 3, c(m.fio), 1.6);
  punho(g);
};
// cabo curto e uma cabeça de quatro abas em volta da pedra
const cetro = (m) => (g) => {
  cabo(g, -58, 10, m.pau);
  const aba = m.guarda ?? m.pau;
  for (const s of [-1, 1]) bl(g, [[s * 4, -58, 1], [s * 24, -70], [s * 27, -92], [s * 15, -108, 1], [s * 15, -84], [s * 4, -72]], c(aba), 3);
  if (m.cor === OSSO) for (const s of [-1, 1]) espinho(g, m, s * 20, -98, s * 0.35, 26, 7);
  pedaco(g, m, 0, -90, 14);
  cordao(g, [[-10, -60], [10, -62]], 6, c(m.guarda ? m.luz : m.fio), 2);
  botao(g, 0, 26, 7, c(aba));
  punho(g);
};
const familia = (nome, fn, quais) => Object.fromEntries(quais.map((q) => [`${nome}${q}`, fn(MATERIA[q])]));
// as de prata e de cristal dos estilos antigos
const adagaDe = (m) => (g) => {
  cabo(g, -16, 9, m.pau);
  if (m.cor === CRISTAL) {
    pol(g, [[-9, -18], [-14, -44], [-6, -52], [2, -84], [13, -54], [8, -44], [10, -18]], CRISTAL);
    risco(g, [[-3, -26], [1, -66]], 3, m.luz);
  } else lamina(g, -20, 66, 9, m.cor, m.luz);
  guarda(g, -18, m.guarda, 16);
  punho(g);
};
const lancaDe = (m) => (g) => {
  cordao(g, [[0, 58], [-1, 0], [0, -100]], 9, c(m.pau), 3);
  if (m.cor === CRISTAL) {
    pol(g, [[-12, -98], [-17, -122], [0, -158], [16, -124], [12, -98]], CRISTAL);
    risco(g, [[-5, -108], [0, -142]], 3, m.luz);
  } else ponta(g, -104, m.cor, 13, 50);
  botao(g, 0, -100, 7, c(m.guarda));
  amarra(g, -92, m.fio);
  punho(g);
};
const marretaDe = (m) => (g) => {
  cabo(g, -88, 11, m.pau);
  if (m.cor === CRISTAL) pol(g, [[-42, -98], [-28, -122], [-6, -114], [14, -128], [42, -108], [36, -80], [10, -72], [-30, -76]], CRISTAL);
  else pol(g, [[-38, -114], [38, -118], [40, -78], [-38, -76]], c(m.cor));
  risco(g, [[-28, -104], [-6, -100], [26, -108]], 4, m.luz);
  botao(g, 0, -94, 9, c(m.guarda));
  punho(g);
};
const arcoDe = (m) => (g) =>
  arco(g, m.cor, m.cor === CRISTAL ? '#eaffff' : '#e8e0cc', (q) => {
    for (const s of [-1, 1]) pol(q, [[-2, s * 50], [20, s * 66], [8, s * 34]], tinta(m.cor === CRISTAL ? m.cor : m.guarda), 2.6);
  });
// pote de barro, para o que se joga
const pote = (g, cor) => {
  bl(g, [[-12, -40], [12, -40], [22, -18], [15, 4], [-15, 4], [-22, -18]], c(cor), 3.4);
  oval(g, -9, -22, 4, 8, 'rgba(255,255,255,.35)');
};
const METAIS = ['Prata', 'Cristal'];
// os escudos se seguram pelo meio, de frente: o punho fica atrás deles
const ESCUDOS = {
  // três tábuas amarradas num aro de cipó
  escudoMadeira: (g) => {
    ov(g, 0, -4, 37, 40, c(CIPO), 3.4);
    ov(g, 0, -4, 31, 34, c(PAU), 2.6);
    for (const x of [-11, 11]) risco(g, [[x, -35], [x + 1, -4], [x, 27]], 2.6, K);
    for (const [x, y] of [[-20, -14], [3, 10], [20, -6]]) risco(g, [[x - 5, y], [x + 5, y - 2]], 2.2, c(PAU2));
    cordao(g, [[-29, -8], [0, -2], [29, -8]], 5, c('#c9b46a'), 2);
    botao(g, 0, -4, 9, c(PAU2));
  },
  // chapa de ferro em ponta, com a borda clara e o botão vermelho
  escudoFerro: (g) => {
    bl(g, [[-35, -40, 1], [0, -48], [35, -40, 1], [34, 0], [20, 26], [0, 42, 1], [-20, 26], [-34, 0]], c('#4f5668'), 3.4);
    bl(g, [[-25, -31, 1], [0, -38], [25, -31, 1], [24, -2], [14, 18], [0, 30, 1], [-14, 18], [-24, -2]], c(FERRO), 2.6);
    risco(g, [[-16, -25], [-16, 0], [-9, 13]], 3.4, c(ACO));
    for (const [x, y] of [[-29, -34], [29, -34], [0, 35]]) ov(g, x, y, 3.6, 3.6, c(ACO), 1.8);
    botao(g, 0, -6, 11, c('#8a2f38'), c('#c2445a'));
  },
  // cristal lapidado preso num aro de prata
  escudoCristal: (g) => {
    pol(g, [[-22, -46], [22, -46], [40, -6], [22, 34], [-22, 34], [-40, -6]], c(PRATA), 3.4);
    pol(g, [[-16, -36], [16, -36], [29, -6], [16, 24], [-16, 24], [-29, -6]], CRISTAL, 2.6);
    for (const l of [[[-16, -36], [0, -6], [16, -36]], [[-29, -6], [0, -6], [29, -6]], [[-16, 24], [0, -6], [16, 24]]]) risco(g, l, 2.4, '#3fa9c4');
    risco(g, [[-17, -26], [-22, -12]], 4, '#eaffff');
    botao(g, 0, -6, 8, c('#4a7fd0'));
  },
};
const seixo = (g, x, y, rx, ry) => {
  ov(g, x, y, rx, ry, c(PEDRA), 3);
  risco(g, [[x - rx * 0.5, y - ry * 0.45], [x + rx * 0.1, y - ry * 0.6]], 3, c('#d8d3da'));
};
const ponta = (g, y, cor, larg = 11, comp = 34) => {
  pol(g, [[-larg, y], [0, y - comp], [larg, y], [0, y + 8]], c(cor));
  risco(g, [[0, y - comp + 6], [0, y - 2]], 2, c('#dfe8ee'));
};
const arco = (g, cor, corda, detalhe) => {
  g.save();
  g.translate(8, 0);
  cordao(g, [[-20, -66], [4, -54], [16, -28], [8, 0], [16, 28], [4, 54], [-20, 66]], 9, c(cor), 3);
  cordao(g, [[-20, -66], [-18, 0], [-20, 66]], 2.6, c(corda), 1.4);
  detalhe?.(g);
  pol(g, [[2, -12], [15, -12], [15, 12], [2, 12]], c('#8a2f38'), 2.4);
  g.restore();
};

export const ARMAS = {
  machadoPedregulho: (g) => {
    cabo(g, -72, 9, PAU2);
    seixo(g, 8, -82, 25, 19);
    amarra(g, -86, CIPO, 3);
  },
  picaretaPedregulho: (g) => {
    cabo(g, -80, 9, PAU2);
    bico(g, -84, PEDRA, 34, 11);
    amarra(g, -90, CIPO, 3);
  },
  picareta: (g) => {
    cabo(g, -84, 9);
    bico(g, -88, SILEX, 42, 11);
    amarra(g, -94, LINHA, 3);
    punho(g);
  },
  picaretaFerro: (g) => {
    cabo(g, -88, 11, PAU2);
    bico(g, -92, '#4f5668', 50, 12);
    pesponto(g, [[-10, -98], [10, -98]], c(LINHA), 8, 5);
    punho(g);
  },
  picaretaDiamante: (g) => {
    cabo(g, -88, 11, PAU2);
    bico(g, -92, '#bdf3fb', 52, 13);
    for (const s of [-1, 1]) risco(g, [[s * 14, -98], [s * 34, -92]], 3, '#ffffff');
    pesponto(g, [[-10, -98], [10, -98]], c(LINHA), 8, 5);
    punho(g);
  },
  adagaPedregulho: (g) => {
    cabo(g, -20, 9, PAU2);
    lascada(g, -20, 42, 13, PEDRA);
    amarra(g, -22, CIPO);
  },
  espadaPedregulho: (g) => {
    cabo(g, -92, 11, PAU2);
    for (const [s, y] of [[-1, -36], [1, -50], [-1, -66], [1, -82]]) seixo(g, s * 11, y, 12, 10);
    seixo(g, 0, -100, 13, 13);
    amarra(g, -20, CIPO);
  },
  lancaPedregulho: (g) => {
    cordao(g, [[0, 58], [-1, 0], [0, -104]], 8, c(PAU2), 3);
    lascada(g, -100, 36, 13, PEDRA);
    amarra(g, -106, CIPO);
  },
  espadaSilex: (g) => {
    cabo(g, -20, 10);
    lascada(g, -20, 86, 14, SILEX);
    guarda(g, -18, PAU2);
    amarra(g, -26);
    punho(g);
  },
  adagaFerro: (g) => {
    cabo(g, -16, 9, '#8a2f38');
    lamina(g, -20, 60, 10, FERRO, ACO);
    guarda(g, -18, '#4f5668', 16);
    punho(g);
  },
  marretaFerro: (g) => {
    cabo(g, -88, 11, PAU2);
    pol(g, [[-38, -114], [38, -118], [40, -78], [-38, -76]], c('#4f5668'));
    risco(g, [[-30, -106], [30, -109]], 4, c(ACO));
    pesponto(g, [[0, -112], [0, -80]], c(LINHA), 8, 5);
    punho(g);
  },
  adagaSilex: (g) => {
    cabo(g, -18);
    lascada(g, -18, 52, 11, SILEX);
    amarra(g, -22);
    punho(g);
  },
  adagaPedra: (g) => {
    cabo(g, -18);
    lamina(g, -20, 58, 12, PEDRA, '#d8d3da');
    guarda(g, -18, PAU2, 17);
    punho(g);
  },
  adagaNavalha: (g) => {
    cabo(g, -16, 9, '#4a2a44');
    bl(g, [[-10, -18, 1], [-8, -52], [6, -78], [30, -92, 1], [22, -68], [14, -46], [11, -18, 1]], c('#e0465a'), 3);
    risco(g, [[-3, -26], [0, -52], [20, -80]], 3, c('#ffd9d0'));
    guarda(g, -16, '#2f2438', 16);
    punho(g);
  },
  espadaMadeira: (g) => {
    cabo(g, -20, 10);
    lamina(g, -20, 88, 14, '#c39a66', '#e8cfa0');
    for (const y of [-42, -70]) risco(g, [[-6, y], [5, y - 7]], 2.2, K);
    guarda(g, -18, PAU2);
    punho(g);
  },
  espadaPedra: (g) => {
    cabo(g, -20, 10);
    lamina(g, -20, 94, 16, PEDRA, '#d8d3da');
    risco(g, [[9, -40], [2, -52], [10, -62]], 2.4);
    guarda(g, -18, PAU, 22);
    amarra(g, -22);
    punho(g);
  },
  espadaNavalha: (g) => {
    cabo(g, -20, 10, '#4a2a44');
    bl(
      g,
      [[-14, -22, 1], [-18, -60], [-8, -96], [14, -122, 1], [14, -92], [26, -74, 1], [12, -66], [22, -46, 1], [13, -22, 1]],
      c('#e0465a'),
      3
    );
    risco(g, [[-6, -32], [-8, -70], [6, -104]], 3.4, c('#ffd9d0'));
    guarda(g, -20, '#2f2438', 24);
    botao(g, 0, -20, 7, c('#e8b64c'));
    punho(g);
  },
  machadoSilex: (g) => {
    cabo(g, -84, 10);
    pol(g, [[-22, -84], [-8, -108], [20, -112], [38, -92], [30, -68], [8, -64], [-6, -72]], c(SILEX));
    risco(g, [[26, -100], [30, -84], [22, -74]], 3, c('#b8cbd6'));
    amarra(g, -92, LINHA, 4);
    punho(g);
  },
  machadoPedra: (g) => {
    cabo(g, -86, 11);
    pol(g, [[-34, -102], [-24, -118], [28, -120], [38, -104], [34, -76], [-28, -72]], c(PEDRA));
    for (const x of [-20, 18]) cordao(g, [[x, -118], [x + 6, -96], [x, -74]], 4, c('#8a5a3c'), 2);
    risco(g, [[-4, -110], [4, -98], [-2, -86]], 2.4);
    punho(g);
  },
  machadoChifre: (g) => {
    cabo(g, -92, 11, '#5a3448');
    for (const s of [-1, 1]) bl(
      g,
      [[s * 6, -104], [s * 30, -112], [s * 40, -138, 1], [s * 50, -100], [s * 40, -72], [s * 6, -78]],
      c(OSSO),
      3
    );
    botao(g, 0, -92, 13, c('#8a2f38'), c('#c2445a'));
    amarra(g, -72, LINHA, 3);
    punho(g);
  },
  lanca: (g) => {
    cordao(g, [[0, 58], [-1, 0], [0, -104]], 8, c(PAU), 3);
    ponta(g, -106, SILEX);
    amarra(g, -108);
    punho(g);
  },
  lancaPedra: (g) => {
    cordao(g, [[0, 58], [-1, 0], [0, -104]], 9, c(PAU2), 3);
    ponta(g, -108, PEDRA, 15, 40);
    amarra(g, -112);
    cordao(g, [[4, -100], [20, -86], [14, -66]], 3, c(LINHA), 1.6);
    punho(g);
  },
  lancaChifre: (g) => {
    cordao(g, [[0, 58], [-1, 0], [0, -104]], 9, c('#5a3448'), 3);
    bl(g, [[-10, -100, 1], [-6, -132], [14, -160, 1], [12, -128], [10, -100, 1]], c(OSSO), 3);
    bl(g, [[-9, -102, 1], [-30, -122, 1], [-12, -116]], c(OSSO), 2.6);
    botao(g, 0, -100, 8, c('#8a2f38'));
    cordao(g, [[5, -96], [24, -82], [18, -58]], 3.4, c(LINHA), 1.6);
    punho(g);
  },
  arco: (g) => arco(g, PAU, '#e8e0cc'),
  arcoCouro: (g) =>
    arco(g, '#8a5a3c', '#e8e0cc', (q) => {
      for (const y of [-44, -34, 34, 44]) cordao(q, [[2, y], [22, y - 4]], 5, c('#c2803f'), 2);
    }),
  arcoNavalha: (g) =>
    arco(g, '#5a2444', '#ff6a7a', (q) => {
      for (const s of [-1, 1]) pol(q, [[0, s * 52], [24, s * 70], [4, s * 40]], c('#e0465a'));
    }),
  frasco: (g) => {
    ov(g, 0, -16, 19, 20, c('#a8ec2e'), 3.4);
    pol(g, [[-7, -34], [7, -34], [8, -48], [-8, -48]], c('#cfe8ee'));
    pol(g, [[-9, -48], [9, -48], [7, -57], [-7, -57]], c(PAU));
    oval(g, -7, -22, 5, 8, 'rgba(255,255,255,.7)');
    xis(g, 2, -10, 5, K);
  },
  tocha: (g) => {
    cordao(g, [[0, 28], [-1, -20], [0, -46]], 9, c(PAU2), 3);
    ov(g, 0, -52, 12, 13, c('#c9a86a'), 3);
    amarra(g, -52, '#8a5a3c', 2);
    bl(g, [[-12, -58], [-16, -76], [-4, -84], [-2, -102, 1], [8, -86], [16, -92, 1], [14, -68], [6, -56]], '#ff9a2e', 3);
    bl(g, [[-5, -62], [-6, -74], [2, -86, 1], [8, -70], [4, -60]], '#ffe58a', 0);
    punho(g);
  },
  machado: (g) => {
    cabo(g, -74, 9);
    machadinha(g, -76, FERRO);
    amarra(g, -80, '#c9b46a', 3);
    punho(g);
  },
  machadoFerro: (g) => {
    cabo(g, -86, 11, PAU2);
    machadinha(g, -88, '#4f5668', 44, 56);
    pesponto(g, [[-10, -100], [-10, -76]], c(LINHA), 8, 5);
    punho(g);
  },
  clavaOsso: (g) => {
    cordao(g, [[0, 26], [-1, -20], [1, -70]], 11, c(OSSO), 3);
    for (const [x, y] of [[-13, -92], [14, -94], [0, -106]]) ov(g, x, y, 17, 16, c(OSSO), 3);
    ov(g, 0, -88, 15, 15, c(OSSO), 0);
    amarra(g, -74, LINHA, 4);
    punho(g);
  },
  espadaFerro: (g) => {
    cabo(g, -18, 9, '#8a2f38');
    lamina(g, -26, 92, 12, FERRO, ACO);
    for (const s of [-1, 1]) {
      g.strokeStyle = K;
      g.lineWidth = 11;
      g.beginPath();
      g.arc(s * 15, -16, 10, 0, 6.3);
      g.stroke();
      g.strokeStyle = c('#c2445a');
      g.lineWidth = 6;
      g.stroke();
    }
    botao(g, 0, -28, 7, c(ACO));
  },
  lancaFerro: (g) => {
    cordao(g, [[0, 58], [-1, 0], [0, -100]], 8, c('#8d97ab'), 3);
    oval(g, 0, 40, 3, 11, K);
    ponta(g, -104, '#4f5668', 13, 48);
    amarra(g, -104);
    punho(g);
  },
  laminaPrata: (g) => {
    cabo(g, -18, 9, '#33406b');
    lamina(g, -20, 112, 9, PRATA);
    g.strokeStyle = c(LINHA);
    g.lineWidth = 3;
    g.beginPath();
    g.moveTo(2, -40);
    g.bezierCurveTo(22, -50, 8, 6, 24, 18);
    g.stroke();
    guarda(g, -18, '#e8b64c', 18);
    punho(g);
  },
  laminaCristal: (g) => {
    cabo(g, -18, 9, '#2f2438');
    pol(g, [[-10, -22], [-19, -56], [-8, -68], [-15, -92], [3, -118], [17, -88], [9, -74], [18, -48], [10, -22]], '#6fe0ef');
    risco(g, [[-4, -32], [2, -66], [1, -100]], 3, '#eaffff');
    guarda(g, -20, '#8d97ab', 20);
    botao(g, 0, -20, 7, c('#4a7fd0'));
    punho(g);
  },
  besta: (g) => {
    pol(g, [[-9, 22], [9, 22], [8, -62], [-8, -62]], c(PAU));
    cordao(g, [[-44, -34], [-22, -54], [0, -60], [22, -54], [44, -34]], 8, c('#c39a66'), 3);
    cordao(g, [[-44, -34], [0, -16], [44, -34]], 2.6, c('#e8e0cc'), 1.4);
    ponta(g, -66, SILEX, 7, 20);
    ov(g, 0, -20, 7, 10, c(FERRO), 2.4);
  },
  ...familia('foice', foice, ['Pedregulho', 'Silex', 'Pedra', 'Navalha', 'Ferro', ...METAIS]),
  ...familia('manopla', manopla, ['Pedregulho', 'Silex', 'Pedra', 'Chifre', 'Ferro', ...METAIS]),
  ...familia('bumerangue', bumerangue, ['Pedregulho', 'Silex', 'Pedra', 'Chifre', 'Ferro', ...METAIS]),
  ...familia('bastao', bastao, ['Pedregulho', 'Silex', 'Pedra', 'Chifre', 'Ferro', ...METAIS]),
  ...familia('mangual', mangual, ['Pedregulho', 'Silex', 'Pedra', 'Navalha', 'Ferro', ...METAIS]),
  ...familia('varinha', varinha, ['Pedregulho', 'Silex', 'Pedra', 'Navalha', 'Ferro', ...METAIS]),
  ...familia('cajado', cajado, ['Pedregulho', 'Silex', 'Pedra', 'Chifre', 'Ferro', ...METAIS]),
  ...familia('cetro', cetro, ['Pedregulho', 'Silex', 'Pedra', 'Chifre', 'Ferro', ...METAIS]),
  ...familia('adaga', adagaDe, METAIS),
  ...familia('lanca', lancaDe, METAIS),
  ...familia('marreta', marretaDe, METAIS),
  ...familia('arco', arcoDe, METAIS),
  arcoPedregulho: (g) =>
    arco(g, PAU2, '#b9b58a', (q) => {
      for (const y of [-40, 40]) cordao(q, [[4, y], [20, y - 3]], 5, c(CIPO), 2);
    }),
  poteFogo: (g) => {
    pote(g, '#b5633a');
    pol(g, [[-9, -40], [9, -40], [6, -52], [-6, -52]], c('#e2cfae'), 2.6);
    bl(g, [[-9, -50], [-11, -64], [-1, -80, 1], [4, -68], [11, -72, 1], [9, -52]], '#ff9a2e', 2.6);
    bl(g, [[-4, -52], [-4, -62], [2, -70, 1], [5, -56]], '#ffe58a', 0);
  },
  bombaEsporo: (g) => {
    pote(g, '#5a5f8a');
    ov(g, 0, -44, 17, 11, '#5aa9e6', 3);
    for (const [x, y, r] of [[-8, -46, 3], [3, -49, 4], [10, -42, 2.6]]) oval(g, x, y, r, r, '#d9f3ff');
    xis(g, 0, -14, 6, '#d9f3ff');
  },
  rede: (g) => {
    bl(g, [[-20, -8], [-22, -30], [-4, -46], [18, -38], [23, -14], [6, 6]], c('#c9a86a'), 3);
    for (const l of [[[-20, -26], [2, 2]], [[-14, -40], [17, -4]], [[2, -46], [22, -22]], [[-19, -8], [6, -44]], [[-6, 2], [20, -34]]]) risco(g, l, 2.6, '#6f4a38');
    for (const [x, y] of [[-18, 4], [18, 4], [0, 10]]) ov(g, x, y, 7, 6, c(PEDRA), 2.4);
  },
  corneta: (g) => {
    bl(g, [[-6, 10, 1], [-13, -14], [-26, -42], [-14, -68], [14, -74], [32, -54], [24, -26], [8, -10], [5, 10, 1]], c('#f2c9b0'), 3.2);
    bl(g, [[-12, -48], [2, -66], [24, -56], [14, -36], [-2, -32]], c('#c9657a'), 2.6);
    risco(g, [[-18, -44], [-8, -22], [0, -6]], 3, c('#fff0e2'));
    amarra(g, -2, LINHA, 2);
  },
  tonico: (g) => {
    ov(g, 0, -16, 18, 20, c('#f0a92e'), 3.4);
    pol(g, [[-7, -34], [7, -34], [8, -48], [-8, -48]], c('#ffe3a3'));
    pol(g, [[-9, -48], [9, -48], [7, -57], [-7, -57]], c(PAU));
    oval(g, -7, -22, 5, 8, 'rgba(255,255,255,.7)');
    bl(g, [[-2, -26, 1], [8, -16], [2, -14], [5, -4, 1], [-6, -14], [0, -16]], '#d23a42', 0);
  },
  poteVagalume: (g) => {
    cordao(g, [[-10, 2], [0, -10], [10, 2]], 3.4, c('#d9b27a'), 2);
    pol(g, [[-14, 6], [14, 6], [20, 16], [20, 42], [-20, 42], [-20, 16]], '#cfe8b8');
    pol(g, [[-13, -2], [13, -2], [15, 7], [-15, 7]], c('#a8824a'));
    for (const [x, y] of [[-9, 20], [7, 16], [1, 29], [-10, 35], [11, 34]]) {
      oval(g, x, y, 5.6, 5.6, '#eaff8a');
      oval(g, x, y, 2.4, 2.4, '#ffffff');
    }
  },
  lanterna: (g) => {
    cordao(g, [[-10, 2], [0, -10], [10, 2]], 4, c(FERRO), 2);
    pol(g, [[-16, 4], [16, 4], [20, 40], [-20, 40]], '#ffd46a');
    oval(g, 0, 22, 6, 11, '#fff6c8');
    pol(g, [[-20, 40], [20, 40], [18, 47], [-18, 47]], c(FERRO));
    pol(g, [[-13, -2], [13, -2], [17, 6], [-17, 6]], c(FERRO));
  },
  ...ESCUDOS,
};
for (const [nome, fn] of Object.entries(ARMAS))
  desenho(`arma.${nome}`, (g) => (g.rotate(0.1), fn(g)), { e: 0.66, contorno: 6.4 });
// o ícone é o mesmo desenho em diagonal, encolhido para caber
const CAIXA = {
  lanca: [58, -140],
  lancaPedregulho: [58, -140],
  lancaPedra: [58, -148],
  lancaChifre: [58, -160],
  lancaFerro: [58, -152],
  arco: [70, -70],
  arcoCouro: [70, -70],
  arcoNavalha: [70, -72],
  lanterna: [48, -12],
  poteVagalume: [48, -12],
  frasco: [4, -57],
  besta: [22, -88],
  poteFogo: [4, -80],
  bombaEsporo: [4, -57],
  rede: [16, -46],
  corneta: [10, -74],
  tonico: [4, -57],
};
// quem é do mesmo estilo cabe na mesma caixa
const CAIXA_DO_ESTILO = [[/^foice/, [58, -142]], [/^manopla/, [32, -50]], [/^bumerangue/, [24, -92]], [/^lanca/, [58, -158]], [/^arco/, [70, -70]],
  [/^bastao/, [70, -130]], [/^mangual/, [28, -96]], [/^varinha/, [26, -90]], [/^cajado/, [58, -150]], [/^cetro/, [34, -124]], [/^escudo/, [42, -50]]];
const EM_PE = /^(lanterna|poteVagalume|frasco|poteFogo|bombaEsporo|rede|corneta|tonico|manopla|escudo)/;
for (const [nome, fn] of Object.entries(ARMAS)) {
  const [baixo, cima] = CAIXA[nome] ?? CAIXA_DO_ESTILO.find(([q]) => q.test(nome))?.[1] ?? [28, -118];
  desenho(`i_${nome}`, (g) => {
    const k = Math.min(0.78, 78 / (baixo - cima));
    g.translate(0, -30);
    g.rotate(EM_PE.test(nome) ? 0 : 0.72);
    g.scale(k, k);
    g.translate(0, -(baixo + cima) / 2);
    fn(g);
  });
}
