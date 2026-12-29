// A gente nova do caminho, cada um com a sua silhueta: guerreiro (elmo com penacho), anão (barba enorme), mago (chapéu torto de aba
// larga), faquista (lenço na cabeça e venda no olho) e capanga (cabeça raspada e queixo largo). O tamanho vem de dados/gente.js.
import { K, forma, dentro, oval, risco, bl, ov, cordao, pol } from '../traco.js';
import { c } from '../cores.js';
import { desenho } from '../registro.js';
import { boneco } from './comum.js';
import { CAB, boca, olhos, pecas, pele } from './viajantes.js';

// ---- guerreiro: elmo de ferro aberto no rosto, com um penacho vermelho deitado para trás
const guerreiro = pecas({
  roupa: '#5f7391',
  sombra: '#42526c',
  cabeca(g, costas) {
    forma(g, [[-6, -104], [-20, -138], [-62, -142], [-92, -108], [-88, -72, 1], [-66, -98], [-34, -104]], c('#c23b3b'));
    risco(g, [[-20, -124], [-54, -124], [-80, -96]], 3, c('#8a2430'));
    dentro(g, CAB, pele(), () => forma(g, [[-60, -90], [-34, -70], [-36, -20], [-10, 6], [-70, 20]], c('#b98d68')));
    forma(g, [[-66, -36, 1], [-66, -78], [-36, -108], [14, -114], [58, -92], [74, -52], [70, -34, 1], [54, -58], [10, -68], [-28, -60], [-36, -8, 1], [-60, -10]], c('#aab4bf'));
    risco(g, [[-62, -56], [-30, -78], [16, -86], [66, -62]], 4, c('#6d7886'));
    risco(g, [[8, -112], [14, -92], [16, -68]], 5, c('#e3e9ee'));
    if (costas) {
      forma(g, [[-60, -60], [0, -76], [68, -56], [58, -4], [0, 8], [-50, -2]], c('#aab4bf'));
      risco(g, [[4, -108], [0, -50], [2, 4]], 3, c('#6d7886'));
    }
  },
  rosto(g, o, b) {
    olhos(g, o);
    risco(g, [[-12, -30], [-4, -20]], 3, c('#a5563f')); // a cicatriz
    boca(g, b === 'riso' ? 'reta' : b);
  },
});

// ---- anão: elmo baixo com chifrinhos, nariz grande e uma barba ruiva que cobre o peito
const BARBA = [[-48, -28, 1], [-20, -22], [16, -26], [60, -34, 1], [66, 2], [48, 34], [16, 58, 1], [-22, 38], [-46, 6]];
const anao = pecas({
  roupa: '#6e4a34',
  sombra: '#4c3226',
  cabeca(g, costas) {
    dentro(g, CAB, pele(), () => forma(g, [[-60, -90], [-34, -70], [-36, -20], [-10, 6], [-70, 20]], c('#b98d68')));
    for (const s of [-1, 1]) forma(g, [[4 + s * 50, -90], [4 + s * 74, -104], [4 + s * 78, -132, 1], [4 + s * 90, -104], [4 + s * 62, -74]], c('#f1e6cc'));
    forma(g, [[-62, -64, 1], [-48, -100], [2, -116], [52, -102], [70, -66, 1], [4, -74]], c('#8b8f99'));
    risco(g, [[-60, -68], [4, -78], [68, -70]], 5, c('#c9a24a'));
    if (costas) {
      forma(g, [[-56, -66, 1], [4, -74], [62, -66, 1], [52, 0], [4, 14], [-46, 2]], c('#a8492a'));
      risco(g, [[-20, -56], [-14, 2]], 3, c('#7c3220'));
      risco(g, [[26, -56], [20, 4]], 3, c('#7c3220'));
      return;
    }
    forma(g, BARBA, c('#b8522c'));
    for (const [x, y] of [[-26, 26], [2, 44], [34, 34]]) risco(g, [[x + 4, -10], [x + 2, y - 14], [x, y - 4]], 3, c('#8a3a22'));
    ov(g, 14, 22, 11, 7, c('#c9a24a'), 2.6); // a argola que prende a barba
  },
  rosto(g, o, b) {
    olhos(g, o);
    for (const [x, y] of [[-2, -66], [42, -68]]) risco(g, [[x - 16, y + 3], [x, y - 3], [x + 15, y + 3]], 7, c('#a8492a'));
    if (b === 'grito') forma(g, [[8, -14], [36, -16], [32, 4], [14, 4]], '#4a1226');
    forma(g, [[-10, -16], [16, -28], [46, -20], [58, -10, 1], [20, -14], [-22, -8, 1]], c('#d06a3c'));
    ov(g, 24, -30, 11, 9, c('#e0a27c'), 2.4);
  },
});

