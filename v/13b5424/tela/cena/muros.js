// Parede de casa caída montada no chão do mundo: caixas com espessura, do meio de cada bloco até o vizinho, com as faces que a
// câmera vê, o tampo e o nanquim só nas quinas. Assim a parede é contínua, fecha o canto e continua certa quando a câmera gira.
import { DIRS } from './cercas.js';
import { casaEm, passoDaCasa, alturaAgora } from './casas.js';
import { PX } from './arte/atlas.js';
import { BRANCO, NADA, EMITE, CONTORNO_MIRA } from './pintor.js';
import { FOLHA } from './arte/desenhos/muros.js';

export const PANO = { meia: 0.19 }; // `meia`: metade da espessura
export const TRACO = 0.075;
const SOL = [-0.72, -0.5]; // para onde a sombra do dia cai: a face virada para cá é a escura

// As caixas de um bloco, cada uma { x0, z0, x1, z1, alto, faces: [{ k, de }] }, e `poste` na do meio. `k` é o lado em
// DIRS e `de`, a altura onde a face começa a aparecer. `viz` é a altura do que há em cada lado: null não tem braço, 0 tem e acaba na
// beira do bloco
export function caixas(x, z, alto, viz, meia = PANO.meia) {
  const cx = x + 0.5;
  const cz = z + 0.5;
  const soltas = [0, 1, 2, 3].filter((k) => viz[k] === null).map((k) => ({ k, de: 0 }));
  const lista = [{ x0: cx - meia, z0: cz - meia, x1: cx + meia, z1: cz + meia, alto, poste: true, faces: soltas }];
  viz.forEach((v, k) => {
    if (v === null) return;
    const [dx, dz] = DIRS[k];
    const lado = [(k + 1) & 3, (k + 3) & 3].map((q) => ({ k: q, de: 0 }));
    lista.push({
      x0: dx ? Math.min(cx + dx * meia, cx + dx * 0.5) : cx - meia,
      x1: dx ? Math.max(cx + dx * meia, cx + dx * 0.5) : cx + meia,
      z0: dz ? Math.min(cz + dz * meia, cz + dz * 0.5) : cz - meia,
      z1: dz ? Math.max(cz + dz * meia, cz + dz * 0.5) : cz + meia,
      alto,
      // a parede vizinha é mais baixa: aparece o degrau
      faces: v < alto - 0.004 ? [...lado, { k, de: v }] : lado,
    });
  });
  return lista;
}

// um pedaço da folha de pano, em blocos a partir do canto dela
export const pedaco = (r, x, y, w, h) => ({
  u: r.u + ((r.ax + x * PX) / r.w) * r.du,
  v: r.v + ((r.ay - y * PX) / r.h) * r.dv,
  du: ((w * PX) / r.w) * r.du,
  dv: ((h * PX) / r.h) * r.dv,
});
export const volta = (v, n) => ((v % n) + n) % n;

export function desenharMuro(pintor, m) {
  const J = pintor.J;
  const t = J.terreno;
  const { x, z } = m;
  // a casa se refaz quando a quantidade de chunks muda
  if (m.chunks !== t.chunks.size) {
    m.chunks = t.chunks.size;
    m.casa = casaEm(t, x, z);
    m.bloco = m.casa.blocos.get(`${x},${z}`);
  }
  if (!m.bloco) return;
  passoDaCasa(m.casa, J.camera, pintor.quem, J.t);
  const alto = alturaAgora(m.bloco);
  const viz = m.bloco.viz.map((o) => (o ? alturaAgora(o) : null));
  montarMuro(pintor, { x, z, alto, viz, cheio: m.bloco.alto, folha: `muro.pano${m.casa.pano}`, ...PANO });
}

