// As máquinas da oficina (Costuradeira e Torre de agulhas), o viveiro, o diamante e a rocha em que ele aparece.
import { R, K, forma, oval, risco } from '../traco.js';
import { bl, botao, cordao, dentroDe, ov, pesponto, pol } from '../traco.js';
import { C, c } from '../cores.js';
import { desenho } from '../registro.js';
import * as P from './plantas.js';
import * as O from './cenario.js';

const LINHA = '#d23a42';
const PAU = '#956048';

// ---- a Costuradeira: a máquina de costura de pedal, de frente, com o carretel em cima
desenho('c_costuradeira', (g) => {
  for (const x of [-46, 46]) cordao(g, [[x, 3], [x * 0.86, -34]], 8, c('#4f5668'), 3);
  ov(g, 0, -12, 15, 13, c('#5d6274'), 3);
  ov(g, 0, -12, 6, 5.4, c('#2a2233'), 0);
  cordao(g, [[-30, 0], [30, 0]], 6, c('#4f5668'), 2.4);
  pol(g, [[-60, -44], [60, -44], [60, -31], [-60, -31]], c('#a8714a'), 3.6);
  bl(g, [[-34, -44, 1], [-33, -80], [-20, -92], [30, -90], [38, -78], [36, -44, 1], [16, -44, 1], [15, -68], [-14, -70], [-16, -44, 1]], c('#3f7a76'), 4);
  pesponto(g, [[-22, -82], [28, -80]], c('#f7e7c4'), 9, 3.4);
  ov(g, 42, -68, 9, 12, c('#c9ced8'), 3);
  cordao(g, [[-25, -46], [-25, -56]], 3.4, c('#dfe8f5'), 1.6);
  pol(g, [[-12, -90], [6, -90], [6, -106], [-12, -106]], c(LINHA), 3);
  for (const y of [-90, -107]) cordao(g, [[-14, y], [8, y]], 5, c('#f0dcae'), 2);
  risco(g, [[-10, -98], [-24, -88], [-25, -56]], 2.4, c(LINHA));
}, { contorno: 5 });

// ---- a Torre: um carretel em pé cravejado de agulhas; `.cheia` mostra as pontas prontas
const torre = (cheia) => (g) => {
  ov(g, 0, -2, 28, 10, c('#6d687c'), 3.4);
  pol(g, [[-22, -4], [-16, -74], [16, -74], [22, -4]], c('#8d899a'), 4);
  for (const y of [-20, -38, -56]) risco(g, [[-19 - y * 0.06, y], [19 + y * 0.06, y - 3]], 2.6, c('#6d687c'));
  cordao(g, [[-20, -28], [0, -24], [20, -29]], 4.6, c(LINHA), 1.8);
  ov(g, 0, -76, 25, 9, c(PAU), 3.4);
  bl(g, [[-19, -78, 1], [-16, -102], [0, -110], [16, -102], [19, -78, 1]], c('#b5453e'), 3.6);
  if (cheia) for (const [x, y] of [[-22, -100], [-10, -120], [10, -120], [22, -100]]) {
    cordao(g, [[x * 0.5, -92], [x * 1.25, y - 12]], 3.6, c('#dfe8f5'), 1.8);
    oval(g, x * 0.62, -96, 1.6, 2.4, K);
  }
  botao(g, 0, -92, 8, cheia ? '#ff3b46' : c('#7a2a34'), '#f6d78a');
};
desenho('c_torreAgulhas', torre(true), { contorno: 4.5 });
desenho('c_torreAgulhas.cheia', torre(true), { contorno: 4.5 });
desenho('c_torreAgulhas.base', torre(false), { contorno: 4.5 });

// ---- o viveiro: canteiro de tábua com nove mudas. `fase`: 0 broto, 1 meia altura, 2 pronto
const viveiro = (fase) => (g) => {
  O.tab(g, -88, 88, -70, 8, 5, [C().tr[0], C().tr[1]]);
  for (const y of [-56, -30, -4]) oval(g, 0, y, 76, 8, c('#7a4c44'));
  for (const [k, y] of [-52, -26, 0].entries())
    for (const x of [-52, 0, 52]) {
      const alto = [10, 30, 52][fase] + R(-3, 3);
      if (!fase) {
        for (const a of [-2.2, -0.9]) P.folhinha(g, x, y, 13, a, 4.6, C().folha[0][2], C().folha[0][3]);
        continue;
      }
      cordao(g, [[x, y], [x + R(-2, 2), y - alto]], fase === 2 ? 8 : 5, c(PAU), 2.4);
      const r = fase === 2 ? 17 : 10;
      ov(g, x, y - alto - r * 0.5, r, r * 1.05, c(k % 2 ? '#5f9a4a' : '#6fae52'), 3);
      oval(g, x - r * 0.3, y - alto - r * 0.8, r * 0.4, r * 0.34, c('#a5d27a'));
    }
  for (const x of [-90, -45, 0, 45, 90]) cordao(g, [[x, 14], [x, -5]], 6, c('#b08250'), 2.4);
  cordao(g, [[-92, 2], [92, 2]], 3.4, c(LINHA), 1.4);
};
desenho('c_viveiro', viveiro(2), { contorno: 4.5 });
desenho('c_viveiro.meio', viveiro(1), { contorno: 4.5 });
desenho('c_viveiro.broto', viveiro(0), { contorno: 4.5 });

// ---- o diamante, lapidado como um botão de festa
const gema = (g, x, y, r) => {
  pol(g, [[x - r, y - r * 0.3], [x - r * 0.55, y - r * 0.85], [x + r * 0.55, y - r * 0.85], [x + r, y - r * 0.3], [x, y + r]], '#bdf3fb', 2.8);
  forma(g, [[x - r * 0.4, y - r * 0.26, 1], [x + r * 0.4, y - r * 0.26, 1], [x, y + r * 0.8, 1]], '#eaffff');
  risco(g, [[x - r * 0.9, y - r * 0.28], [x + r * 0.9, y - r * 0.28]], 2, '#5fb8d8');
  risco(g, [[x - r * 0.45, y - r * 0.62], [x - r * 0.1, y - r * 0.62]], 2.4, '#ffffff');
};
desenho('i_diamante', (g) => gema(g, 0, -27, 27), {});
for (let v = 0; v < 3; v++) {
  const h = 78 + v * 13;
  desenho(`rochaDiamante${v}`, (g) => {
    dentroDe(g, [[-46, 8, 1], [-44, -h * 0.6], [-26, -h, 1], [4, -h - 6], [30, -h + 5, 1], [45, -h * 0.5], [47, 8, 1]], c('#46405a'), () => {
      forma(g, [[-60, -h - 30], [60, -h - 30], [40, -h + 14], [4, -h + 18], [-36, -h + 12]], c('#5f5876'));
      forma(g, [[8, -h + 10], [60, -h], [60, 20], [20, 20]], c('#332e45'));
    }, 4);
    for (const [x, y, r] of [[-19, -h * 0.6, 11], [10, -h * 0.36, 14], [23, -h * 0.72, 8]]) gema(g, x, y, r);
  }, { contorno: 5 });
}