// ---- mago: chapéu alto e torto com aba larga, barba fina e túnica de noite estrelada
const estrela = (g, x, y, r, cor) => pol(g, Array.from({ length: 8 }, (_, k) => {
  const a = (k * Math.PI) / 4;
  const d = k % 2 ? r * 0.36 : r;
  return [x + Math.cos(a) * d, y + Math.sin(a) * d];
}), cor, 0);
const mago = pecas({
  roupa: '#4a3f86',
  sombra: '#332b61',
  cabeca(g, costas) {
    dentro(g, CAB, pele(), () => forma(g, [[-60, -90], [-34, -70], [-36, -20], [-10, 6], [-70, 20]], c('#b98d68')));
    if (costas) forma(g, [[-54, -70], [4, -76], [62, -70], [50, 4], [30, 18], [-28, 18], [-48, 2]], c('#d9dce4'));
    else {
      forma(g, [[-50, -64], [-36, -66], [-34, -20], [-44, 6], [-58, -10]], c('#d9dce4'));
      forma(g, [[-14, -16, 1], [18, -14], [50, -20, 1], [44, 22], [22, 62, 1], [0, 24]], c('#eceef3'));
      risco(g, [[14, -4], [20, 24], [22, 46]], 2.6, c('#a9afbf'));
    }
    oval(g, 4, -82, 92, 17, c('#3b3272'));
    forma(g, [[-54, -80, 1], [-40, -124], [-14, -162], [-52, -196, 1], [6, -182], [38, -136], [58, -80, 1], [4, -72]], c('#5648a0'));
    forma(g, [[-54, -92, 1], [4, -84], [56, -92, 1], [58, -78, 1], [4, -68], [-55, -78, 1]], c('#d9a93c'));
    estrela(g, 8, -124, 13, '#ffe28a');
    estrela(g, -22, -108, 7, '#ffe28a');
  },
  rosto(g, o, b) {
    olhos(g, o, '#eafaff', '#2f6fb0');
    for (const x of [-2, 42]) risco(g, [[x - 15, -61], [x + 2, -67], [x + 15, -60]], 6, c('#eceef3'));
    if (b === 'grito') boca(g, b);
    else risco(g, [[4, -15], [20, -19], [38, -16]], 7, c('#eceef3'));
  },
});

// ---- faquista: lenço amarelo amarrado, venda num olho e sorriso torto
const faquista = pecas({
  roupa: '#39564c',
  sombra: '#263c36',
  cabeca(g, costas) {
    dentro(g, CAB, pele(), () => forma(g, [[-60, -90], [-34, -70], [-36, -20], [-10, 6], [-70, 20]], c('#b98d68')));
    // as pontas do nó voam para trás
    forma(g, [[-50, -74], [-86, -86, 1], [-78, -66], [-98, -48, 1], [-52, -58]], c('#c99a2e'));
    forma(g, [[-60, -58, 1], [-54, -92], [-16, -112], [30, -106], [64, -74], [68, -58, 1], [6, -72]], c('#e2b23e'));
    risco(g, [[-58, -62], [6, -76], [66, -62]], 4, c('#a87a22'));
    for (const [x, y] of [[-26, -90], [8, -96], [36, -84]]) oval(g, x, y, 5, 5, c('#fff0c2'));
    if (costas) forma(g, [[-56, -62], [4, -74], [66, -60], [50, -30], [4, -20], [-46, -30]], c('#e2b23e'));
  },
  rosto(g, o, b) {
    olhos(g, o);
    // a venda cobre o olho de trás
    risco(g, [[-46, -58], [0, -56], [62, -68]], 4.5, K);
    oval(g, 0, -47, 16, 16, K);
    boca(g, b === 'reta' ? 'riso' : b);
    if (b !== 'grito') oval(g, 32, -13, 3.4, 3.4, '#ffd34a'); // o dente de ouro
  },
});

