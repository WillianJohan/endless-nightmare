// A casa que se monta: as folhas de onde saem paredes, portas, janelas e telhado (veja cena/paredes.js), a colcha e os ícones.
import { desenho } from '../registro.js';
import { K, bl, botao, cordao, ov, pesponto, pol, risco } from '../traco.js';
import { c } from '../cores.js';
import { FOLHA } from './muros.js';

const PX = 64;
const F = FOLHA.folga * PX;
const TOTAL = { w: (FOLHA.largo + FOLHA.folga * 2 + 0.6) * PX, h: 4.3 * PX };
const TABUAS = ['#b08250', '#a0714a', '#b98c5a', '#956a46'];
const PEDRAS = ['#a7a2b2', '#928d9f', '#b5aeb8'];
const chapa = (g, x, y, w, h, cor) => {
  g.fillStyle = cor;
  g.fillRect(x, y, w, h);
};

// o desenho se repete a cada bloco, para a janela e a porta caírem sempre no lugar
const FUNDO = {
  madeira(g) {
    chapa(g, 0, -TOTAL.h, TOTAL.w, TOTAL.h, c('#4f3329'));
    for (let b = -1; b < 6; b++)
      for (let k = 0; k < 4; k++) {
        const x = F + b * PX + k * 16;
        chapa(g, x + 0.9, -F - 128, 14.4, 128 + F, c(TABUAS[(k + b + 4) % 4]));
        chapa(g, x + 5, -F - 100 + ((k * 37) % 60), 1.4, 26, c('#7a4f38'));
      }
    for (const y of [16, 108]) {
      chapa(g, 0, -F - y - 8, TOTAL.w, 8, c('#7b4b34'));
      chapa(g, 0, -F - y - 8, TOTAL.w, 1.8, K);
      chapa(g, 0, -F - y, TOTAL.w, 1.8, K);
    }
    chapa(g, 0, -TOTAL.h, TOTAL.w, TOTAL.h - F - 126, c('#c49a68'));
  },
  pedra(g) {
    chapa(g, 0, -TOTAL.h, TOTAL.w, TOTAL.h, c('#4a4558'));
    for (let j = -2; j < 6; j++)
      for (let b = -1; b < 6; b++)
        for (let k = 0; k < 2; k++) {
          const x = F + b * PX + k * 32 + (j & 1) * 16;
          const y = -F - j * 21.3;
          pol(g, [[x + 1.4, y - 1.4], [x + 2.6, y - 20], [x + 29.6, y - 20], [x + 30.8, y - 1.4]], c(PEDRAS[(k + j + b + 9) % 3]), 0);
        }
    chapa(g, 0, -TOTAL.h, TOTAL.w, TOTAL.h - F - 126, c('#c3bdcb'));
  },
  // pano caiado entre vigas de linha grossa, com o pé de pedra: a casa da cidade
  reboco(g) {
    chapa(g, 0, -TOTAL.h, TOTAL.w, TOTAL.h, c('#e6d3ac'));
    for (let b = -1; b < 6; b++) {
      const x = F + b * PX;
      chapa(g, x, -F - 126, 7, 126 + F, c('#6f4a38'));
      pesponto(g, [[x + 36, -F - 100], [x + 36, -F - 68]], c('#b8956a'), 9, 6);
    }
    for (const y of [70, 118]) chapa(g, 0, -F - y - 8, TOTAL.w, 8, c('#6f4a38'));
    for (let k = -1; k < 24; k++) chapa(g, F + k * 16 + 1, -F - 18, 14.4, 18 + F, c(PEDRAS[(k + 3) % 3]));
    chapa(g, 0, -F - 20, TOTAL.w, 2.4, K);
    chapa(g, 0, -TOTAL.h, TOTAL.w, TOTAL.h - F - 126, c('#f0e2c2'));
  },
};
const MOLDURA = { madeira: '#7b4b34', pedra: '#6d687c', reboco: '#6f4a38' };
const porBloco = (fn) => {
  for (let b = -1; b < 6; b++) fn(F + b * PX);
};
function janela(g, m) {
  FUNDO[m](g);
  porBloco((x) => {
    const y = -F - 44;
    pol(g, [[x + 10, y], [x + 54, y], [x + 54, y - 50], [x + 10, y - 50]], c(MOLDURA[m]), 2.6);
    chapa(g, x + 15, y - 45, 34, 40, '#ffd873');
    chapa(g, x + 15, y - 45, 34, 12, '#ffe9a8');
    chapa(g, x + 30, y - 45, 4, 40, c(MOLDURA[m]));
    chapa(g, x + 15, y - 27, 34, 4, c(MOLDURA[m]));
    pol(g, [[x + 7, y + 6], [x + 57, y + 6], [x + 57, y - 1], [x + 7, y - 1]], c('#c49a68'), 2);
  });
}
function porta(g, m) {
  FUNDO[m](g);
  porBloco((x) => {
    const y = -F;
    pol(g, [[x + 5, y + F], [x + 5, y - 104], [x + 59, y - 104], [x + 59, y + F]], c(MOLDURA[m]), 2.4);
    for (let k = 0; k < 3; k++) chapa(g, x + 10 + k * 15, y - 98, 13.6, 98 + F, c(['#b5453e', '#a53c38', '#bf5046'][k]));
    for (const q of [22, 76]) {
      chapa(g, x + 10, y - q - 8, 44, 8, c(m === 'pedra' ? '#5d6274' : '#7b4b34'));
      for (const p of [15, 32, 49]) ov(g, x + p, y - q - 4, 1.8, 1.8, K, 0);
    }
    botao(g, x + 47, y - 52, 4.2, '#e8b64c', '#f6d78a');
  });
}
// uma folha da porta dupla: a moldura só na ponta de fora, a maçaneta na do meio. A `segunda` é a espelhada
function portaDupla(g, m, segunda) {
  FUNDO[m](g);
  porBloco((x) => {
    const y = -F;
    const e = (a, w = 0) => x + (segunda ? 64 - a - w : a);
    chapa(g, e(5, 59), y - 104, 59, 104 + F, K);
    chapa(g, e(7, 57), y - 102, 57, 102 + F, c(MOLDURA[m]));
    for (let k = 0; k < 3; k++) chapa(g, e(11 + k * 17.3, 15.8), y - 98, 15.8, 98 + F, c(['#b5453e', '#a53c38', '#bf5046'][k]));
    for (const q of [22, 76]) {
      chapa(g, e(11, 50.4), y - q - 8, 50.4, 8, c(m === 'pedra' ? '#5d6274' : '#7b4b34'));
      for (const p of [16, 34, 52]) ov(g, e(p), y - q - 4, 1.8, 1.8, K, 0);
    }
    chapa(g, e(62.4, 1.6), y - 102, 1.6, 102 + F, K); // onde as duas se encostam
    botao(g, e(54), y - 52, 4.2, '#e8b64c', '#f6d78a');
  });
}
for (const m of ['madeira', 'pedra', 'reboco']) {
  desenho(`casa.portaDupla1.${m}`, (g) => portaDupla(g, m, false), { contorno: 0 });
  desenho(`casa.portaDupla2.${m}`, (g) => portaDupla(g, m, true), { contorno: 0 });
  desenho(`casa.parede.${m}`, (g) => FUNDO[m](g), { contorno: 0 });
  desenho(`casa.janela.${m}`, (g) => janela(g, m), { contorno: 0 });
  desenho(`casa.porta.${m}`, (g) => porta(g, m), { contorno: 0 });
}
// fiadas de um quarto de bloco, iguais a cada bloco para os dois lados
// [três tons, a sombra de cada fiada]; `escama`: telha em vez de palha
const TELHADOS = {
  madeira: { cores: ['#d2a24c', '#c4923f', '#dcb260'], fio: '#8a5f2a' },
  pedra: { cores: ['#6f7a92', '#626c84', '#7b869e'], fio: '#3d4458', escama: '#474f64' },
  telha: { cores: ['#c25a45', '#ad4a3c', '#d06d4e'], fio: '#6d2b30', escama: '#8a3732' },
  ardosia: { cores: ['#5a6fa0', '#4d5f8c', '#6a81b2'], fio: '#2c3556', escama: '#3a4770' },
  musgo: { cores: ['#5d8a5a', '#4f7a50', '#6f9c66'], fio: '#2b4a34', escama: '#3a6042' },
};
function telhado(g, m) {
  const { cores, fio, escama } = TELHADOS[m];
  chapa(g, 0, -TOTAL.h, TOTAL.w, TOTAL.h, c(cores[0]));
  for (let j = -4; j < 15; j++) {
    const y = -F - j * 16;
    for (let b = -1; b < 6; b++)
      for (let k = 0; k < 4; k++) {
        const x = F + b * PX + k * 16 + (j & 1) * 8;
        chapa(g, x, y - 16, 16, 16, c(cores[(k * 2 + (((j % 4) + 4) % 4)) % 3]));
        if (escama) chapa(g, x, y - 15, 1.6, 15, c(escama));
        else for (const q of [4, 11]) chapa(g, x + q, y - 13, 1.3, 9, c('#9c6f30'));
      }
    chapa(g, 0, y - 2.6, TOTAL.w, 2.6, c(fio));
  }
}
for (const m of Object.keys(TELHADOS)) desenho(`casa.telhado.${m}`, (g) => telhado(g, m), { contorno: 0 });

