// O que se veste por cima do boneco (coordenadas do corpo: pé em 0, pescoço em -62) e o que os tiros deixam no chão.
import { R, T, K, forma, oval, risco } from '../traco.js';
import { bl, pol, ov, cordao, pesponto, botao } from '../traco.js';
import { c } from '../cores.js';
import { desenho } from '../registro.js';

export const v = (nome, fn, contorno = 3.6) => desenho(nome, fn, { e: 0.66, contorno });
export const TRONCO = [[-21, -62, 1], [-33, -32], [-31, -17], [1, -13], [33, -17], [32, -34], [23, -62, 1]];

v('veste.colete', (g) => {
  bl(g, [[-21, -63, 1], [-32, -34], [-30, -20], [-8, -18], [-4, -44, 1], [-9, -62, 1]], c('#a9794e'), 0);
  bl(g, [[23, -63, 1], [32, -34], [30, -20], [10, -18], [8, -44, 1], [13, -62, 1]], c('#a9794e'), 0);
  for (const y of [-52, -40, -28]) risco(g, [[-20, y], [-12, y + 3]], 2.4, c('#f4e2bd'));
  botao(g, 13, -32, 4, c('#e8b64c'));
});
v('veste.armadura', (g) => {
  bl(g, TRONCO, c('#8f98a8'), 0);
  pesponto(g, [[-28, -40], [30, -42]], c('#4a4a5c'), 10, 4);
  for (const [x, y] of [[-16, -52], [18, -52], [-20, -26], [22, -26], [0, -30]]) ov(g, x, y, 5, 5, c('#c9d3d8'), 2);
  ov(g, -22, -60, 11, 8, c('#c9d3d8'), 2.6);
  ov(g, 24, -60, 11, 8, c('#c9d3d8'), 2.6);
});
v('veste.armaduraFerro', (g) => {
  bl(g, TRONCO, c('#565d70'), 0);
  for (const [x, y, r] of [[-12, -46, 11], [13, -46, 11], [0, -28, 10], [-20, -28, 8], [21, -28, 8]]) {
    ov(g, x, y, r, r, c('#8f98a8'), 2.6);
    ov(g, x - 2, y - 2, r * 0.4, r * 0.4, c('#e6ecf4'), 0);
  }
  ov(g, -23, -60, 13, 10, c('#8f98a8'), 3);
  ov(g, 25, -60, 13, 10, c('#8f98a8'), 3);
});
v('veste.capaPele', (g) => {
  bl(
    g,
    [[-27, -66], [-4, -54], [20, -56], [30, -66], [38, -50], [28, -44], [18, -48], [8, -40], [-4, -46], [-16, -38], [-24, -46], [-38, -44]],
    c('#8a6a52'),
    0
  );
  for (let i = 0; i < 16; i++) risco(g, [[-28 + i * 4, -56 + (i % 3) * 3], [-30 + i * 4, -48 + (i % 3) * 3]], 2, c('#d9c3a0'));
  botao(g, 2, -52, 5, c('#d23a42'));
});
for (const [nome, k, cor] of [['mochila', 1, '#7d9a6a'], ['mochilaGrande', 1.3, '#a8714a']]) {
  v(`veste.${nome}`, (g) => {
    g.translate(-30, -34);
    g.scale(k, k);
    bl(g, [[-22, -26], [6, -30], [14, -6], [10, 18], [-18, 20], [-28, -2]], c(cor), 0);
    pol(g, [[-22, -24], [6, -28], [8, -8], [-20, -4]], c('#c9a97c'), 2.4);
    botao(g, -6, -10, 5, c('#e8b64c'));
    pesponto(g, [[-20, 8], [8, 6]], c('#f4e2bd'), 8, 3);
  });
  v(`veste.${nome}.costas`, (g) => {
    g.translate(2, -36);
    g.scale(k, k);
    bl(g, [[-24, -24], [24, -24], [29, -2], [23, 22], [-23, 22], [-29, -2]], c(cor), 0);
    pol(g, [[-24, -24], [24, -24], [20, -4], [-20, -4]], c('#c9a97c'), 2.4);
    botao(g, 0, -5, 6, c('#e8b64c'));
    pesponto(g, [[-20, 10], [20, 10]], c('#f4e2bd'), 9, 4);
    for (const s of [-1, 1]) cordao(g, [[s * 14, -24], [s * 20, -34]], 5, c('#6f4a38'), 2);
  });
}

