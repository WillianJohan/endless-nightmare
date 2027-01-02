// Os Pontinhos, em peças soltas para se mexerem (../../pontinhos.js), a casa deles e o sensor de baú. A bola do Novelo, as lâminas da
// Tesourinha e a chama do Pavio giram em volta do ponto (0, 0) do próprio desenho.
import { bl, botao, cordao, dentroDe, ov, oval, pesponto, pol, risco, xis, K } from '../traco.js';
import { c } from '../cores.js';
import { desenho } from '../registro.js';

const olhinhos = (g, x, y, r = 3.4) => {
  for (const s of [-1, 1]) (oval(g, x + s * 7, y, r, r + 0.8, K), oval(g, x + s * 7 - 1, y - 1.4, 1.2, 1.2, '#fff6e2'));
};
const sorriso = (g, x, y) => risco(g, [[x - 4, y], [x, y + 3], [x + 4, y]], 2.2);
const bochechas = (g, x, y, cor) => { for (const s of [-1, 1]) oval(g, x + s * 13, y, 3.6, 2.4, c(cor)); };

// ---- Novelo: uma bola de lã que rola por dentro enquanto o rosto continua de pé
const LA = { novelo: ['#e8a0b4', '#c9708c', '#f7d0d8'], pavio: ['#f0dcae', '#cfa869', '#fff2cf'], tesourinha: ['#8fc4bd', '#5a938f', '#cdeae2'],
  dedal: ['#c3ccd6', '#7d86a0', '#eef3f6'], agulheta: ['#c79ad6', '#8a5a9c', '#ecd6f2'] };
const fios = (g, r, [, escuro, claro]) => {
  for (const [a, cor] of [[-0.6, escuro], [0.1, claro], [0.7, escuro]])
    risco(g, [[-r * 0.95, a * r * 0.7], [-r * 0.3, a * r - r * 0.32], [r * 0.4, a * r - r * 0.2], [r * 0.95, a * r * 0.8]], 3, c(cor));
  risco(g, [[-r * 0.5, -r * 0.8], [r * 0.05, -r * 0.1], [r * 0.2, r * 0.9]], 3, c(claro));
  risco(g, [[r * 0.1, -r * 0.95], [r * 0.55, -r * 0.1], [r * 0.6, r * 0.7]], 3, c(escuro));
};
const bola = (r, cores) => (g) => {
  ov(g, 0, 0, r, r, c(cores[0]), 0);
  dentroDe(g, Array.from({ length: 12 }, (_, k) => [Math.cos((k * Math.PI) / 6) * r, Math.sin((k * Math.PI) / 6) * r]), null, () => fios(g, r, cores));
};
desenho('pt_novelo.bola', bola(21, LA.novelo), { contorno: 4 });
desenho('pt_novelo.rosto', (g) => {
  olhinhos(g, 0, -2);
  sorriso(g, 0, 5);
  bochechas(g, 0, 4, '#d9506e');
}, { contorno: 0 });
desenho('pt_novelo.pe', (g) => ov(g, 0, -4, 7, 4.6, c('#c9708c'), 0), { contorno: 3.4 });
desenho('pt_novelo.laco', (g) => {
  for (const s of [-1, 1]) bl(g, [[0, 0], [s * 12, -9], [s * 14, 3]], c('#5a938f'), 2.4);
  ov(g, 0, -1, 3.6, 3.6, c('#8fc4bd'), 2.2);
}, { contorno: 3 });
desenho('pt_fio', (g) => risco(g, [[-9, 0], [-3, -3], [3, 3], [9, 0]], 3.4, c(LA.novelo[1])), { contorno: 0 });

