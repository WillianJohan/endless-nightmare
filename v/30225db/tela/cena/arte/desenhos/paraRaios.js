// O para-raios: uma agulha de ferro em pé numa base de pedra, com a linha descendo até o chão. `.on` é o instante em que segura um raio.
import { bl, cordao, ov, oval, pol, risco } from '../traco.js';
import { c } from '../cores.js';
import { desenho } from '../registro.js';

const paraRaios = (on) => (g) => {
  const ferro = on ? '#eaf6ff' : c('#aeb7c6');
  bl(g, [[-25, 3, 1], [-20, -15], [0, -20], [20, -15], [25, 3, 1]], c('#8d899a'), 3.6);
  risco(g, [[-16, -7], [-4, -9]], 2.4, c('#6d687c'));
  cordao(g, [[0, -16], [0, -96]], 8, ferro, 3);
  // os braços, que o deixam diferente de um poste
  cordao(g, [[-20, -98], [-15, -84], [0, -78], [15, -84], [20, -98]], 5, ferro, 2.6);
  // a agulha, com o buraco onde passa a linha
  pol(g, [[-7, -92], [0, -136], [7, -92]], ferro, 3.2);
  oval(g, 0, -101, 2, 5, '#2a2233');
  // as duas bolas de vidro
  for (const y of [-38, -62]) (ov(g, 0, y, 10, 8, on ? '#8fe0ff' : c('#4f86a8'), 3), oval(g, -3, y - 2.5, 3, 2, on ? '#ffffff' : c('#a9d4e6')));
  risco(g, [[1, -98], [14, -72], [-12, -50], [13, -26], [22, 2]], 2.6, on ? '#ffe98a' : c('#d23a42'));
};
desenho('c_paraRaios', paraRaios(false), { contorno: 4.5 });
desenho('c_paraRaios.on', paraRaios(true), { contorno: 4.5 });