// vista de cima, com o travesseiro no alto
desenho('casa.colcha', (g) => {
  chapa(g, -26, -116, 52, 116, c('#e3cda0'));
  bl(g, [[-20, -110], [20, -110], [21, -90], [-21, -90]], c('#f4ead0'), 2.4);
  chapa(g, -26, -82, 52, 82, c('#3f7a76'));
  chapa(g, -26, -82, 52, 9, c('#f4ead0'));
  for (const [x, y, cor] of [[-26, -70, '#b5453e'], [0, -44, '#d9a441'], [-26, -18, '#8a5aa3']]) chapa(g, x, y, 26, 18, c(cor));
  pesponto(g, [[-22, -46], [22, -46]], c('#f7e7c4'), 9, 3);
  pesponto(g, [[0, -72], [0, -4]], c('#f7e7c4'), 9, 3);
  g.strokeStyle = K;
  g.lineWidth = 3;
  g.strokeRect(-25, -115, 50, 114);
}, { contorno: 0 });

// ---- ícones
const d = (nome, fn) => desenho(`c_${nome}`, fn, { contorno: 5 });
for (const [m, M] of [['madeira', 'Madeira'], ['pedra', 'Pedra']]) {
  const corpo = (g) => {
    pol(g, [[-34, 0], [-34, -84], [34, -84], [34, 0]], c(m === 'pedra' ? '#928d9f' : '#a0714a'), 3);
    if (m === 'pedra') for (let j = 0; j < 4; j++) {
      risco(g, [[-34, -j * 21], [34, -j * 21]], 2.4);
      for (const x of j & 1 ? [-17, 17] : [0]) risco(g, [[x, -j * 21], [x, -j * 21 - 21]], 2.4);
    }
    else for (const x of [-17, 0, 17]) risco(g, [[x, 0], [x, -84]], 2.6);
    pol(g, [[-38, -80], [-38, -92], [38, -92], [38, -80]], c(m === 'pedra' ? '#c3bdcb' : '#c49a68'), 3);
  };
  d(`parede${M}`, corpo);
  d(`janela${M}`, (g) => {
    corpo(g);
    pol(g, [[-22, -24], [-22, -68], [22, -68], [22, -24]], c(MOLDURA[m]), 3);
    pol(g, [[-16, -30], [-16, -62], [16, -62], [16, -30]], '#ffd873', 2.4);
    risco(g, [[0, -30], [0, -62]], 3.4);
    risco(g, [[-16, -46], [16, -46]], 3.4);
  });
  d(`porta${M}`, (g) => {
    pol(g, [[-32, 0], [-32, -96], [32, -96], [32, 0]], c(MOLDURA[m]), 3);
    pol(g, [[-23, 0], [-23, -88], [23, -88], [23, 0]], c('#b5453e'), 3);
    for (const y of [-20, -66]) cordao(g, [[-22, y], [22, y]], 7, c(m === 'pedra' ? '#5d6274' : '#7b4b34'), 2.4);
    botao(g, 14, -44, 5, '#e8b64c', '#f6d78a');
  });
  d(`telhado${M}`, (g) => {
    const cor = m === 'pedra' ? ['#6f7a92', '#7b869e'] : ['#d2a24c', '#dcb260'];
    pol(g, [[-52, -20], [-26, -72], [36, -72], [54, -20]], c(cor[0]), 3.4);
    pol(g, [[-52, -20], [-26, -72], [-14, -72], [-34, -20]], c(cor[1]), 2.4);
    for (const [y, a, b] of [[-37, -30, 48], [-54, -22, 42]]) risco(g, [[a, y], [b, y]], 3);
    pol(g, [[-55, -20], [57, -20], [57, -11], [-55, -11]], c('#7b4b34'), 3);
  });
}
d('cama', (g) => {
  pol(g, [[-50, 0], [-50, -58], [-40, -58], [-40, 0]], c('#7b4b34'), 3);
  pol(g, [[42, 0], [42, -36], [51, -36], [51, 0]], c('#7b4b34'), 3);
  pol(g, [[-42, -8], [-42, -28], [44, -28], [44, -8]], c('#a0714a'), 3);
  bl(g, [[-40, -26], [-38, -44], [-14, -44], [-12, -26]], c('#f4ead0'), 3);
  bl(g, [[-16, -20], [-14, -42], [44, -40], [46, -14], [-14, -14]], c('#3f7a76'), 3);
  pol(g, [[6, -38], [24, -38], [24, -22], [6, -22]], c('#b5453e'), 2.4);
  pesponto(g, [[-10, -19], [42, -19]], c('#f7e7c4'), 9, 3);
});
d('escada', (g) => {
  for (let k = 5; k >= 0; k--) pol(g, [[-44 + k * 15, 0], [-44 + k * 15, -15 - k * 14], [-28 + k * 15, -15 - k * 14], [-28 + k * 15, 0]], c(k & 1 ? '#a0714a' : '#b98c5a'), 3);
  cordao(g, [[-42, -46], [40, -122]], 6, c('#7b4b34'), 2.6);
  for (const [x, y] of [[-40, -44], [38, -118]]) cordao(g, [[x, y], [x, y + 32]], 6, c('#7b4b34'), 2.6);
});