// o manto cai dos ombros em camadas de penas
const manto = (g) => {
  for (const [y, n, cor] of [[-26, 7, '#5d6f8f'], [-40, 6, '#8fa3bf'], [-53, 5, '#dfe6ee']])
    for (let i = 0; i < n; i++) {
      const x = (i - (n - 1) / 2) * 10.5 + 1;
      bl(g, [[x - 6, y - 8], [x + 6, y - 8], [x + 5, y + 6], [x, y + 13, 1], [x - 5, y + 6]], c(cor), 1.8);
    }
  bl(g, [[-24, -66], [26, -66], [22, -56], [0, -51], [-20, -56]], c('#33406b'), 2.4);
  botao(g, 1, -57, 5, c('#e8b64c'));
};
const pratear = (g) => {
  bl(g, TRONCO, c('#aeb9cb'), 0);
  bl(g, [[-20, -58, 1], [1, -48], [23, -58, 1], [19, -30], [1, -20], [-17, -30]], c('#e6ecf4'), 2.6);
  risco(g, [[1, -46], [1, -24]], 2.4, c('#8b97ad'));
  risco(g, [[-12, -50], [-10, -34]], 3, '#ffffff');
  pesponto(g, [[-28, -22], [30, -22]], c('#e8b64c'), 8, 4);
  ov(g, -23, -60, 13, 10, c('#e6ecf4'), 3);
  ov(g, 25, -60, 13, 10, c('#e6ecf4'), 3);
};
// tricô grosso, com a gola dobrada
const tricotar = (g) => {
  bl(g, TRONCO, c('#f3e6cc'), 0);
  for (const y of [-52, -42, -32, -23]) risco(g, [[-26, y], [-13, y + 4], [0, y], [13, y + 4], [28, y]], 2.6, c('#cdb48c'));
  bl(g, [[-30, -22], [0, -17], [31, -22], [32, -14], [0, -10], [-31, -14]], c('#c8505a'), 2.2);
  bl(g, [[-22, -68], [24, -68], [22, -56], [0, -52], [-20, -56]], c('#c8505a'), 2.4);
};
for (const [nome, fn] of [['mantoPenas', manto], ['armaduraPrata', pratear], ['casacoLa', tricotar]]) {
  v(`veste.${nome}`, fn);
  desenho(`i_${nome}`, (g) => (g.scale(1.25, 1.25), g.translate(-1, 10), fn(g)), { contorno: 5 });
}
// a rede por cima de quem ela prendeu
v('rede_presa', (g) => {
  const cor = '#e2cfae';
  for (let i = -3; i <= 3; i++) {
    cordao(g, [[i * 6, -58], [i * 11, -30], [i * 13, 0]], 2.6, cor, 1.2);
    if (i < 3) cordao(g, [[-20 - (i + 3) * 3.4, -50 + (i + 3) * 9], [0, -45 + (i + 3) * 9.4], [20 + (i + 3) * 3.4, -50 + (i + 3) * 9]], 2.6, cor, 1.2);
  }
  for (const x of [-39, -20, 0, 20, 39]) ov(g, x, 1, 6, 5, c('#9a959c'), 2);
}, 0);

// a poça do cuspe, pintada no chão
desenho('poca_acida', (g) => {
  bl(g, Array.from({ length: 12 }, (_, i) => [Math.cos((i / 12) * T) * R(48, 66), Math.sin((i / 12) * T) * R(26, 36)]), '#5fbf4a', 3);
  ov(g, -6, -2, 34, 16, '#9fe25a', 0);
  for (let i = 0; i < 7; i++) ov(g, R(-34, 34), R(-14, 12), R(4, 8), R(3, 5), '#e6ffa8', 1.6);
}, { contorno: 0 });

