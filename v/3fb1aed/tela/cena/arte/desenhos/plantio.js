// A muda de árvore: o montinho de terra em que ela se planta, o item com a raiz no paninho e o desenho da obra.
import { bl, cordao, ov, pesponto } from '../traco.js';
import { C, c } from '../cores.js';
import { desenho } from '../registro.js';
import { folhinha } from './plantas.js';

export const ALTO_DA_COVA = 9; // de onde o broto sai do montinho, no desenho

const LINHA = '#d23a42';
function cova(g) {
  ov(g, 0, 0, 25, 11, c('#7a4c44'), 3);
  ov(g, 1, -5, 15, 6.5, c('#95604e'), 2.2);
  for (const [x, y] of [[-19, 3], [18, 4], [-6, 8]]) ov(g, x, y, 3.4, 2.6, c('#95604e'), 1.6);
}
// a mudinha: uma haste e folhas aos pares, com a da ponta em pé
function haste(g, y0, alto) {
  const f = C().folha[0];
  cordao(g, [[0, y0], [2, y0 - alto * 0.5], [0, y0 - alto]], 5, c('#956048'), 2.4);
  for (const [k, l] of [[0.42, 24], [0.72, 21]])
    for (const s of [-1, 1]) folhinha(g, s, y0 - alto * k, l, -Math.PI / 2 + s * 1.05, 9, f[s < 0 ? 1 : 2], f[3]);
  folhinha(g, 0, y0 - alto + 4, 24, -Math.PI / 2, 9, f[2], f[3]);
}
desenho('cova0', cova, { contorno: 4 });
desenho('c_mudaPlantada', (g) => {
  cova(g);
  haste(g, -6, 40);
}, { contorno: 4.5 });
desenho('i_muda', (g) => {
  haste(g, -20, 42);
  // a raiz embrulhada num retalho, amarrada com a linha vermelha
  bl(g, [[-9, -24], [9, -24], [20, -12], [15, 4], [-15, 4], [-20, -12]], c('#c99a62'), 3);
  pesponto(g, [[-13, -3], [13, -3]], c('#f7e7c4'), 8, 3.4);
  cordao(g, [[-10, -22], [0, -19], [10, -22]], 4.4, c(LINHA), 1.6);
}, {});
