// O vampiro revelado: cabelo colado com bico na testa, gola alta de forro vermelho, capa e orelha pontuda. Disfarçado ele é um boneco de
// pano sorteado como os outros, e o que se nota nele (TONS, em ./pecas.js) é o mesmo que se nota em quem só está perdido.
import { K, forma, dentro, oval, risco, pol } from '../traco.js';
import { c } from '../cores.js';
import { boneco } from './comum.js';
import { CAB, pecas } from './humano.js';

// ---- revelado
const PELE = '#d9d6e4';
const vampiro = pecas({
  roupa: '#3a2036',
  sombra: '#241427',
  cabeca(g, costas) {
    // a gola em pé, atrás de tudo
    forma(g, [[-40, 18], [-92, -34, 1], [-66, -30], [-46, -8], [30, 14], [62, -8], [80, -36], [98, -44, 1], [58, 22]], c('#8e1f35'));
    forma(g, [[-92, -34, 1], [-74, -10], [-40, 20], [58, 24], [84, -4], [98, -44, 1], [104, 0], [66, 34], [-46, 32], [-88, 4]], c('#241427'));
    // orelha comprida
    forma(g, [[-46, -50], [-78, -72, 1], [-60, -38], [-44, -26]], c('#bdb8cf'));
    dentro(g, CAB, c(PELE), () => forma(g, [[-60, -90], [-34, -70], [-36, -20], [-10, 6], [-70, 20]], c('#a9a3c0')));
    if (costas) {
      forma(g, [[-58, -40], [-58, -78], [-30, -102], [16, -106], [54, -86], [68, -48], [56, -10], [2, 6], [-48, -8]], c('#1d1624'));
      risco(g, [[4, -96], [0, -50], [2, 0]], 3, c('#4b3d5e'));
      return;
    }
    // o cabelo faz um bico no meio da testa
    forma(g, [[-60, -34, 1], [-62, -76], [-34, -106], [16, -110], [56, -90], [70, -52, 1], [54, -74], [36, -80], [18, -58, 1], [0, -80], [-28, -74], [-46, -52]], c('#1d1624'));
    risco(g, [[-40, -84], [-6, -98], [36, -92]], 3, c('#4b3d5e'));
  },
  rosto(g, o, b) {
    for (const [i, x] of [0, 40].entries()) {
      if (o === 'piscar' || o === 'sono') risco(g, [[x - 11, -48], [x, -44], [x + 11, -48]], 3.6);
      else {
        forma(g, [[x - 15, i ? -48 : -60, 1], [x + 14, i ? -61 : -47, 1], [x + 8, -36], [x - 8, -36]], K);
        forma(g, [[x - 11, i ? -48 : -55, 1], [x + 10, i ? -56 : -47, 1], [x + 6, -39], [x - 6, -39]], '#ff4a56');
        oval(g, x + 1, -45, 2.4, 5, '#2a0610');
      }
    }
    if (b === 'grito') forma(g, [[2, -20], [40, -23], [34, 4], [10, 4]], '#4a1226');
    else risco(g, [[-2, -16], [18, -11], [42, -19]], 3.8);
    const y = b === 'grito' ? -20 : -14;
    for (const x of [8, 28]) pol(g, [[x - 3, y], [x + 4, y - 1], [x + 1, y + 13]], '#fff6e8', 1.6);
  },
});
boneco('viajante_vampiro', {
  ...vampiro,
  corpo(g) {
    vampiro.corpo(g);
    forma(g, [[-8, -70, 1], [16, -70, 1], [12, -40], [4, -24, 1], [-4, -40]], c('#d8cfd6'));
    pol(g, [[4, -62], [10, -54], [4, -46], [-2, -54]], '#d42a40', 2); // a pedra no peito
  },
  // mão de unha comprida
  mao(g) {
    for (const [x, y] of [[-6, 17], [1, 20], [8, 17]]) pol(g, [[x - 3, 5], [x + 3, 5], [x, y]], c('#efeaf4'), 1.6);
    oval(g, 0, 0, 9.5, 9.5, c(PELE));
  },
  // a capa de ponta rasgada, como asa
  rabo(g) {
    forma(g, [[-8, -68], [-46, -50], [-76, 0, 1], [-58, -10], [-50, 6, 1], [-36, -8], [-24, 8, 1], [-8, -10]], c('#241427'));
    forma(g, [[-10, -58], [-38, -40], [-54, -14], [-34, -16], [-10, -20]], c('#8e1f35'));
  },
}, { olho: [40, -46] });