// ---- Pavio: um toco de vela de pano, com a chama na cabeça
desenho('pt_pavio', (g) => {
  for (const s of [-1, 1]) ov(g, s * 8, -3, 6, 4, c('#b98146'), 2.4);
  bl(g, [[-15, -5], [-16, -34], [-13, -44], [13, -44], [16, -34], [15, -5], [0, -1]], c('#f0dcae'), 0);
  bl(g, [[-15, -38], [-13, -46], [0, -49], [13, -46], [15, -38], [11, -31], [7, -38], [1, -27], [-5, -38], [-10, -33]], c('#fff2cf'), 2.2);
  pesponto(g, [[-13, -10], [13, -10]], c('#b5453e'), 7, 2.6);
  olhinhos(g, 0, -22);
  sorriso(g, 0, -16);
  bochechas(g, 0, -17, '#e58a4a');
  risco(g, [[0, -48], [1, -56]], 4, c('#5d3b2c'));
}, { contorno: 4 });
desenho('pt_chama', (g) => {
  bl(g, [[0, -27, 1], [8, -12], [7, 0], [0, 4], [-7, 0], [-8, -11]], '#ff8a2e', 0);
  bl(g, [[1, -17, 1], [4.5, -5], [0, 2], [-4.5, -4]], '#ffe58a', 0);
}, { contorno: 0 });

// ---- Tesourinha: as pontas são as pernas, e os aros, as orelhas
desenho('pt_tesourinha.lamina', (g) => {
  bl(g, [[-3, -4], [4, -6], [5, 12], [0, 34, 1], [-4, 12]], c('#c3ccd6'), 0);
  risco(g, [[1.6, -2], [1.6, 24]], 2, c('#eef3f6'));
  ov(g, 5, -25, 10, 12, c('#b5453e'), 0, 0.3);
  oval(g, 5, -25, 4.8, 6.6, c('#5b2326'), 0.3);
  cordao(g, [[1, -3], [2, -14]], 5, c('#b5453e'), 0);
}, { contorno: 4 });
desenho('pt_tesourinha.rosto', (g) => {
  ov(g, 0, 0, 14, 12, c('#e3cda0'), 2.6);
  for (const s of [-1, 1]) (oval(g, s * 5.4, -1.6, 2.8, 3.4, K), oval(g, s * 5.4 - 0.8, -2.8, 1, 1, '#fff6e2'));
  risco(g, [[-3, 4], [0, 6], [3, 4]], 2);
  for (const s of [-1, 1]) oval(g, s * 9.6, 3, 2.4, 1.7, c('#e08a7a'));
}, { contorno: 0 });

// ---- Dedal: um dedal de metal de cabeça para cima, com as covinhas e uma faixa de pano
desenho('pt_dedal', (g) => {
  for (const s of [-1, 1]) ov(g, s * 9, -3, 6.4, 4, c('#5d6274'), 2.4);
  bl(g, [[-20, -4, 1], [-15, -36], [-7, -45], [7, -45], [15, -36], [20, -4, 1], [0, 0]], c('#c3ccd6'), 0);
  for (const [y, xs] of [[-39, [-5, 5]], [-32, [-10, 0, 10]]]) for (const x of xs) oval(g, x, y, 2.1, 2.1, c('#7d86a0'));
  bl(g, [[-20.5, -3, 1], [-19, -10], [19, -10], [20.5, -3, 1], [0, 1]], c('#b5453e'), 2.4);
  pesponto(g, [[-16, -6], [16, -6]], c('#f7e7c4'), 7, 2.2);
  olhinhos(g, 0, -21);
  sorriso(g, 0, -15);
  bochechas(g, 0, -16, '#e08a7a');
  risco(g, [[-13, -36], [-15, -24]], 2.6, '#ffffff');
}, { contorno: 4 });

// ---- Agulheta: comprida e fina, com a linha passada no olho da agulha
desenho('pt_agulheta', (g) => {
  bl(g, [[-7, -62], [0, -72], [7, -62], [8, -30], [0, 0, 1], [-8, -30]], c('#dfe8f5'), 0);
  oval(g, 0, -60, 2.6, 6, K);
  risco(g, [[0, -58], [12, -66], [17, -52], [27, -57]], 3.4, c('#b5453e'));
  bl(g, [[-12, -44], [0, -48], [12, -44], [12, -27], [0, -22], [-12, -27]], c('#ecd6f2'), 2.4);
  for (const s of [-1, 1]) (oval(g, s * 5, -36, 2.6, 3.2, K), oval(g, s * 5 - 0.8, -37.2, 0.9, 0.9, '#fff6e2'));
  risco(g, [[-3, -30], [0, -28], [3, -30]], 2);
  risco(g, [[3, -20], [1.4, -8]], 2, '#ffffff');
}, { contorno: 4 });

