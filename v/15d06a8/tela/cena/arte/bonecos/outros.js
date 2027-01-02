// Os outros oito bonecos, das formas de docs/esbocos/skins.mjs (lá são SVG, com o pé em 0 e a cabeça em volta de y = -204).
// A cabeça e o corpo daquele desenho são postos nas medidas dos bonecos do jogo; o rosto vai um pouco para a direita,
// porque o boneco é visto de três quartos.
import { K, forma, oval, risco, svg } from '../traco.js';
import { boneco } from './comum.js';

const CAB = 'M-70 -276 C-104 -240 -100 -150 -62 -126 C-28 -108 32 -108 64 -126 C102 -150 104 -240 72 -276 C36 -300 -34 -300 -70 -276 Z';
const COR = 'M-36 -128 C-62 -92 -64 -46 -46 -26 C-20 -14 22 -14 46 -26 C64 -46 60 -92 36 -128 Z';
const O = 4.4;

const naCabeca = (g, fn) => {
  g.save();
  g.translate(3, 4);
  g.scale(0.72, 0.62);
  g.translate(0, 116);
  fn();
  g.restore();
};
const noCorpo = (g, fn) => {
  g.save();
  g.translate(0, -7);
  g.scale(0.6, 0.62);
  g.translate(0, 24);
  fn();
  g.restore();
};
const el = (g, x, y, a, b, f, w = 0) => {
  oval(g, x, y, a, b, f);
  if (w) {
    g.strokeStyle = K;
    g.lineWidth = w;
    g.stroke();
  }
};
const li = (g, d, c = K, w = 3.5) => svg(g, d, null, w, c);
const pa = (g, d, f, w = 0) => svg(g, d, f, w);
const espelho = (g, fn) => {
  fn();
  g.save();
  g.scale(-1, 1);
  fn();
  g.restore();
};
const orelhaLados = (fn) => [-1, 1].map((s) => (g) => naCabeca(g, () => (g.scale(-s, 1), fn(g))));
const dentroDe = (g, d, f, fn) => {
  const p = new Path2D(d);
  g.fillStyle = f;
  g.fill(p);
  g.save();
  g.clip(p);
  fn();
  g.restore();
};
const listra = (g, c) => {
  for (let i = 0; i < 6; i++) li(g, `M-80 ${-112 + i * 18} H80`, c, 7);
};
const botao = (g, x, c, m, y = -186, r = 24) => {
  el(g, x, y, r, r, c, O);
  el(g, x, y, r * 0.64, r * 0.64, m);
  li(g, `M${x - 7} ${y - 7} l14 14 M${x + 7} ${y - 7} l-14 14`, '#f3e6d2', 4);
};

// o rosto muda com o que o boneco está fazendo; `f` descreve a cara de cada um
function rosto(g, f, olho, boca) {
  const [e, d] = f.xs ?? [-34, 38];
  const y = f.y ?? -186;
  naCabeca(g, () => {
    g.translate(f.vira ?? 15, 0);
    [e, d].forEach((x, i) => {
      if (olho === 'piscar') return li(g, `M${x - 20} ${y - 3} Q${x} ${y + 17} ${x + 20} ${y - 3}`, f.risco ?? K, 8);
      f.olho(g, x, i, olho);
      if (olho === 'sono') {
        pa(g, `M${x - 27} ${y - 28} h54 v24 h-54 Z`, f.pele, 0);
        li(g, `M${x - 26} ${y - 4} h52`, K, 7);
      }
      if (olho === 'bravo') li(
        g,
        i ? `M${x - 22} ${y - 24} L${x + 24} ${y - 42}` : `M${x - 24} ${y - 40} L${x + 22} ${y - 24}`,
        f.risco ?? K,
        9
      );
      if (olho === 'medo') li(
        g,
        i ? `M${x - 20} ${y - 40} L${x + 20} ${y - 32}` : `M${x - 20} ${y - 32} L${x + 20} ${y - 40}`,
        f.risco ?? K,
        7
      );
    });
    f.nariz?.(g);
    if (boca === 'grito') {
      pa(g, 'M-18 -146 C-6 -158 22 -158 32 -144 C30 -122 -12 -120 -18 -146 Z', '#4a1226', O);
      pa(g, 'M-6 -130 C4 -140 18 -138 22 -130 C14 -124 2 -124 -6 -130 Z', '#e0566a', 0);
    } else if (boca === 'reta') {
      li(g, 'M-20 -140 Q4 -148 30 -140 M-8 -150 v14 M6 -152 v14 M18 -150 v14', f.risco ?? K, 5);
    } else f.boca?.(g);
  });
}
const ROSTOS = {
  normal: ['normal', 'riso'],
  piscar: ['piscar', 'riso'],
  bravo: ['bravo', 'reta'],
  dor: ['medo', 'grito'],
  sono: ['sono', 'reta'],
  quieto: ['normal', 'reta'],
  grito: ['bravo', 'grito'],
};
const costura = (g, f) => (
  f.boca === null ? null : li(
    g,
    'M-24 -144 C-6 -132 16 -132 32 -146 M-16 -146 l-2 13 M-2 -142 l-1 13 M12 -142 l2 13 M24 -147 l4 12',
    f.risco ?? K,
    5
  )
);
const narizTri = (cor) => (g) => pa(g, 'M-8 -170 L12 -170 L2 -156 Z', cor, 3.4);

