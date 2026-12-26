// Bonecos de papel: junta as partes do personagem e dos bichos e anima girando cada uma.
import { ARMACAO } from './arte/bichos.js';
import { ITENS } from '../../nucleo/dados/itens.js';

const { sin, cos, PI, abs, max, min } = Math;

// v: { x, y, z, a, mexe (0..1), fase, golpe (0..1 ou -1), tiro, dor, dorme, morto, cor, mao, corpo, fala }
export function desenharGente(f, v) {
  const { x, y, z } = v;
  const lado = abs(cos(v.a)) > 0.45; const vira = cos(v.a) < 0; const costas = !lado && sin(v.a) < 0;
  const anda = sin(v.fase) * v.mexe; const pulo = abs(sin(v.fase)) * v.mexe * 0.06;
  const resp = sin(v.t * 2.4 + x) * 0.012;
  const branco = v.dor > 0 ? 0.7 : 0;
  const op = (o) => ({ vira, branco, brilho: v.brilho ?? 0, ...o });
  const s = vira ? -1 : 1;
  if (v.dorme) {
    f.por(`tronco${v.cor}`, x, y, z, op({ rot: PI / 2, ox: 0.1, oy: 0.3, camada: 1 }));
    f.por('cabecaD', x, y, z, op({ rot: PI / 2 - 0.2, ox: -0.45, oy: 0.36 + resp * 2, camada: 2 }));
    return;
  }
  const inclina = lado ? -s * 0.08 * v.mexe : 0;
  const quadril = 0.46 + pulo;
  f.por('perna', x, y, z, op({ ox: lado ? -0.03 : -0.13, oy: quadril, rot: lado ? anda * 0.75 : 0, ey: lado ? 1 : 1 - max(0, anda) * 0.3, camada: -1 }));
  f.por('perna', x, y, z, op({ ox: lado ? 0.03 : 0.13, oy: quadril, rot: lado ? -anda * 0.75 : 0, ey: lado ? 1 : 1 + min(0, anda) * 0.3, camada: -2 }));
  f.por(`tronco${v.cor}`, x, y, z, op({ oy: 0.42 + pulo, rot: inclina, camada: costas ? 3 : 1, ey: 1 + resp }));
  if (v.corpo) f.por(`i_${v.corpo}`, x, y, z, op({ oy: 0.44 + pulo, esc: 1.06, rot: inclina, camada: costas ? 3.4 : 1.6 }));
  if (v.mochila) f.por('i_mochila', x, y, z, op({ oy: 0.5 + pulo, ox: lado ? -s * 0.26 : 0, esc: 0.95, camada: costas ? 4 : lado ? 0 : -3 }));
  const ombro = 1.0 + pulo;
  // braço de trás
  f.por(`braco${v.cor}`, x, y, z, op({ ox: lado ? 0.04 * s : -0.27 * s, oy: ombro, rot: lado ? -anda * 0.8 : -0.16 * s - anda * 0.3, camada: lado ? -1 : costas ? 2 : 1.4 }));
  // braço da arma: 0 parado, sobe e desce no golpe
  let rot = lado ? anda * 0.8 : 0.16 * s + anda * 0.3;
  if (v.mao) rot = s * 0.75 + anda * 0.12;
  if (v.golpe >= 0) { const g = v.golpe; rot = s * (g < 0.3 ? 0.8 + g * 6 : 2.6 - (g - 0.3) * 3.4); }
  const bx = lado ? -0.02 * s : 0.27 * s;
  const cam = costas ? -1.6 : 3;
  if (v.mao) {
    const arma = ITENS[v.mao]?.mao;
    const mx = bx + sin(rot) * 0.4; const my = ombro - cos(rot) * 0.4;
    const giro = arma?.tiro ? 0 : rot - s * (v.golpe >= 0 ? 1.5 : 1.15);
    f.por(`i_${v.mao}`, x, y, z, op({ ox: mx, oy: my - (arma?.tiro === 'flecha' ? 0.32 : arma?.tiro ? 0.12 : 0.06), rot: giro, esc: arma?.alcance ? 1.75 : arma?.tiro ? 1 : 1.35, camada: cam - 0.5, brilho: v.mao === 'tocha' ? 0.6 : 0 }));
  }
  f.por(`braco${v.cor}`, x, y, z, op({ ox: bx, oy: ombro, rot, camada: cam }));
  const cabeca = v.dor > 0 ? 'cabecaD' : lado ? 'cabecaL' : costas ? 'cabecaC' : v.t % 4.1 < 0.12 ? 'cabecaD' : 'cabecaF';
  f.por(cabeca, x, y, z, op({ oy: 0.98 + pulo * 1.4 + resp, rot: inclina * 1.5 + (lado ? 0 : anda * 0.05), camada: 2.2 }));
}

// v: { tipo, virou, x, y, z, a, mexe, fase, prepara (0..1), golpe (0..1 ou -1), dor, vira (tremor antes de virar) }
export function desenharBicho(f, v) {
  const n = v.virou ? 'N' : '';
  const arm = ARMACAO[v.tipo + n];
  const nome = (p) => `${v.tipo}_${p}${n}`;
  const vira = cos(v.a) < 0; const s = vira ? -1 : 1;
  const passo = sin(v.fase) * v.mexe;
  const pula = arm.pula ? abs(sin(v.fase * 0.5)) * v.mexe * arm.pula : abs(sin(v.fase)) * v.mexe * 0.04;
  const treme = v.vira > 0 ? sin(v.t * 60) * 0.05 * v.vira : 0;
  const recuo = v.prepara > 0 ? v.prepara : 0;
  const bote = v.golpe >= 0 ? sin(v.golpe * PI) : 0;
  const x = v.x + treme; const { y, z } = v;
  const branco = v.dor > 0 ? 0.75 : 0;
  const incl = arm.pula ? -s * cos(v.fase * 0.5) * v.mexe * 0.28 * -1 : passo * 0.03;
  const amassa = 1 - recuo * 0.12 + sin(v.t * 2 + v.x) * 0.015;
  const op = (o) => ({ vira, branco, brilho: v.brilho ?? 0, ...o });
  arm.pernas.forEach(([px, py], i) => {
    const r = arm.pula ? -s * 0.7 * abs(sin(v.fase * 0.5)) * v.mexe : sin(v.fase + (i % 2 ? PI : 0) + (i > 1 ? PI / 2 : 0)) * v.mexe * 0.6;
    f.por(nome('perna'), x, y, z, op({ ox: px * s, oy: py + pula, rot: r, camada: i % 2 ? -1.5 : arm.pula ? 2.5 : -0.5 }));
  });
  f.por(nome('corpo'), x, y, z, op({ ox: (bote * 0.15 - recuo * 0.1) * s, oy: arm.alto + pula, rot: incl, ey: amassa, camada: 0.5 }));
  const [cx, cy] = arm.cabeca;
  const come = !v.virou && !v.mexe && sin(v.t * 0.5 + v.x * 3) > 0.55 ? 0.45 : 0; // de dia, para e pasta
  f.por(nome('cabeca'), x, y, z, op({ ox: (cx + bote * 0.35 - recuo * 0.16) * s, oy: (cy + pula - (come ? cy * 0.25 : 0)) * (1 - recuo * 0.05), rot: s * (recuo * 0.4 - bote * 0.35 - come) + incl * 0.5 + sin(v.t * 1.7 + v.z) * 0.03, camada: 1.8 }));
}
