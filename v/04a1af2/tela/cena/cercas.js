// Cerca e portões montados no chão do mundo: estacas em pé ligadas por travessas, na direção de verdade. Assim a cerca se liga nas
// vizinhas, faz canto, T e cruz, e continua certa quando a câmera gira.
import { PECAS } from '../../nucleo/dados/itens.js';
import { BRANCO, NADA } from './pintor.js';

export const DIRS = [[1, 0], [0, 1], [-1, 0], [0, -1]];
// o que se junta com cerca
export const LIGA = new Set(['cerca', 'portao', 'portaoReforcado', 'muroPedra', 'muroCidade', 'torreCidade', 'portaoCidade']);
// o que se monta por partes: isso e tudo o que é de casa (parede, telhado, cama, escada)
export const daCasa = (tipo) => !!(PECAS[tipo].beira || PECAS[tipo].teto) || tipo === 'cama' || tipo === 'escada';
export const MONTADA = new Set([...LIGA, ...Object.keys(PECAS).filter(daCasa)]);

// para onde a cerca estende os braços (índices de DIRS). `liga(x, z)` diz se há com o que juntar; `g` é a direção que a pessoa
// escolheu, ou nada. Sozinha, segue a escolha; na ponta de uma fila continua reta, ou vira para o lado escolhido
export function bracos(liga, x, z, g) {
  const viz = [0, 1, 2, 3].filter((k) => liga(x + DIRS[k][0], z + DIRS[k][1]));
  if (viz.length > 1) return viz;
  if (!viz.length) return [(g ?? 0) & 3, ((g ?? 0) + 2) & 3];
  return [viz[0], g !== undefined && g !== null && g !== viz[0] ? g : (viz[0] + 2) & 3];
}
// 0: a fila do portão corre em x; 1: em z. Sem escolha, ele acompanha as cercas dos lados
export function eixoDoPortao(liga, p) {
  if (PECAS[p.tipo].gira || (p.g !== undefined && p.g !== null)) return (p.g ?? 0) & 1;
  const x = liga(p.x + 1, p.z) || liga(p.x - 1, p.z);
  return !x && (liga(p.x, p.z + 1) || liga(p.x, p.z - 1)) ? 1 : 0;
}

export function ligador(c) {
  const o = c.obraLiga;
  return (x, z) => (o && o.x === x && o.z === z) || LIGA.has(c.terreno.celas.get(`${x},${z}`)?.tipo);
}

// travessa de (x0, z0) a (x1, z1), a `y` do chão, sempre atrás das estacas que ela liga
function travessa(pintor, nome, x0, z0, x1, z1, y, grossa, op) {
  const J = pintor.J;
  const av = op.av ?? J.avesso(x0, z0);
  const r = J.atlas.pega(nome, av);
  if (!r) return;
  const { R, Up } = J.camera;
  const dx = x1 - x0;
  const dz = z1 - z0;
  const U = [(dx * R.x + dz * R.z) * 1.08, (dx * Up.x + dz * Up.z) * 1.08];
  const n = Math.hypot(...U) || 1;
  let V = [(-U[1] / n) * grossa, (U[0] / n) * grossa];
  if (V[1] > 0) V = [-V[0], -V[1]];
  const O = [-V[0] / 2 - U[0] * 0.035, -V[1] / 2 - U[1] * 0.035];
  const chave = Math.min(pintor.chave(x0, z0), pintor.chave(x1, z1)) - 0.01;
  pintor.recorte(chave, av, r, x0, y, z0, U, V, O, op.tint ?? BRANCO, op.add ?? NADA, 0, 0, op.flags ?? 0);
}

function cerca(pintor, p, liga, op) {
  const x = p.x + 0.5;
  const z = p.z + 0.5;
  const estaca = (i, a, b) => pintor.sprite(`c_cerca.e${(p.x * 7 + p.z * 13 + i * 5) & 3}`, a, b, { sombra: 1, ...op });
  estaca(0, x, z);
  for (const k of bracos(liga, p.x, p.z, p.g)) {
    const [dx, dz] = DIRS[k];
    for (const y of [0.24, 0.55]) travessa(pintor, 'c_cerca.trave', x, z, x + dx * 0.5, z + dz * 0.5, y, 0.13, op);
    estaca(k + 1, x + dx * 0.335, z + dz * 0.335);
  }
}

function portao(pintor, p, liga, op) {
  const forte = p.tipo === 'portaoReforcado';
  const larga = PECAS[p.tipo].w;
  const eixo = eixoDoPortao(liga, p);
  const [ux, uz] = eixo ? [0, 1] : [1, 0];
  const cx = p.x + (eixo ? 0.5 : larga / 2);
  const cz = p.z + (eixo ? larga / 2 : 0.5);
  const meia = larga / 2 - (forte ? 0.12 : 0.08);
  const nome = `c_${p.tipo}`;
  const vao = forte ? 0.29 : 0.21;
  const n = Math.round((meia - 0.06) / vao);
  for (const s of [-1, 1]) {
    const bx = cx + ux * meia * s;
    const bz = cz + uz * meia * s;
    pintor.sprite(`${nome}.poste`, bx, bz, { sombra: 1, ...op });
    // fechada, a folha vai do poste ao meio; aberta, sai para o lado
    const [fx, fz] = p.aberto ? [uz, ux] : [-ux * s, -uz * s];
    const fim = p.aberto ? n * vao : meia;
    for (const y of forte ? [0.3, 0.85] : [0.22, 0.6])
      travessa(pintor, `${nome}.trave`, bx, bz, bx + fx * fim, bz + fz * fim, y, forte ? 0.17 : 0.12, op);
    for (let i = 1; i <= n; i++)
      pintor.sprite(`${nome}.tabua`, bx + fx * (i - 0.35) * vao, bz + fz * (i - 0.35) * vao, { sombra: 1, ...op });
  }
}

export function desenharCerca(pintor, p, op = {}) {
  const liga = ligador(pintor.J);
  (p.tipo === 'cerca' ? cerca : portao)(pintor, p, liga, op);
}
