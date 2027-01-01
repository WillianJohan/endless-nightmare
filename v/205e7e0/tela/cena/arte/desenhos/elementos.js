// O que o fogo, o gelo e o raio põem em cima de quem foi atingido: o ícone de cada estado, que fica acima da cabeça, e o gelo que prende.
import { bl, forma, ov, pol, risco } from '../traco.js';
import { desenho } from '../registro.js';

const icone = (nome, fn) => desenho(`estado.${nome}`, fn, { contorno: 4 });
icone('queimando', (g) => {
  bl(g, [[-9, 0], [-13, -11], [-7, -20], [-3, -30, 1], [4, -21], [9, -25, 1], [13, -11], [8, 0]], '#e5432d', 0);
  bl(g, [[-5, -1], [-6, -9], [0, -19, 1], [6, -9], [5, -1]], '#ffc23a', 0);
});
icone('gelado', (g) => {
  for (let i = 0; i < 3; i++) {
    const a = (i * Math.PI) / 3 + Math.PI / 2;
    const [x, y] = [Math.cos(a) * 14, Math.sin(a) * 14];
    risco(g, [[-x, -14 - y], [x, -14 + y]], 5, '#9fdcff');
  }
  ov(g, 0, -14, 4, 4, '#ffffff', 0);
});
icone('congelado', (g) => {
  pol(g, [[-13, -2], [-14, -22], [-4, -29], [12, -25], [14, -5], [3, 1]], '#8fd6ff', 0);
  pol(g, [[-9, -19], [-3, -24], [2, -22], [-5, -12]], '#f2fcff', 0);
  risco(g, [[3, -5], [9, -11]], 3, '#e0f6ff');
});
icone('eletrizado', (g) => forma(g, [[4, -31, 1], [-11, -12, 1], [-2, -12, 1], [-6, 2, 1], [11, -18, 1], [2, -18, 1], [9, -31, 1]], '#ffd93b'));

// os cristais que sobem do chão e prendem; o meio fica aberto para se ver quem está dentro
desenho('gelo_preso', (g) => {
  const ponta = (x, alto, larga, cai, cor, luz) => {
    pol(g, [[x - larga, 2], [x + cai - larga * 0.35, -alto * 0.8], [x + cai, -alto], [x + cai + larga * 0.45, -alto * 0.72], [x + larga, 2]], cor, 2);
    pol(g, [[x - larga * 0.5, 0], [x + cai - larga * 0.1, -alto * 0.78], [x + cai, -alto * 0.9], [x, 0]], luz, 0);
  };
  ponta(-30, 54, 10, -7, '#6fbdec', '#d9f4ff');
  ponta(30, 60, 10, 8, '#6fbdec', '#d9f4ff');
  ponta(-17, 30, 9, -3, '#9adcff', '#ffffff');
  ponta(17, 26, 9, 4, '#9adcff', '#ffffff');
  ponta(0, 18, 9, 0, '#8fd0f5', '#ffffff');
}, { contorno: 4 });