// monta as peças de um boneco a partir da descrição
function montar(id, f) {
  const cabeca = (g, costas) =>
    naCabeca(g, () => {
      dentroDe(g, f.cabeca ?? CAB, f.pele, () => {
        if (!costas) f.cara?.(g);
        else f.nuca?.(g);
        g.globalAlpha = 0.75;
        pa(g, 'M-110 -300 L-34 -300 C-84 -230 -76 -150 -20 -100 L-110 -100 Z', f.sombra);
        g.globalAlpha = 1;
      });
      if (costas && f.semCostura !== true) {
        li(g, 'M2 -290 C-10 -240 12 -180 0 -124', f.risco ?? K, 3.6);
        for (const y of [-262, -228, -194, -160]) li(g, `M-12 ${y + 3} l24 -6`, f.risco ?? K, 3.4);
      }
      f.topo?.(g, costas);
    });
  const corpo = (g, costas) =>
    noCorpo(g, () => {
      dentroDe(g, COR, f.roupa, () => {
        if (!costas) f.estampa?.(g);
        else f.estampaCostas?.(g);
        g.globalAlpha = 0.75;
        pa(g, 'M-70 -130 L-14 -130 C-34 -80 -30 -40 -20 0 L-80 0Z', f.roupaSombra);
        g.globalAlpha = 1;
      });
      if (costas) li(g, 'M0 -108 V-32 M-9 -92 l18 -3 M-9 -68 l18 -3 M-9 -44 l18 -3', f.risco ?? '#f4e2bd', 3.4);
      else f.peito?.(g);
      if (f.gola) {
        pa(
          g,
          'M-50 -128 C-24 -112 26 -112 52 -128 C62 -114 58 -102 42 -96 C16 -86 -16 -86 -42 -96 C-60 -104 -60 -116 -50 -128 Z',
          f.gola[0],
          O
        );
        if (!costas) pa(g, 'M22 -96 L48 -100 L56 -52 L44 -58 L36 -48 L26 -54 Z', f.gola[1], O);
      }
    });
  const p = {
    pe: (g) => forma(g, [[-9, -22, 1], [-10, -2], [0, 3], [13, -1], [9, -22, 1]], f.perna),
    corpo: (g) => corpo(g, false),
    costas: (g) => corpo(g, true),
    manga: (g) => risco(g, [[0, 0], [1, 14], [0, 28]], 8, f.manga ?? f.roupaSombra),
    mao: (g) => oval(g, 0, 0, 9.5, 9.5, f.mao ?? f.pele),
    cabeca: (g) => cabeca(g, false),
    nuca: (g) => cabeca(g, true),
  };
  (f.orelhas ?? []).forEach((fn, i) => (p[`orelha${i}`] = fn));
  if (f.rabo) p.rabo = f.rabo;
  for (const [r, [olho, boca]] of Object.entries(ROSTOS)) p[`rosto_${r}`] = (g) => rosto(g, f, olho, boca);
  const [ox, oy] = [(f.xs?.[1] ?? 38) + (f.vira ?? 15), f.y ?? -186];
  boneco(id, p, { orelhas: f.pivos ?? [], olho: [3 + ox * 0.72, 4 + (oy + 116) * 0.62], rabo: f.pivoRabo });
}

const botoes = (cores) => (g, x, i) => botao(g, x, cores[i * 2], cores[i * 2 + 1]);
const orelhaGato = (cor, dentro) => (g) => {
  pa(g, 'M-84 -236 C-96 -290 -92 -330 -82 -340 C-58 -330 -30 -304 -20 -284 Z', cor, O);
  pa(g, 'M-74 -270 C-80 -296 -80 -312 -76 -318 C-62 -310 -48 -298 -40 -288 Z', dentro);
};
const rabo = (fn) => (g) => noCorpo(g, () => fn(g));