// o que se joga: a mancha de queimado e a nuvem, sem contorno para não parecerem poça
const mancha = (g, r, cor) => bl(g, Array.from({ length: 14 }, (_, i) => [Math.cos((i / 14) * T) * R(r * 0.86, r), Math.sin((i / 14) * T) * R(r * 0.46, r * 0.55)]), cor, 0);
desenho('chao_queimado', (g) => {
  mancha(g, 64, 'rgba(38,20,22,0.55)');
  mancha(g, 48, 'rgba(20,10,14,0.7)');
  for (let i = 0; i < 9; i++) ov(g, R(-38, 38), R(-18, 18), R(2, 4), R(1.5, 3), '#ff8a3a', 0);
}, { contorno: 0 });
desenho('chao_nevoa', (g) => {
  mancha(g, 64, 'rgba(120,180,240,0.35)');
  mancha(g, 50, 'rgba(150,205,250,0.4)');
  for (let i = 0; i < 9; i++) ov(g, R(-44, 44), R(-20, 20), R(3, 5), R(2, 4), 'rgba(224,244,255,0.9)', 0);
}, { contorno: 0 });

// o que voa: desenhado apontando para a direita, o meio em (0, 0)
v('tiro.flecha', (g) => {
  cordao(g, [[-34, 0], [26, 0]], 4, c('#9a6a48'), 2);
  pol(g, [[22, -8], [42, 0], [22, 8]], c('#c9d3d8'), 2.4);
  for (const s of [-1, 1]) bl(g, [[-34, 0, 1], [-22, s * 2], [-32, s * 11], [-44, s * 9, 1]], c('#d23a42'), 1.8);
}, 4);
v('tiro.lanca', (g) => {
  cordao(g, [[-62, 0], [34, 0]], 6, c('#9a6a48'), 2.4);
  for (const x of [-30, -20]) cordao(g, [[x, -5], [x + 3, 5]], 3, c('#e8b64c'), 1.6);
  pol(g, [[30, -11], [64, 0], [30, 11], [38, 0]], c('#c9d3d8'), 2.6);
}, 4);
v('tiro.agulha', (g) => {
  bl(g, [[-52, 0, 1], [-20, -5], [30, -4], [56, 0, 1], [30, 4], [-20, 5]], '#dffff6', 2);
  ov(g, -36, 0, 7, 2.6, '#2fbfa8', 1.4);
}, 4);
// o bloco marcado da prévia de construir, pintado no chão
desenho('obra_bloco', (g) => {
  forma(g, [[-29, -23, 1], [29, -23, 1], [29, 23, 1], [-29, 23, 1]], 'rgba(255,255,255,0.3)');
  pesponto(g, [[-29, -23], [29, -23], [29, 23], [-29, 23], [-29, -23]], '#ffffff', 10, 5);
}, { contorno: 0 });