// Um bloco de muro de qualquer material. `folha`: o desenho de onde saem as faces e o tampo (medidas de FOLHA); `cheio`: a altura
// sem baixar; `afunda`: ao baixar, o alto do desenho desce junto, em vez de ser cortado. `op` é a dos recortes: av, tint, add,
// flags, sombra e mira
export function montarMuro(pintor, { x, z, alto, viz, cheio, folha, meia, afunda = false }, op = {}) {
  const reta = (uz) => viz[uz] === null && viz[uz + 2] === null && viz.some((v) => v !== null);
  montarCaixas(pintor, caixas(x, z, alto, viz, meia), {
    x: x + 0.5,
    z: z + 0.5,
    cheio,
    folha,
    afunda,
    quina: (c, f, p) => quina(c, f, p, viz, x, z, meia),
    corre: (c, ux, uz) => !(c.poste ? reta(uz) : ux !== (c.x1 - c.x0 < 2 * meia - 0.01 ? 1 : 0)),
  }, op);
}
// na parede fina que segue reta (`segue`), o traço comprido acaba rente à vizinha
const sobraDe = (c, f) => (c.segue && f.k % 2 === (c.x1 - c.x0 > c.z1 - c.z0 ? 1 : 0) ? c.segue.map((s) => (s ? 0 : 1)) : [1, 1]);
// `quina(caixa, face, ponto)`: de que altura para cima o canto leva traço; `corre(caixa, ux, uz)`: a sombra corre nessa direção?
export function montarCaixas(pintor, lista, { x, z, cheio, folha, afunda = false, quina, corre: sombraEm }, op = {}) {
  const J = pintor.J;
  const av = op.av ?? J.avesso(x, z);
  const r = J.atlas.pega(folha, av);
  const tinta = J.atlas.pega('muro.tinta', av);
  if (!r || !tinta) return;
  const cor = op.tint ?? BRANCO;
  const add = op.add ?? NADA;
  const flags = op.flags ?? 0;
  const { R, F, seno } = J.camera;
  const naTela = (dx, dz) => [dx * R.x + dz * R.z, (dx * F.x + dz * F.z) * seno];
  const nanquim = pedaco(tinta, 0.4, 0.6, 0.2, 0.2);
  for (const c of lista) {
    const mx = (c.x0 + c.x1) / 2;
    const mz = (c.z0 + c.z1) / 2;
    const chave = op.chave ?? pintor.chave(mx, mz);
    const poe = (rec, U, V, O, luz, extra, mira = false) => pintor.recorte(
      chave + extra, av, rec, mx, 0, mz, U, V, O,
      [cor[0] * luz[0], cor[1] * luz[1], cor[2] * luz[2], cor[3]], mira ? CONTORNO_MIRA : add, 0, 0, mira ? flags | EMITE : flags
    );
    // traço de `a` até `b`, pontos na tela a partir do pé da caixa
    // `sobra`: quanto passa de cada ponta, para as quinas fecharem
    const traco = (a, b, extra, sobra = [1, 1]) => {
      const d = [b[0] - a[0], b[1] - a[1]];
      const n = Math.hypot(...d);
      if (n < 0.01) return;
      const u = [(d[0] / n) * TRACO, (d[1] / n) * TRACO];
      const [s0, s1] = [sobra[0] / 2, (sobra[0] + sobra[1]) / 2];
      const O = [a[0] - u[0] * s0 + u[1] / 2, a[1] - u[1] * s0 - u[0] / 2];
      poe(nanquim, [d[0] + u[0] * s1, d[1] + u[1] * s1], [-u[1], u[0]], O, BRANCO, extra, op.mira);
    };
    const canto = (px, pz, y) => {
      const p = naTela(px - mx, pz - mz);
      return [p[0], p[1] + y];
    };
    const aresta = c.faces.map(({ k, de }) => {
      const [dx, dz] = DIRS[k];
      const a = dx ? [dx > 0 ? c.x1 : c.x0, c.z0] : [c.x0, dz > 0 ? c.z1 : c.z0];
      const b = dx ? [a[0], c.z1] : [c.x1, a[1]];
      return { k, de, a, b, frente: -(dx * F.x + dz * F.z) };
    });
    // as faces viradas para a câmera, da mais de lado para a mais de frente
    for (const f of aresta.filter((q) => q.frente > 0.02).sort((p, q) => p.frente - q.frente)) {
      const [dx, dz] = DIRS[f.k];
      const A = canto(...f.a, c.alto);
      const B = canto(...f.b, c.alto);
      const h = c.alto - f.de;
      const larg = Math.hypot(f.b[0] - f.a[0], f.b[1] - f.a[1]);
      const corre = volta(dx ? f.a[1] : f.a[0], FOLHA.largo);
      const luz = 0.86 - 0.14 * Math.sign(dx * SOL[0] + dz * SOL[1]) * Math.min(1, Math.abs(dx * SOL[0] + dz * SOL[1]) * 1.6);
      const rec = pedaco(r, FOLHA.folga + corre, FOLHA.folga + (afunda ? cheio : c.alto), larg, h);
      poe(rec, [B[0] - A[0], B[1] - A[1]], [0, -h], A, [luz, luz, luz], 0);
      if (!f.de) traco(canto(...f.a, 0), canto(...f.b, 0), 0.0001, sobraDe(c, f));
      // a quina em pé só onde a parede acaba ou dobra: ali outra face desta caixa ou o vazio
      for (const p of [f.a, f.b]) {
        const de = quina(c, f, p);
        if (de < c.alto) traco(canto(...p, de), canto(...p, c.alto), 0.0002);
      }
    }
    // o tampo, mais claro: é ele que mostra a espessura
    const a = canto(c.x0, c.z0, c.alto);
    const b = canto(c.x1, c.z0, c.alto);
    const d = canto(c.x0, c.z1, c.alto);
    poe(
      pedaco(r, FOLHA.folga + volta(c.x0, FOLHA.largo), FOLHA.tampo + (c.z1 - c.z0), c.x1 - c.x0, c.z1 - c.z0),
      [b[0] - a[0], b[1] - a[1]], [d[0] - a[0], d[1] - a[1]], a, [1.16, 1.14, 1.08], 0.0003
    );
    for (const f of aresta) traco(canto(...f.a, c.alto), canto(...f.b, c.alto), 0.0004, sobraDe(c, f));
    if (op.sombra === 0) continue;
    // a sombra no chão é a da parede inteira, mesmo com ela baixa: abrir a casa não muda a luz. Corre na direção da parede; no
    // canto, nas duas
    for (const [ux, uz] of [[1, 0], [0, 1]]) {
      if (!sombraEm(c, ux, uz)) continue;
      const larg = ux ? c.x1 - c.x0 : c.z1 - c.z0;
      pintor.todasSombras(av, nanquim, mx, mz, [larg + 0.02, 0], [0, -cheio], [-larg / 2 - 0.01, cheio], 1, 1, [ux, uz]);
    }
  }
}

// de que altura para cima este canto da face é uma quina de verdade; a altura toda se é só a emenda com a caixa do lado
function quina(c, f, [px, pz], viz, x, z, meia) {
  if (f.de) return f.de;
  const emZ = DIRS[f.k][0] !== 0; // a face corre em z
  const v = emZ ? pz - z - 0.5 : px - x - 0.5;
  const lado = emZ ? (v > 0 ? 1 : 3) : v > 0 ? 0 : 2;
  // na beira do bloco: só o pedaço acima do vizinho
  if (Math.abs(v) > meia + 0.01) return viz[lado];
  // no miolo, o poste emenda com o braço do lado, e o braço com o poste, se ele também mostra esta face
  return (c.poste ? viz[lado] !== null : viz[f.k] === null) ? c.alto : 0;
}
