// A redstone simples: o fio, em pedaços que se emendam (../../fios.js), e o que se põe em cima dele. `.on` é ligado.
import { bl, cordao, ov, oval, pol, risco } from '../traco.js';
import { c } from '../cores.js';
import { desenho } from '../registro.js';

const APAGADO = ['#7a2a34', '#a8434c'];
const ACESO = ['#ff3b46', '#ffc0b0'];
const PEDRA = '#8d899a';
const PEDRA2 = '#6d687c';
// deitado no chão, o que corre em z sai mais curto
const PONTAS = { leste: [33, 0], sul: [0, 26], oeste: [-33, 0], norte: [0, -26] };
const reto = (g, [x, y], w, cor) => {
  g.strokeStyle = cor;
  g.lineWidth = w;
  g.beginPath();
  g.moveTo(0, 0);
  g.lineTo(x, y);
  g.stroke();
};
for (const [estado, [cor, luz]] of [['', APAGADO], ['.on', ACESO]]) {
  desenho(`c_fio.no${estado}`, (g) => (ov(g, 0, 0, 7.5, 6, cor, 2), oval(g, -2, -2, 3, 2.2, luz)), { contorno: 0 });
  for (const [nome, fim] of Object.entries(PONTAS))
    desenho(`c_fio.${nome}${estado}`, (g) => (reto(g, fim, 9, '#150f1d'), reto(g, fim, 5.5, cor), reto(g, fim, 1.6, luz)), { contorno: 0 });
}
// o do livro, e o que se leva na mão ao construir
desenho('c_fio', (g) => {
  cordao(g, [[-30, 12], [-10, 12], [4, -4], [8, -16], [30, -16]], 8, ACESO[0], 3);
  risco(g, [[-28, 11], [-10, 11], [4, -5], [8, -17], [28, -17]], 2, ACESO[1]);
  for (const [x, y] of [[-30, 12], [2, -2], [30, -16]]) (ov(g, x, y, 7, 6, ACESO[0], 2.4), oval(g, x - 2, y - 2, 2.6, 2, ACESO[1]));
}, { contorno: 3 });

const alavanca = (on) => (g) => {
  const lado = on ? 1 : -1;
  cordao(g, [[0, -10], [lado * 20, -46]], 7, c('#a8714a'), 3);
  ov(g, lado * 20, -48, 8, 8, on ? ACESO[0] : c(APAGADO[0]), 2.6);
  bl(g, [[-24, 2, 1], [-20, -14], [0, -18], [20, -14], [24, 2, 1]], c(PEDRA), 3.4);
};
const placa = (on) => (g) => {
  pol(g, [[-27, -21], [27, -21], [27, 21], [-27, 21]], c(PEDRA2), 3);
  const s = on ? 18 : 22;
  pol(g, [[-s, -s * 0.76], [s, -s * 0.76], [s, s * 0.76], [-s, s * 0.76]], c(on ? '#7a7586' : '#a7a2b2'), 2.6);
  ov(g, 0, 0, 8, 6.4, on ? ACESO[0] : c(APAGADO[0]), 2.4);
  if (on) oval(g, -2, -2, 3, 2.2, ACESO[1]);
};
const sensor = (on) => (g) => {
  bl(g, [[-24, 2, 1], [-22, -20], [22, -20], [24, 2, 1]], c(PEDRA), 3.4);
  pol(g, [[-24, -20], [24, -20], [20, -34], [-20, -34]], c(PEDRA2), 3);
  const cor = on ? '#ffcf5a' : c('#6b6480');
  for (let k = 0; k < 8; k++) {
    const a = (k * Math.PI) / 4;
    cordao(g, [[Math.cos(a) * 12, -44 + Math.sin(a) * 12], [Math.cos(a) * 21, -44 + Math.sin(a) * 21]], 3.4, cor, 2);
  }
  ov(g, 0, -44, 12, 12, cor, 3);
  ov(g, 0, -9, 5, 4, on ? ACESO[0] : c(APAGADO[0]), 2);
};
const luz = (on) => (g) => {
  bl(g, [[-20, 2, 1], [-16, -12], [16, -12], [20, 2, 1]], c(PEDRA), 3.4);
  cordao(g, [[0, -10], [0, -50]], 9, c('#956048'), 3);
  pol(g, [[-17, -48], [17, -48], [22, -88], [-22, -88]], on ? '#ff8a5a' : c('#5d4a5c'), 3.4);
  pol(g, [[0, -80], [9, -68], [0, -54], [-9, -68]], on ? '#ffe9b0' : c(APAGADO[0]), 2.4);
  pol(g, [[-27, -86], [27, -86], [0, -106]], c('#8a2f38'), 3.4);
};
for (const [nome, fn, contorno] of [['alavanca', alavanca, 4.5], ['placaPisar', placa, 0], ['sensorSol', sensor, 4.5], ['luzRedstone', luz, 4.5]]) {
  desenho(`c_${nome}`, fn(false), { contorno });
  desenho(`c_${nome}.on`, fn(true), { contorno });
}