// ---- cabeça e pés. O que vai na cabeça usa as coordenadas dela (pescoço em 0, topo em -103); o pé, as dele (chão em 0).
// O mesmo desenho, sem o corpo, é o ícone da bolsa
export const chapeu = (nome, fn, k = 0.5, y = 42) => {
  v(`veste.${nome}`, fn);
  desenho(`i_${nome}`, (g) => (g.scale(k, k), g.translate(-4, y), fn(g)), { contorno: 5 });
};
export const calcado = (nome, fn, k = 2, dx = -5) => {
  v(`veste.${nome}`, fn, 5);
  desenho(`i_${nome}`, (g) => {
    g.scale(k, k);
    g.translate(dx, -4);
    fn(g);
  }, { contorno: 5 });
};
export const COPA = [[-68, -62, 1], [-62, -92], [-30, -116], [18, -120], [60, -98], [74, -64, 1], [40, -74], [-10, -76]];
chapeu('gorro', (g) => {
  bl(g, COPA, c('#a8714a'), 0);
  bl(g, [[-72, -58, 1], [-68, -76], [-6, -88], [72, -78], [78, -60, 1], [40, -70], [-20, -70]], c('#d9b98a'), 2.6);
  pesponto(g, [[2, -116], [4, -90]], c('#f4e2bd'), 8, 4);
  botao(g, 4, -120, 7, c('#e8b64c'));
});
chapeu('capuzPele', (g) => {
  bl(g, [[-76, -20], [-78, -70], [-44, -112], [8, -122], [58, -108], [82, -66], [78, -24], [66, -62], [34, -84], [-20, -84], [-58, -58]], c('#8a6a52'), 0);
  for (const [x, y] of [[-62, -52], [-52, -70], [-30, -82], [-4, -87], [22, -86], [46, -76], [64, -56]]) ov(g, x, y, 11, 9, c('#e2cfae'), 2);
  for (const s of [-1, 1]) bl(g, [[s * 34 + 2, -108], [s * 52 + 2, -138, 1], [s * 60 + 2, -100]], c('#6b4f3d'), 2.6);
});
chapeu('elmoCasco', (g) => {
  bl(g, COPA, c('#8a5a34'), 0);
  for (const [x, y, r] of [[-34, -88, 15], [4, -102, 17], [40, -88, 14]]) ov(g, x, y, r, r * 0.76, c('#d9a860'), 2.6);
  bl(g, [[-74, -56, 1], [-70, -72], [0, -82], [74, -74], [80, -56, 1], [40, -66], [-20, -66]], c('#b8834a'), 2.6);
});
chapeu('elmoFerro', (g) => {
  bl(g, COPA, c('#8f98a8'), 0);
  bl(g, [[-4, -120, 1], [14, -120, 1], [18, -72, 1], [-2, -72, 1]], c('#c9d3d8'), 2.4);
  bl(g, [[-74, -56, 1], [-70, -74], [0, -84], [74, -76], [80, -56, 1], [40, -68], [-20, -68]], c('#565d70'), 2.6);
  for (const x of [-52, -24, 34, 58]) ov(g, x, -70 - (x === -24 || x === 34 ? 4 : 0), 4, 4, c('#e6ecf4'), 1.6);
  bl(g, [[2, -120, 1], [-6, -146], [18, -158], [34, -140], [14, -132], [12, -120, 1]], c('#d23a42'), 2.6);
});
calcado('botas', (g) => {
  bl(g, [[-12, -24, 1], [10, -24, 1], [11, -10], [20, -4], [18, 4, 1], [-12, 4, 1]], c('#8a5a43'), 0);
  bl(g, [[-14, -26, 1], [12, -26, 1], [12, -17, 1], [-14, -17, 1]], c('#d9b98a'), 2);
});
calcado('nadadeiras', (g) => {
  bl(g, [[-11, -20, 1], [6, -20, 1], [10, -9], [34, -16, 1], [32, -5], [38, 3, 1], [30, 6], [-11, 5, 1]], c('#e0707a'), 0);
  bl(g, [[-12, -22, 1], [7, -22, 1], [8, -15, 1], [-12, -15, 1]], c('#fbd9c8'), 1.6);
  for (const [y, z] of [[-6, -10], [-2, -3], [1, 2]]) risco(g, [[8, y], [31, z]], 2, c('#8f3448'));
}, 1.5, -13);
calcado('botasFerro', (g) => {
  bl(g, [[-13, -25, 1], [11, -25, 1], [12, -10], [21, -5], [20, 5, 1], [-13, 5, 1]], c('#8f98a8'), 0);
  bl(g, [[2, -8], [14, -8], [21, 4, 1], [2, 4, 1]], c('#c9d3d8'), 2);
  ov(g, -4, -17, 3, 3, c('#e6ecf4'), 1.4);
});
v('veste.couraca', (g) => {
  bl(g, TRONCO, c('#8a5a34'), 0);
  for (const [x, y, r] of [[-12, -46, 12], [13, -47, 12], [0, -28, 12], [-22, -26, 8], [23, -26, 8]]) ov(g, x, y, r, r * 0.86, c('#d9a860'), 2.6);
  for (const s of [-1, 1]) cordao(g, [[s * 14, -62], [s * 24, -50]], 6, c('#e2cfae'), 2);
});