// ---- o que sobra de quem o Avesso descosturou: o novelinho mole, com a ponta solta
for (const [tipo, cores] of Object.entries(LA))
  desenho(`pt_solto.${tipo}`, (g) => {
    cordao(g, [[8, -4], [20, -1], [27, -7], [34, -3]], 3, c(cores[1]), 2);
    g.translate(0, -12);
    bola(13, cores)(g);
    for (const s of [-1, 1]) xis(g, s * 5, -1, 2.4, K, 2.2);
  }, { contorno: 3.6 });

// ---- o balão do que falta
desenho('pt_balao', (g) => {
  bl(g, [[-19, -44], [0, -49], [19, -44], [22, -28], [17, -13], [4, -9], [0, 0, 1], [-5, -9], [-17, -13], [-22, -28]], '#fff6e2', 0);
  pesponto(g, [[-14, -15], [14, -15]], '#d9bb85', 7, 1.6);
}, { contorno: 3.4 });
const sinal = { cheio: (g) => (pol(g, [[-3.4, -40], [3.4, -40], [2.2, -25], [-2.2, -25]], '#b5393c', 0), oval(g, 0, -20, 2.9, 2.9, '#b5393c')),
  caminho: (g) => (risco(g, [[-6, -35], [-2, -40], [5, -38], [4, -31], [0, -27], [0, -24]], 4, '#3f7a76'), oval(g, 0, -19, 2.7, 2.7, '#3f7a76')),
  medo: (g) => { for (const y of [-36, -28, -20]) risco(g, [[-10, y], [-4, y - 3], [3, y + 3], [10, y]], 3.2, '#5b4a88'); } };
for (const [nome, fn] of Object.entries(sinal)) desenho(`pt_sinal.${nome}`, fn, { contorno: 0 });

// ---- o cestinho de vime, forrado de pano
desenho('c_cestinho', (g) => {
  bl(g, [[-27, -26], [0, -34], [27, -26], [20, -16], [-20, -16]], c('#5b3a2c'), 0);
  bl(g, [[-28, -26, 1], [28, -26, 1], [22, 0], [0, 4], [-22, 0]], c('#c08a4e'), 0);
  for (const y of [-18, -10, -3]) risco(g, [[-25 - y * 0.05, y], [0, y + 4], [25 + y * 0.05, y]], 2.6, c('#8a5a33'));
  for (const x of [-16, -5, 6, 17]) risco(g, [[x * 1.15, -22], [x, 0]], 2.6, c('#e0b071'));
  bl(g, [[-31, -29], [0, -23], [31, -29], [27, -17], [14, -21], [4, -13], [-7, -20], [-18, -14], [-28, -19]], c('#b5453e'), 2.6);
  pesponto(g, [[-26, -23], [0, -19], [26, -23]], c('#f7e7c4'), 9, 2.4);
  botao(g, 0, -7, 5, c('#f0dcae'), c('#cfa869'));
}, { contorno: 4.5 });

// ---- o sensor de baú: um baúzinho de pedra com um olho. `.k1` procura o vazio
const sensor = (on, vazio) => (g) => {
  const luz = on ? '#ff3b46' : c('#7a2a34');
  bl(g, [[-22, 2, 1], [-20, -18], [20, -18], [22, 2, 1]], c('#8d899a'), 3.4);
  bl(g, [[-21, -18, 1], [-19, -34], [0, -39], [19, -34], [21, -18, 1]], c('#6d687c'), 3);
  ov(g, 0, -9, 5, 4, luz, 2);
  if (vazio) {
    g.strokeStyle = luz;
    g.lineWidth = 3.4;
    g.strokeRect(-9, -32, 18, 9);
  } else pol(g, [[-10, -32], [10, -32], [10, -22], [-10, -22]], luz, 2.2);
  if (on) oval(g, -1.6, -10.4, 2, 1.4, '#ffc0b0');
};
for (const [k, vazio] of [['', false], ['.k1', true]]) for (const on of [false, true]) desenho(`c_sensorBau${k}${on ? '.on' : ''}`, sensor(on, vazio), { contorno: 4.5 });