// ---- capanga: cabeça raspada, orelha rasgada, queixo largo e colete aberto
const LARGA = [[-62, -30], [-54, -70], [-26, -92], [16, -94], [52, -76], [66, -44], [74, -12], [56, 16], [10, 22], [-40, 16], [-64, -6]];
const capanga = pecas({
  roupa: '#7a3038',
  sombra: '#521e2a',
  cabeca(g, costas) {
    dentro(g, LARGA, c('#d3a27c'), () => forma(g, [[-80, -100], [-40, -70], [-40, -10], [0, 18], [-80, 30]], c('#a87656')));
    oval(g, -50, -36, 12, 15, c('#c08d68'));
    risco(g, [[-56, -42], [-46, -34], [-54, -26]], 3, c('#7f5440'));
    if (costas) {
      risco(g, [[-14, -20], [6, -14], [28, -20]], 4, c('#8d5f48'));
      return;
    }
    // a barba por fazer e o remendo na careca
    forma(g, [[-34, -14], [10, -4], [68, -18], [54, 14], [10, 20], [-34, 12]], c('#a5785c'));
    risco(g, [[-8, -82], [16, -76]], 3.4, c('#7f3a34'));
    for (const x of [-4, 4, 12]) risco(g, [[x, -86], [x + 1, -73]], 2.4, c('#7f3a34'));
  },
  rosto(g, o, b) {
    olhos(g, o);
    risco(g, [[-18, -64], [18, -61], [58, -66]], 9, c('#4a2c22')); // uma sobrancelha só
    if (b === 'grito') boca(g, b);
    else {
      risco(g, [[-2, -8], [22, -4], [48, -10]], 4.4);
      pol(g, [[8, -7], [16, -6], [12, -17]], '#fff6e0', 1.6);
    }
  },
});

// a túnica do mago desce até o chão; a do anão tem cinto, e o capanga, tiras cruzadas
const porCima = (p, fn) => ({ ...p, corpo: (g) => (p.corpo(g), fn(g)) });
boneco('viajante_guerreiro', { ...porCima(guerreiro, (g) => {
  forma(g, [[-20, -66, 1], [-32, -34], [4, -26], [32, -36], [22, -66, 1]], c('#aab4bf'));
  risco(g, [[4, -62], [5, -30]], 3, c('#6d7886'));
}), rabo: (g) => forma(g, [[-12, -66], [-38, -44], [-52, -4], [-34, -10], [-12, -14]], c('#a3303a')) }, { olho: [40, -48] });
boneco('viajante_anao', porCima(anao, (g) => {
  cordao(g, [[-34, -26], [0, -20], [34, -27]], 7, c('#3a2620'));
  ov(g, 4, -21, 7, 6, c('#c9a24a'), 2.4);
}), { olho: [40, -48] });
boneco('viajante_mago', { ...porCima(mago, (g) => {
  estrela(g, -14, -34, 6, '#ffe28a');
  estrela(g, 18, -48, 5, '#ffe28a');
  risco(g, [[-34, -14], [0, -9], [35, -14]], 5, c('#d9a93c'));
}), rabo: (g) => forma(g, [[-14, -58], [-42, -34], [-50, 0], [-26, 2], [-8, -10]], c('#3b3272')) }, { olho: [40, -48] });
boneco('viajante_faquista', porCima(faquista, (g) => {
  cordao(g, [[-22, -64], [4, -40], [32, -22]], 6, c('#6b4a34'));
  for (const [x, y] of [[-10, -54], [6, -39], [21, -29]]) pol(g, [[x - 3, y], [x + 4, y - 3], [x + 5, y + 13]], c('#dfe6ea'), 2);
}), { olho: [40, -48] });
boneco('viajante_capanga', porCima(capanga, (g) => {
  bl(g, [[-6, -70, 1], [12, -70, 1], [16, -12], [-8, -10]], c('#d3a27c'), 0);
  cordao(g, [[-30, -22], [2, -16], [34, -23]], 7, c('#2c2028'));
  for (const x of [-18, 2, 22]) oval(g, x, -19, 3, 3, c('#d9dce4'));
}), { olho: [40, -48] });

// o cajado: não é item, só o que o mago segura. Galho torto com uma pedra acesa na ponta
desenho('arma.cajado', (g) => {
  g.rotate(0.1);
  cordao(g, [[2, 58], [-3, 20], [3, -20], [-2, -62], [4, -96]], 9, c('#7a5236'), 3);
  cordao(g, [[4, -94], [-16, -112], [-12, -136], [6, -144]], 7, c('#7a5236'), 3);
  cordao(g, [[4, -94], [22, -108], [20, -128]], 6, c('#7a5236'), 3);
  ov(g, 4, -122, 12, 13, '#8fd6ff', 3);
  oval(g, 0, -127, 4, 5, '#ffffff');
}, { e: 0.66, contorno: 6.4 });
