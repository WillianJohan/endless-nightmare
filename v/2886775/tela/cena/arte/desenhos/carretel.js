// O Carretel-mestre: um carretel de linha da altura de uma pessoa, fincado num pé de pedra, com a agulha atravessada e a ponta solta.
import { bl, cordao, ov, oval, pol, risco } from '../traco.js';
import { c } from '../cores.js';
import { desenho } from '../registro.js';

const PAU = '#a8714a';
const PAU2 = '#8a5a3c';
const LINHA = '#d23a42';
const LINHA2 = '#a82a38';
const PEDRA = '#9a959c';
const ACO = '#c9d3d8';

desenho(
  'c_carretelMestre',
  (g) => {
    // o pé
    pol(g, [[-34, 4], [-30, -12], [30, -13], [35, 4]], c(PEDRA), 3.4);
    risco(g, [[-12, -11], [-15, 2]], 2.2);
    risco(g, [[13, -12], [17, 2]], 2.2);
    // a roda de baixo
    ov(g, 0, -18, 34, 11, c(PAU2), 3.4);
    ov(g, 0, -23, 34, 11, c(PAU), 3);
    // a linha enrolada
    bl(g, [[-24, -26], [-28, -52], [-23, -78], [23, -79], [28, -52], [24, -26], [0, -19]], c(LINHA), 3.4);
    for (let y = -34; y > -76; y -= 9) risco(g, [[-25, y], [0, y + 6], [25, y - 1]], 2.4, c(LINHA2));
    risco(g, [[-17, -38], [-19, -56], [-16, -70]], 3, '#f08a80');
    // a agulha atravessada, e a ponta da linha que sai dela
    cordao(g, [[-40, -36], [40, -72]], 5, c(ACO), 2.2);
    oval(g, 36, -70, 4.5, 2.4, '#2a2430');
    cordao(g, [[36, -70], [50, -58], [44, -40], [52, -22]], 3.4, c(LINHA), 1.6);
    // a roda de cima
    ov(g, 0, -80, 34, 11, c(PAU2), 3.4);
    ov(g, 0, -85, 34, 11, c(PAU), 3);
    ov(g, 0, -86, 9, 3.6, '#3a2630', 2.2);
    risco(g, [[-25, -86], [-16, -91]], 2.2, '#d9a878');
  },
  { contorno: 5 },
);
