// Os quatro bonecos que nasceram no esboço (as formas são as de boneco() em docs/esbocos/mundo/min.js).
import { T, K, forma, dentro, oval, risco } from '../traco.js';
import { boneco } from './comum.js';

const NOMES = ['Remendo', 'Ferrugem', 'Ossinho', 'Brejeiro'];
const PELE = {
  Remendo: ['#ecc68b', '#c08c5c', '#a9474a'], Ferrugem: ['#ee7a35', '#b04a28', '#2f7a72'],
  Ossinho: ['#f6eede', '#b9aebb', '#4b3a6e'], Brejeiro: ['#8fc154', '#568a42', '#a5523a']
};
const MANGA = { Remendo: '#7a2c3c', Ferrugem: '#1f5452', Ossinho: '#30244c', Brejeiro: '#743328' };
// centro de giro de cada orelha, em coordenadas da cabeça
const ORELHAS = {
  Remendo: [[-31, -94], [32, -96]], Ferrugem: [[-37, -84], [42, -86]], Ossinho: [], Brejeiro: [[-30, -82], [38, -82]]
};

const orelha = {
  Remendo: [(g, c1) => dentro(g, [[-46, -88], [-56, -136], [-38, -160], [-20, -138], [-16, -92]], c1,
    () => oval(g, -36, -126, 8, 22, '#cf7f74', -0.05)),
  (g, c1, c2) => forma(g, [[14, -94], [18, -134], [40, -152], [62, -138], [72, -112, 1], [50, -118], [46, -88]], c2)],
  Ferrugem: [(g, c1) => {
    forma(g, [[-60, -70], [-60, -138, 1], [-14, -96]], c1);
    forma(g, [[-50, -86], [-52, -118, 1], [-28, -96]], '#43232c');
  }, (g, c1, c2) => forma(g, [[20, -98], [58, -136, 1], [64, -70]], c2)],
  Brejeiro: [(g, c1) => oval(g, -30, -92, 27, 25, c1), (g, c1) => oval(g, 38, -92, 25, 24, c1)]
};

const CAB = [[-64, -40], [-60, -78], [-30, -100], [14, -103], [54, -86], [70, -50], [60, -14], [28, 4], [-22, 4], [-54, -10]];
function cabeca(g, nome, costas) {
  const [c1, c2] = PELE[nome];
  dentro(g, CAB, c1, () => {
    forma(g, [[-80, -80], [-56, -76], [-46, -32], [-8, 0], [10, 12], [-80, 20]], c2);
    if (nome === 'Ferrugem' && !costas) forma(g, [[-30, 14], [-6, -22], [24, -30, 1], [48, -26], [80, -34], [60, 20]], '#fbeed6');
    if (nome === 'Remendo') forma(g, [[-40, -120, 1], [-2, -120, 1], [-6, -76, 1], [-40, -72, 1]], '#a9474a');
    if (nome === 'Brejeiro' && !costas) forma(g, [[-50, 20], [-20, -8], [40, -12], [80, -20], [50, 20]], '#d9e39a');
  });
  if (nome === 'Remendo') {
    for (const [x, y, a] of [[-5, -92, 1], [-7, -80, 1], [-18, -74, 0], [-32, -73, 0]]) {
      risco(g, a ? [[x - 6, y], [x + 7, y - 1]] : [[x, y - 6], [x + 1, y + 7]], 2, K);
    }
  }
  if (nome === 'Ossinho') {
    risco(g, [[-14, -100], [-20, -84], [-8, -78], [-14, -64]], 2.6);
    for (let i = 0; i < 5; i++) oval(g, -44 + Math.cos(i / 5 * T) * 10, -84 + Math.sin(i / 5 * T) * 10, 8, 8, '#e0465a');
    oval(g, -44, -84, 6, 6, '#ffcf52');
  }
  if (costas) {
    // costura que desce pelas costas da cabeça
    risco(g, [[2, -100], [-4, -66], [4, -34], [0, -2]], 2.4, K);
    for (const [x, y] of [[0, -86], [-3, -66], [1, -48], [4, -30], [2, -14]]) risco(g, [[x - 8, y + 2], [x + 8, y - 2]], 2, K);
  }
}

