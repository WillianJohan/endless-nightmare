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
  besta: [22, -88]
};
for (const [nome, fn] of Object.entries(ARMAS)) {
  const [baixo, cima] = CAIXA[nome] ?? [28, -118];
  desenho(`i_${nome}`, (g) => {
    const k = Math.min(0.78, 78 / (baixo - cima));
    g.translate(0, -30);
    g.rotate(nome === 'lanterna' || nome === 'poteVagalume' || nome === 'frasco' ? 0 : 0.72);
    g.scale(k, k);
    g.translate(0, -(baixo + cima) / 2);
    fn(g);
  });
}
