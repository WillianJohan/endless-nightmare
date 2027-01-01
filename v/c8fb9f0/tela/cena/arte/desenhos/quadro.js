// O quadro de avisos: dois paus fincados, a tábua com telhadinho e os papéis pregados; o de baixo está rasgado.
import { bl, oval, pol, risco } from '../traco.js';
import { c } from '../cores.js';
import { desenho } from '../registro.js';

const PAU = '#8a5a3c';
const TABUA = '#b9834f';
const TETO = '#7c4a55';
const PAPEL = '#f1e2bd';

desenho(
  'c_quadroAvisos',
  (g) => {
    for (const x of [-30, 25]) pol(g, [[x, 4], [x, -76], [x + 7, -76], [x + 7, 4]], c(PAU), 3);
    pol(g, [[-38, -22], [-37, -72], [38, -73], [39, -21]], c(TABUA), 3.4);
    risco(g, [[-36, -47], [37, -48]], 2, c('#8f6238'));
    // o telhadinho
    bl(g, [[-46, -70], [-2, -96], [46, -71], [40, -66], [0, -82], [-40, -65]], c(TETO), 3.4);
    // os papéis
    pol(g, [[-31, -67], [-10, -69], [-9, -44], [-30, -42]], c(PAPEL), 2.4);
    pol(g, [[-3, -68], [14, -66], [13, -48], [-4, -49]], c('#e3ecd8'), 2.4);
    pol(g, [[18, -69], [33, -67], [32, -42], [17, -43]], c(PAPEL), 2.4);
    for (const [x, y, l] of [[-27, -59, 13], [-27, -53, 11], [0, -59, 9], [21, -58, 8], [21, -51, 7]]) risco(g, [[x, y], [x + l, y - 1]], 1.8, '#6b5648');
    pol(g, [[-8, -42], [12, -43], [13, -31], [8, -34], [5, -28], [0, -33], [-4, -27], [-9, -31]], c('#d9b98a'), 2.4); // o rasgado
    risco(g, [[-4, -37], [8, -38]], 1.8, '#a3323c');
    for (const [x, y] of [[-20, -65], [5, -65], [25, -65], [2, -40]]) oval(g, x, y, 2.2, 2.2, '#d23a42');
  },
  { contorno: 5 },
);