montar('breu', {
  pele: '#4a4058',
  sombra: '#2d2438',
  roupa: '#4a4058',
  roupaSombra: '#2d2438',
  perna: '#2d2438',
  mao: '#e9dcc8',
  risco: '#e9dcc8',
  gola: ['#8a5fb3', '#70479a'],
  olho: botoes(['#f0c040', '#ffe07a', '#f0c040', '#ffe07a']),
  nariz: narizTri('#d97b85'),
  boca: (g) => li(g, 'M-14 -146 q8 8 16 -4 q8 12 18 4 M-62 -158 l-34 -6 M-62 -148 l-32 6 M66 -158 l34 -6 M66 -148 l32 6', '#e9dcc8', 4),
  orelhas: orelhaLados(orelhaGato('#4a4058', '#c96a7e')),
  pivos: [[-36, -88], [42, -88]],
  rabo: rabo((g) => {
    li(g, 'M-40 -40 C-110 -30 -120 -90 -100 -130', K, 27);
    li(g, 'M-40 -40 C-110 -30 -120 -90 -100 -130', '#4a4058', 18);
  }),
  pivoRabo: [-24, -30],
});
montar('novelo', {
  pele: '#5a4756',
  sombra: '#3a2c37',
  roupa: '#f0e6d4',
  roupaSombra: '#c9b9a8',
  manga: '#c9b9a8',
  perna: '#3a2c37',
  risco: '#e6d8c4',
  olho: (g, x) => {
    el(g, x, -186, 23, 23, '#f0e6d4', O);
    li(g, `M${x - 8} -194 l16 16 M${x + 8} -194 l-16 16`, '#4a3a48', 5);
  },
  nariz: narizTri('#d99a94'),
  boca: (g) => costura(g, { risco: '#e6d8c4' }),
  orelhas: orelhaLados((g) => pa(g, 'M-84 -236 C-126 -244 -138 -214 -130 -200 C-112 -196 -92 -204 -82 -216 Z', '#5a4756', O)),
  pivos: [[-52, -62], [58, -62]],
  topo: (g, costas) => {
    const la = [[-66, -262], [-36, -286], [0, -296], [38, -286], [68, -262], [-20, -262], [22, -262]];
    if (costas) la.push([-52, -230], [-16, -224], [22, -230], [56, -224]);
    for (const [x, y] of la) el(g, x, y, 30, 29, '#f0e6d4', O);
    for (const [x, y] of la) el(g, x, y, 27, 26, '#f0e6d4');
    li(g, 'M-60 -262 a10 10 0 1 1 14 8 M-12 -286 a10 10 0 1 1 14 8 M34 -270 a10 10 0 1 1 14 8', '#b8a593', 4);
  },
  estampa: (g) => li(
    g,
    'M-34 -98 a10 10 0 1 1 14 8 M4 -84 a10 10 0 1 1 14 8 M-24 -56 a10 10 0 1 1 14 8 M20 -46 a10 10 0 1 1 14 8',
    '#b8a593',
    4
  ),
});
montar('palha', {
  pele: '#e0c890',
  sombra: '#a98c57',
  roupa: '#9a453e',
  roupaSombra: '#5e2830',
  perna: '#46526b',
  mao: '#e8c65a',
  olho: botoes(['#2b2230', '#4d3e57', '#7c2f3c', '#a94a55']),
  nariz: (g) => pa(g, 'M-10 -170 L14 -170 L2 -150 Z', '#d9703a', O),
  boca: (g) => costura(g, {}),
  estampa: (g) => {
    listra(g, '#c9695a');
    li(g, 'M-26 -130 V0 M6 -130 V0 M36 -130 V0', '#5e2830', 6);
  },
  estampaCostas: (g) => listra(g, '#c9695a'),
  topo: (g) => {
    li(g, 'M-84 -236 l-16 34 M-74 -240 l-8 40 M84 -236 l16 34 M74 -240 l8 40', '#e8c65a', 8);
    pa(g, 'M-122 -238 C-60 -262 60 -262 124 -238 C120 -222 60 -230 0 -230 C-60 -230 -118 -222 -122 -238 Z', '#7a5636', O);
    pa(g, 'M-62 -250 C-56 -300 -40 -330 4 -360 C22 -330 56 -300 64 -250 C24 -260 -22 -260 -62 -250 Z', '#7a5636', O);
    li(g, 'M-60 -262 C-20 -272 24 -272 62 -262', '#a83f3a', 13);
    li(g, 'M8 -330 l18 12 M14 -340 l-6 22', K, 4);
  },
});
const tranca = (g) => {
  for (const [x, y] of [[-98, -224], [-108, -194], [-104, -162]]) el(g, x, y, 22, 22, '#9a4a40', O);
  pa(g, 'M-118 -144 l28 4 l-4 14 l-26 -4 Z', '#e8b64c', O);
  li(g, 'M-108 -128 l-8 22 M-100 -126 l0 24 M-94 -128 l8 20', '#9a4a40', 7);
};
montar('lilica', {
  pele: '#efcfae',
  sombra: '#cf9f83',
  roupa: '#d86f8a',
  roupaSombra: '#a54a68',
  perna: '#f0e6d4',
  olho: botoes(['#2b2230', '#46617e', '#2b2230', '#46617e']),
  nariz: (g) => {
    el(g, -62, -156, 12, 8, '#e0847c');
    el(g, 66, -156, 12, 8, '#e0847c');
  },
  boca: (g) => li(g, 'M-14 -146 C-4 -136 12 -136 20 -146 M-4 -143 l0 9 M9 -143 l1 9', K, 4),
  orelhas: orelhaLados(tranca),
  pivos: [[-58, -66], [64, -66]],
  peito: (g) => pa(g, 'M-44 -118 C-20 -92 20 -92 44 -118 L34 -128 H-34 Z', '#f6e6cd', O),
  topo: (g, costas) => {
    const d = costas
      ?
        'M-92 -190 C-110 -282 -60 -318 2 -314 C64 -318 112 -282 94 -190 C96 -146 60 -120 34 -130 C20 -150 -20 -150 -36 -130 '
          + 'C-70 -118 -98 -146 -92 -190 Z'
      :
        'M-90 -204 C-108 -280 -60 -318 2 -314 C64 -318 110 -280 92 -204 C84 -236 66 -254 40 -262 C20 -246 -14 -236 -44 -240 '
          + 'C-66 -238 -82 -224 -90 -204 Z';
    pa(g, d, '#9a4a40', O);
    li(g, 'M-70 -250 C-50 -286 -20 -300 0 -302 M-40 -250 C-20 -272 10 -290 30 -292 M56 -256 C60 -272 54 -286 44 -294', '#c2685a', 5);
  },
  semCostura: true,
});
const gomos = (g) => li(g, 'M-46 -300 C-66 -240 -62 -160 -40 -110 M0 -300 V-110 M46 -300 C66 -240 62 -160 40 -110', '#b4561f', 6);
montar('moranga', {
  pele: '#e58a2f',
  sombra: '#b4561f',
  roupa: '#4b5d3a',
  roupaSombra: '#2f3f2b',
  perna: '#2f3f2b',
  gola: ['#7a9a4c', '#567236'],
  cara: gomos,
  nuca: gomos,
  semCostura: true,
  olho: (g, x) => {
    pa(g, `M${x - 23} -168 L${x} -214 L${x + 24} -168 Z`, K);
    el(g, x + 1, -180, 6, 9, '#ffdf6a');
  },
  boca: (g) => pa(g, 'M-50 -150 L-32 -140 L-22 -150 L-8 -138 L4 -148 L18 -138 L30 -150 L40 -140 L56 -150 C40 -118 -34 -118 -50 -150 Z', K),
  topo: (g) => {
    pa(g, 'M-14 -282 C-10 -310 -20 -326 -34 -330 L-18 -346 C4 -336 14 -312 16 -282 Z', '#6d8a45', O);
    pa(g, 'M14 -292 C40 -326 76 -318 84 -300 C60 -290 34 -282 14 -286 Z', '#6d8a45', O);
    li(g, 'M22 -292 C42 -304 58 -306 72 -302', K, 3.5);
  },
});
montar('pio', {
  pele: '#8a6c58',
  sombra: '#5e463e',
  roupa: '#8a6c58',
  roupaSombra: '#5e463e',
  perna: '#e0a03c',
  mao: '#5e463e',
  cara: (g) => {
    el(g, -20, -190, 46, 48, '#ecd9b8');
    el(g, 52, -190, 44, 48, '#ecd9b8');
  },
  olho: (g, x) => {
    el(g, x, -188, 31, 31, '#e8b64c', O);
    botao(g, x, '#2b2230', '#4d3e57', -188, 17);
  },
  nariz: (g) => pa(g, 'M-14 -168 L18 -168 L2 -138 Z', '#e0a03c', O),
  boca: null,
  orelhas: orelhaLados((g) => pa(g, 'M-80 -248 L-98 -322 L-30 -284 Z', '#8a6c58', O)),
  pivos: [[-36, -86], [42, -86]],
  estampa: (g) => {
    el(g, 0, -66, 38, 56, '#ecd9b8');
    li(g, 'M-20 -92 q7 9 14 0 q7 9 14 0 M-26 -72 q7 9 14 0 q7 9 14 0 q7 9 14 0 M-18 -52 q7 9 14 0 q7 9 14 0', '#8a6c58', 4);
  },
});
const capuz = 'M-98 -196 C-108 -262 -64 -300 0 -300 C66 -300 112 -262 100 -196 C92 -150 84 -132 62 -122 C78 -150 84 -196 72 -222 C52 '
  + '-252 -48 -252 -70 -222 C-84 -196 -76 -150 -60 -122 C-82 -132 -92 -150 -98 -196 Z';
