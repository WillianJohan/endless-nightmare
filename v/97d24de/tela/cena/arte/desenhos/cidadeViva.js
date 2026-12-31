// As tochas de colocar, o que cuida da cidade pelo fio (nó, ampulheta, olho e sino) e o veio de redstone. `.on` é ligado.
import { bl, cordao, ov, oval, pol, risco } from '../traco.js';
import { c } from '../cores.js';
import { desenho } from '../registro.js';
import * as P from './plantas.js';

const APAGADO = '#7a2a34';
const ACESO = '#ff3b46';
const BRILHO = '#ffc0b0';
const PEDRA = '#8d899a';
const PEDRA2 = '#6d687c';
const PAU = '#8a5a3c';

// ---- as tochas: `.base` é sem a chama, que no mundo se mexe
const chama = (g, y) => {
  bl(g, [[-11, y], [-15, y - 17], [-4, y - 24], [-1, y - 41, 1], [8, y - 26], [15, y - 32, 1], [13, y - 9], [6, y + 2]], '#ff9a2e', 3);
  bl(g, [[-5, y - 4], [-6, y - 15], [2, y - 27, 1], [8, y - 11], [4, y - 1]], '#ffe58a', 0);
};
const posta = (resistente) => (g) => {
  cordao(g, [[0, 2], [-1, -16], [0, -34]], 8, c(PAU), 3);
  ov(g, 0, -36, 10, 9, c(resistente ? '#4a4252' : '#c9a86a'), 3);
  // a resistente é presa com aro de resina
  if (resistente) for (const y of [-29, -20]) cordao(g, [[-7, y], [7, y - 1]], 4, c('#f0a83a'), 1.8);
  else risco(g, [[-8, -34], [8, -38]], 2.4, c(PAU));
};
for (const [nome, forte] of [['tochaPosta', false], ['tochaResistentePosta', true]]) {
  desenho(`c_${nome}`, (g) => (posta(forte)(g), chama(g, -42)), { contorno: 4.5 });
  desenho(`c_${nome}.base`, posta(forte), { contorno: 4.5 });
}
// na mão e na bolsa
const naMao = (g) => {
  cordao(g, [[0, 28], [-1, -20], [0, -46]], 9, c(PAU), 3);
  ov(g, 0, -52, 12, 13, c('#4a4252'), 3);
  for (const y of [-43, -33]) cordao(g, [[-9, y], [9, y - 1]], 4.6, c('#f0a83a'), 2);
  chama(g, -60);
};
desenho('arma.tochaResistente', (g) => (g.rotate(0.1), naMao(g)), { e: 0.66, contorno: 6.4 });
desenho('i_tochaResistente', (g) => {
  g.translate(0, -30);
  g.rotate(0.72);
  g.scale(0.58, 0.58);
  g.translate(0, 36);
  naMao(g);
});

// ---- o nó e a ampulheta, deitados no chão: a seta é a saída. `.0` a `.3`: leste, sul, oeste e norte
const deitado = (g, lado) => (g.scale(1, 0.8), g.rotate((lado * Math.PI) / 2));
const chapa = (g, on) => {
  pol(g, [[-24, -22], [18, -22], [31, 0], [18, 22], [-24, 22]], c(PEDRA2), 3);
  pol(g, [[-19, -17], [15, -17], [25, 0], [15, 17], [-19, 17]], c(PEDRA), 2);
  pol(g, [[17, -8], [28, 0], [17, 8]], on ? ACESO : c(APAGADO), 2);
};
const no = (estado) => (g) => {
  const [on, queimou] = [estado === '.on', estado === '.queimado'];
  chapa(g, on);
  // dois laços virados um para cada lado
  const cor = queimou ? '#2a2430' : on ? ACESO : c(APAGADO);
  cordao(g, [[-15, -9], [-5, 9], [5, -9], [11, 5]], 6, cor, 2);
  if (on) risco(g, [[-14, -8], [-5, 8], [5, -8], [10, 4]], 1.8, BRILHO);
  if (queimou) for (const [x, y] of [[-12, 8], [2, 10], [8, -11]]) oval(g, x, y, 5, 3.4, '#1a1520');
};
const ampulheta = (on) => (g) => {
  chapa(g, on);
  pol(g, [[-15, -12], [11, 12], [11, -12], [-15, 12]], c('#dcebf2'), 2.6);
  pol(g, [[-13, -8], [-3, 0], [-13, 8]], on ? '#ffcf5a' : c('#b08a4a'), 0);
  if (on) pol(g, [[10, -6], [2, 0], [10, 6]], '#ffcf5a', 0);
};
for (let g4 = 0; g4 < 4; g4++) {
  const vira = (fn) => (g) => (deitado(g, g4), fn(g));
  for (const e of ['', '.on', '.queimado']) desenho(`c_noAvesso.${g4}${e}`, vira(no(e)), { contorno: 0 });
  for (const e of ['', '.on']) desenho(`c_ampulheta.${g4}${e}`, vira(ampulheta(!!e)), { contorno: 0 });
}
desenho('c_noAvesso', no('.on'), { contorno: 3 });
desenho('c_ampulheta', ampulheta(true), { contorno: 3 });