// rosto: olho = normal | piscar | bravo | medo | sono; boca = riso | reta | grito
function rosto(g, nome, olho, boca) {
  const c1 = PELE[nome][0];
  const oy = nome === 'Brejeiro' ? -88 : -50; const ox = nome === 'Brejeiro' ? [-24, 42] : [0, 45];
  const br = nome === 'Ossinho' ? K : '#fffaf0'; const pu = nome === 'Ossinho' ? '#7af0dc' : K;
  const ab = { normal: 1, piscar: 1, medo: 1.16, sono: 0.8, bravo: 1 }[olho];
  ox.forEach((x, i) => {
    const a = i ? 14 : 18;
    if (!i && (nome === 'Remendo' || nome === 'Ferrugem')) {
      oval(g, x - 2, oy, 20, 22, K);
      oval(g, x - 2, oy, 16.5, 18.5, nome === 'Remendo' ? '#3b2d4c' : '#e8b64c');
      oval(g, x - 1, oy, 11, 12.5, nome === 'Remendo' ? '#5d4a72' : '#c98a2c');
      risco(g, [[x - 7, oy - 7], [x + 5, oy + 7]], 3, '#fbeed6');
      risco(g, [[x + 5, oy - 7], [x - 7, oy + 7]], 3, '#fbeed6');
      if (olho === 'bravo') risco(g, [[x - 18, oy - 30], [x + 16, oy - 17]], 5.5);
      return;
    }
    if (olho === 'piscar') { risco(g, [[x - a - 2, oy - 2], [x, oy + 7], [x + a + 2, oy - 2]], 3.6); return; }
    g.save();
    g.beginPath(); g.ellipse(x, oy, a + 3, 23 * ab + 3, 0, 0, T); g.fillStyle = K; g.fill();
    g.beginPath(); g.ellipse(x, oy, a, 22 * ab, 0, 0, T); g.fillStyle = br; g.fill();
    g.clip();
    const pe = olho === 'medo' ? 0.5 : 1;
    oval(g, x + 5, oy + 3, (i ? 8 : 10) * pe, 15 * pe, pu);
    if (pe === 1 && pu === K) oval(g, x + 2, oy - 4, 3.4, 4.6, '#fff');
    if (olho === 'sono') { g.fillStyle = c1; g.fillRect(x - 30, oy - 40, 60, 38); }
    g.restore();
    if (olho === 'sono') risco(g, [[x - a, oy - 1], [x, oy + 1], [x + a, oy - 1]], 3);
    if (olho === 'bravo') risco(g, [[x - (i ? 14 : 18), oy + (i ? -14 : -30)], [x + (i ? 18 : 16), oy + (i ? -32 : -17)]], 5.5);
    if (olho === 'medo') risco(g, [[x - 13, oy + (i ? -38 : -32)], [x + 13, oy + (i ? -32 : -38)]], 3.6);
  });
  if (nome !== 'Ossinho' && nome !== 'Brejeiro') forma(g, [[18, -26], [31, -27], [25, -18]], K);
  const by = -11;
  if (boca === 'riso') {
    risco(g, [[-12, by - 5], [18, by + 6], [48, by - 6]], 3.2);
    risco(g, [[-1, by - 5], [-3, by + 8]], 2);
    risco(g, [[15, by - 3], [14, by + 7]], 1.9);
    risco(g, [[31, by - 2], [32, by + 7]], 1.9);
  } else if (boca === 'grito') {
    forma(g, [[12, by - 4], [26, by - 9], [40, by - 3], [38, by + 11], [24, by + 14], [13, by + 9]], '#4a1226');
    forma(g, [[18, by + 8], [27, by + 4], [35, by + 8], [26, by + 15]], '#e0566a');
  } else {
    risco(g, [[-6, by + 4], [20, by - 2], [44, by + 3]], 3.2);
    for (const x of [4, 18, 32]) risco(g, [[x, by - 6], [x + 1, by + 7]], 2);
  }
}
const ROSTOS = {
  normal: ['normal', 'riso'], piscar: ['piscar', 'riso'], bravo: ['bravo', 'reta'], dor: ['medo', 'grito'],
  sono: ['sono', 'reta'], quieto: ['normal', 'reta'], grito: ['bravo', 'grito']
};

// lista de peças de um boneco: nome -> função de desenho
function pecasBoneco(nome) {
  const [c1, c2, roupa] = PELE[nome]; const r2 = MANGA[nome];
  const corpo = [[-22, -72, 1], [-37, -28], [-34, -12], [0, -7], [36, -12], [35, -30], [24, -72, 1]];
  const vestir = (g) => dentro(g, corpo, roupa, () => forma(g, [[-50, -80], [-16, -76], [-14, -30], [8, 0], [-50, 4]], r2));
  const p = {
    pe: (g) => forma(g, [[-9, -22, 1], [-10, -2], [0, 3], [13, -1], [9, -22, 1]], c2),
    corpo: vestir,
    costas: (g) => {
      vestir(g);
      risco(g, [[0, -66], [-3, -40], [2, -12]], 2.2, K);
      for (const y of [-56, -40, -24]) risco(g, [[-9, y], [8, y - 2]], 2, '#f4e2bd');
    },
    manga: (g) => risco(g, [[0, 0], [1, 14], [0, 28]], 8, r2),
    mao: (g) => oval(g, 0, 0, 9.5, 9.5, c1),
    cabeca: (g) => cabeca(g, nome, false),
    nuca: (g) => cabeca(g, nome, true)
  };
  if (nome === 'Ferrugem') {
    p.rabo = (g) => dentro(g, [[-20, -26], [-58, -8], [-92, -30], [-98, -72, 1], [-70, -56], [-34, -50]], c1,
      () => forma(g, [[-110, -100], [-70, -90], [-66, -48], [-100, -20]], '#fbeed6'));
  }
  if (orelha[nome]) orelha[nome].forEach((fn, i) => { p[`orelha${i}`] = (g) => fn(g, c1, c2); });
  for (const [r, [olho, boca]] of Object.entries(ROSTOS)) p[`rosto_${r}`] = (g) => rosto(g, nome, olho, boca);
  return p;
}

const OLHO = { Remendo: [45, -49], Ferrugem: [45, -49], Ossinho: [45, -49], Brejeiro: [42, -88] };
for (const nome of NOMES) boneco(nome.toLowerCase(), pecasBoneco(nome), { orelhas: ORELHAS[nome], olho: OLHO[nome] });
