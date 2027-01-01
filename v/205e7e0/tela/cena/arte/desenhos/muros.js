// O pano das paredes de casa: uma folha por cor, sem contorno, da qual cada parede recorta o seu pedaço (veja cena/muros.js).
import { desenho } from '../registro.js';
import { K, R, pesponto, pol } from '../traco.js';
import { c } from '../cores.js';

const PX = 64;
// Em blocos. `largo`: depois disso o pano se repete; `folga`: sobra em volta, porque a luz de borda olha ao lado do recorte;
// `tampo`: onde começa a faixa lisa do alto da parede
export const FOLHA = { largo: 4, alto: 2, folga: 0.7, tampo: 3.1 };
const TOTAL = { w: FOLHA.largo + FOLHA.folga * 2 + 0.6, h: 4.3 };
// [parede, remendo, outro remendo]
export const PANOS = [
  ['#c9a97c', '#a8714a', '#7d9a8a'],
  ['#a8714a', '#c9a97c', '#8a7a70'],
  ['#8a7a70', '#b5604e', '#c9a97c'],
  ['#b5604e', '#c9a97c', '#8a7a70'],
  ['#7d9a8a', '#c9a97c', '#b5604e'],
];

PANOS.forEach(([base, r1, r2], i) => desenho(
  `muro.pano${i}`,
  (g) => {
    const y = (b) => -b * PX;
    g.fillStyle = c(base);
    g.fillRect(0, y(TOTAL.h), TOTAL.w * PX, TOTAL.h * PX);
    // barra mais escura no pé, em degrau
    g.fillStyle = 'rgba(40,20,45,.2)';
    g.fillRect(0, y(FOLHA.folga + 0.3), TOTAL.w * PX, (FOLHA.folga + 0.3) * PX);
    // remendos longe da emenda, para o pano se repetir sem corte
    const remendos = [[0.35, 1.05, r1], [1.55, 0.45, r2], [2.5, 1.2, r1], [3.2, 0.5, r2]];
    const F = FOLHA.folga;
    for (const [bx, by, cor] of remendos) {
      const x = (F + bx + R(-0.08, 0.08)) * PX;
      const t = y(F + by + R(-0.08, 0.08));
      const w = R(26, 34);
      const h = R(24, 32);
      const l = [[x, t - h], [x + w, t - h - 3], [x + w - 2, t], [x - 3, t + 2]];
      pol(g, l, c(cor), 2.6);
      pesponto(g, [l[0], l[1]], c('#f7e7c4'), 9, 3.4);
      pesponto(g, [l[3], l[2]], c('#f7e7c4'), 9, 3.4);
    }
  },
  { contorno: 0 }
));
// o muro de pedra: três fiadas de pedra costuradas e, no alto, a laje clara. As juntas se repetem a cada FOLHA.largo
const PEDRAS = ['#989cb0', '#7f8399', '#adb2c4'];
export const PEDRA_ALTO = 1.4;
const pedras = (fiadas) => (g) => {
    const L = FOLHA.largo * PX;
    const F = FOLHA.folga * PX;
    g.fillStyle = K;
    g.fillRect(0, -TOTAL.h * PX, TOTAL.w * PX, TOTAL.h * PX);
    const fiada = 24.5;
    for (let j = -2; j < fiadas; j++) {
      const n = 5; // pedras por volta: ímpar, para as juntas nunca ficarem uma em cima da outra
      const juntas = Array.from({ length: n }, (_, i) => (i + (j & 1) * 0.5) * (L / n) + R(-4, 4));
      for (let volta = -1; volta < 2; volta++) juntas.forEach((a, i) => {
        const b = i + 1 < n ? juntas[i + 1] : juntas[0] + L;
        const x0 = F + volta * L + a + 1.6;
        const x1 = F + volta * L + b - 1.6;
        const y = -F - j * fiada;
        g.fillStyle = c(PEDRAS[(i * 2 + j + 3) % 3]);
        g.beginPath();
        for (const [x, q] of [[x0, y - 1.6], [x0 + 1.4, y - fiada + 1.6], [x1 - 1.4, y - fiada + 1.6], [x1, y - 1.6]]) g.lineTo(x, q);
        g.fill();
      });
    }
    // a laje do alto e, daí para cima, o tampo liso
    g.fillStyle = c('#b3b8c8');
    g.fillRect(0, -TOTAL.h * PX, TOTAL.w * PX, TOTAL.h * PX - F - fiadas * fiada - 1.6);
    for (let j = 1; j < fiadas; j++) pesponto(g, [[F - L / 16 * 4, -F - j * fiada], [TOTAL.w * PX, -F - j * fiada]], c('#f7e7c4'), L / 20, 4.6);
};
desenho('muro.pedra', pedras(3), { contorno: 0 });
// o da cidade: a mesma pedra, mais alta. A torre é a mais alta que a folha aguenta antes do tampo (FOLHA.tampo - folga)
export const CIDADE_ALTO = 1.8;
export const TORRE_ALTO = 2.4;
desenho('muro.cidade', pedras(7), { contorno: 0 });
desenho('muro.tinta', (g) => { g.fillStyle = '#150f1d'; g.fillRect(0, -PX, PX, PX); }, { contorno: 0 });