// ---- o olho de botão: branco para gente, roxo e rasgado para monstro
const olho = (monstro, on) => (g) => {
  bl(g, [[-22, 2, 1], [-17, -14], [17, -14], [22, 2, 1]], c(PEDRA), 3.4);
  cordao(g, [[0, -12], [0, -24]], 8, c(PEDRA2), 2.6);
  ov(g, 0, -44, 22, 20, monstro ? c('#7a4aa0') : c('#f2e6cc'), 3.4);
  ov(g, 0, -44, monstro ? 6 : 11, monstro ? 14 : 11, on ? ACESO : c('#2a2333'), 2);
  // os quatro furos do botão
  if (!monstro) for (const [x, y] of [[-3.4, -47], [3.4, -47], [-3.4, -41], [3.4, -41]]) oval(g, x, y, 1.8, 1.8, on ? '#fff1d8' : '#8d8398');
  oval(g, -9, -54, 4, 3, '#ffffffaa');
};
for (const [k, monstro] of [['', false], ['.k1', true]]) for (const e of ['', '.on']) desenho(`c_olhoBotao${k}${e}`, olho(monstro, !!e), { contorno: 4.5 });

// ---- o sensor virado para a noite: a lua no lugar do sol
const lua = (on) => (g) => {
  bl(g, [[-24, 2, 1], [-22, -20], [22, -20], [24, 2, 1]], c(PEDRA), 3.4);
  pol(g, [[-24, -20], [24, -20], [20, -34], [-20, -34]], c(PEDRA2), 3);
  bl(g, [[6, -64, 1], [-12, -58], [-17, -44], [-10, -30], [6, -25, 1], [-1, -36], [-1, -52]], on ? '#cfe0ff' : c('#6b6480'), 3);
  ov(g, 0, -9, 5, 4, on ? ACESO : c(APAGADO), 2);
};
for (const e of ['', '.on']) desenho(`c_sensorSol.k1${e}`, lua(!!e), { contorno: 4.5 });

// ---- o sino, pendurado num cavalete
const sino = (on) => (g) => {
  for (const x of [-27, 27]) cordao(g, [[x, 2], [x * 0.86, -78]], 8, c(PAU), 3);
  cordao(g, [[-30, -78], [30, -78]], 9, c(PAU), 3);
  g.save();
  g.translate(0, -72);
  if (on) g.rotate(0.28);
  ov(g, 0, 42, 6, 6, c(PEDRA2), 2.4);
  bl(g, [[-21, 38, 1], [-15, 24], [-12, 6], [0, 0], [12, 6], [15, 24], [21, 38, 1]], on ? '#ffd766' : c('#c9973a'), 3.4);
  risco(g, [[-9, 10], [-11, 26]], 3, '#fff1c0');
  g.restore();
  ov(g, 0, -78, 5, 5, on ? ACESO : c(APAGADO), 2);
};
for (const e of ['', '.on']) desenho(`c_sino${e}`, sino(!!e), { contorno: 4.5 });

// ---- o veio das salas da caverna
for (let v = 0; v < 3; v++)
  desenho(`veioRedstone${v}`, (g) => {
    g.scale(v % 2 ? -1.1 : 1.1, 1.1);
    P.rocha(g, v % 2);
    for (const [x, y, r] of [[-22, -26, 8], [4, -44, 9], [24, -22, 7]]) {
      pol(g, [[x - r, y], [x - 1, y - r], [x + r, y - 2], [x + 2, y + r]], ACESO, 2.6);
      risco(g, [[x - r * 0.4, y - 1], [x, y - r * 0.55]], 2.2, BRILHO);
    }
  }, { contorno: 5.5 });