montar('rubi', {
  pele: '#fbeee0',
  sombra: '#d6b8b0',
  roupa: '#c22c36',
  roupaSombra: '#7d1826',
  perna: '#fbeee0',
  olho: botoes(['#7c2f3c', '#c2445a', '#2b2230', '#4d3e57']),
  nariz: narizTri('#d9707a'),
  boca: (g) => costura(g, {}),
  orelhas: [
    (g) =>
      naCabeca(g, () => {
        pa(g, 'M-56 -262 C-86 -340 -66 -386 -48 -384 C-26 -376 -18 -310 -20 -272 Z', '#fbeee0', O);
        pa(g, 'M-48 -284 C-66 -330 -58 -362 -50 -366 C-36 -352 -30 -310 -32 -280 Z', '#e08f8a');
      }),
    (g) => naCabeca(
      g,
      () => pa(g, 'M22 -272 C22 -320 36 -366 60 -366 L98 -338 C96 -324 74 -330 70 -322 C74 -300 70 -276 60 -262 Z', '#fbeee0', O)
    ),
  ],
  pivos: [[-24, -92], [34, -92]],
  peito: (g) => {
    pa(g, 'M-14 -122 L14 -122 L6 -104 L-6 -104 Z', '#f0b94a', O);
    li(g, 'M0 -102 V-24', '#7d1826', 5);
  },
  topo: (g, costas) => {
    if (costas) {
      pa(
        g,
        'M-98 -196 C-108 -262 -64 -300 0 -300 C66 -300 112 -262 100 -196 C96 -140 60 -112 0 -112 C-60 -112 -94 -140 -98 -196 Z',
        '#c22c36',
        O
      );
      li(g, 'M0 -298 C-8 -240 8 -180 0 -116 M-12 -250 l24 -5 M-12 -200 l24 -5 M-12 -150 l24 -5', '#7d1826', 4);
    } else pa(g, capuz, '#d8343c', O);
  },
  semCostura: true,
});
const estrela = (g, x, y) => {
  g.save();
  g.translate(x, y);
  pa(g, 'M0 -11 L3 -3 L11 -3 L5 3 L7 11 L0 6 L-7 11 L-5 3 L-11 -3 L-3 -3 Z', '#ffdf6a');
  g.restore();
};
const estrelas = (g) => [[-28, -96], [26, -84], [-22, -50], [22, -44]].forEach(([x, y]) => estrela(g, x, y));
const orelhao = (g) => {
  pa(g, 'M-84 -248 C-150 -272 -160 -170 -124 -146 C-102 -140 -88 -160 -84 -180 Z', '#6f8fb0', O);
  pa(g, 'M-96 -232 C-134 -240 -138 -182 -118 -166 C-106 -166 -98 -180 -94 -192 Z', '#c98f9c');
};
montar('astro', {
  pele: '#789bbd',
  sombra: '#455d85',
  roupa: '#33406b',
  roupaSombra: '#222a4c',
  perna: '#455d85',
  olho: botoes(['#2b2230', '#4d3e57', '#e8b64c', '#ffe07a']),
  nariz: (g) => {
    pa(g, 'M-14 -178 C-16 -150 -20 -128 -14 -104 C-8 -88 14 -90 12 -104 C10 -112 2 -108 4 -120 C6 -140 16 -156 18 -178 Z', '#789bbd', O);
    li(g, 'M-14 -154 h16 M-15 -138 h14 M-14 -122 h12', K, 3.5);
  },
  boca: null,
  orelhas: orelhaLados(orelhao),
  pivos: [[-58, -60], [64, -60]],
  estampa: estrelas,
  estampaCostas: estrelas,
  topo: (g) => {
    pa(g, 'M-50 -278 C-40 -320 -10 -352 40 -366 C34 -340 48 -300 54 -276 C20 -290 -20 -290 -50 -278 Z', '#33406b', O);
    el(g, 42, -366, 11, 11, '#ffdf6a', O);
  },
});
