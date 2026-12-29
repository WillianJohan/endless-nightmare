// As aves da mata: papagaio, pica-pau e coruja. Nenhuma tem versão do avesso: as duas primeiras se escondem e a coruja caça.
import { bicho } from './registro.js';
import { ave, olhinho, bl, pol, ov, cordao, risco, oval, forma, K, dentroDe } from './moldes.js';

const rabo = (cores, longo) => (g) => {
  cores.forEach((cor, i) => bl(g, [[-16, -30 + i * 3], [-44 - longo * 0.5, -20 + i * 5], [-52 - longo + i * 7, -8 + i * 7, 1], [-34, -12 + i * 4], [-12, -18 + i * 2]], cor, 2.8));
};
bicho('papagaio', false, {
  e: 0.76,
  alto: 96,
  anda: 'rapina',
  pecas: ave({
    c: { pena: '#4fb35a', asa: '#3c9a4c', longe: '#2f7d40', ponta: '#3f7fd0', peito: '#8fd45e', pe: '#7a7480' },
    rabo: rabo(['#d6453f', '#3f7fd0', '#3c9a4c'], 26),
    cabeca: (g) => {
      dentroDe(g, [[2, -58], [2, -82], [18, -96], [38, -90], [44, -70], [32, -54]], '#4fb35a', () => {
        forma(g, [[8, -100], [46, -100], [44, -84], [14, -84]], '#ffcf3d');
        oval(g, 31, -73, 10, 10, '#f7f0dc');
      }, 3.3);
      bl(g, [[38, -84], [56, -80], [60, -62], [52, -52, 1], [48, -64], [38, -66]], '#3a3340', 2.8);
      bl(g, [[37, -65], [47, -62], [43, -54], [34, -57]], '#5a5262', 2);
      olhinho(g, 30, -74, 5.4);
    },
  }),
});
bicho('picapau', false, {
  e: 0.7,
  alto: 100,
  anda: 'rapina',
  pecas: ave({
    c: { pena: '#2f2a3a', asa: '#2f2a3a', longe: '#241f2e', ponta: '#f4eee2', peito: '#f4eee2', pe: '#7a7480' },
    peito: (g) => { for (const [x, y] of [[8, -46], [16, -38], [8, -30], [16, -24]]) risco(g, [[x - 4, y], [x + 4, y + 1]], 2.6, '#2f2a3a'); },
    rabo: rabo(['#2f2a3a', '#4a4256'], 8),
    cabeca: (g) => {
      // o topete vermelho penteado para trás
      bl(g, [[32, -92], [18, -106], [-4, -108], [-22, -98, 1], [-8, -92], [-14, -82, 1], [6, -78]], '#e0352f', 3);
      dentroDe(g, [[2, -56], [2, -80], [18, -92], [36, -88], [44, -74], [32, -56]], '#2f2a3a', () => forma(g, [[0, -70], [44, -74], [44, -64], [10, -56]], '#f4eee2'), 3.2);
      pol(g, [[40, -81], [82, -72], [41, -67]], '#c9b48a', 2.6);
      ov(g, 29, -79, 6, 6, '#ffcf3d', 2);
      oval(g, 30, -79, 2.8, 3.2, K);
    },
  }),
});
bicho('coruja', false, {
  e: 0.88,
  alto: 104,
  anda: 'rapina',
  pecas: ave({
    c: { pena: '#a8845c', asa: '#8a6844', longe: '#6f5236', ponta: '#5a4030', peito: '#f0dfbe', pe: '#e8b64c' },
    gorda: 8,
    peito: (g) => { for (const [x, y] of [[4, -54], [14, -50], [8, -42], [18, -38], [6, -30], [16, -26]]) pol(g, [[x - 4, y - 3], [x + 4, y - 3], [x, y + 4]], '#8a6844', 0); },
    rabo: rabo(['#6f5236', '#8a6844'], 0),
    // de frente, a cara em disco: é o que faz dela uma coruja
    cabeca: (g) => {
      for (const s of [-1, 1]) bl(g, [[12 + s * 12, -92], [12 + s * 27, -110, 1], [12 + s * 27, -84]], '#8a6844', 3);
      ov(g, 12, -74, 32, 25, '#a8845c', 3.4);
      for (const x of [-1, 25]) {
        ov(g, x, -74, 14.5, 15.5, '#f0dfbe', 0);
        ov(g, x, -75, 9.6, 9.6, '#ffb52e', 2.6);
        oval(g, x + 1, -75, 5, 5.6, K);
        oval(g, x - 1, -78, 1.8, 1.8, '#fff');
      }
      pol(g, [[8, -72], [16, -72], [12, -60]], '#e8b64c', 2.2);
      cordao(g, [[-14, -89], [2, -85], [12, -78], [22, -85], [38, -89]], 3.6, '#6f5236', 0);
    },
  }),
});
