// Os Pontinhos ainda soltos: um por pessoa, de surpresa, na hora e no lugar de cada tipo. Não são salvos. Quem tem na bolsa o que ele
// quer o atrai; quando a hora passa, ou ninguém fica por perto, ele se desfia e some.
import { diaDe, faseDe } from '../dados/regras.js';
import { PECAS } from '../dados/itens.js';
import { PONTINHO, PONTINHOS, SOLTO } from '../dados/pontinhos.js';
import { camadaDe } from '../andares.js';
import { contar } from '../bolsa.js';
import { chaveDe } from '../terreno.js';
import { noCaminho } from './rota.js';
import { quantos } from './vida.js';

export const temOQueQuer = (j, tipo) => Object.entries(PONTINHOS[tipo].quer).every(([i, n]) => contar([...j.bolsa, j.mao], i) >= n);
export const ondeSolto = (s, t) => noCaminho(s.r, s.e > s.s ? (t - s.s) / (s.e - s.s) : 1);

// a hora dele: `fase` do dia, se tiver, e só a partir do dia `desde`
const naHora = (m, tipo) => {
  const { fase, desde = 1 } = PONTINHOS[tipo].aparece;
  return (!fase || faseDe(m.tempo) === fase) && diaDe(m.tempo) >= desde;
};
// é hora e lugar deste tipo, para esta pessoa? Devolve o ponto em volta do qual ele aparece, ou null
function lugarDe(m, j, tipo) {
  const { bioma, perto, caverna } = PONTINHOS[tipo].aparece;
  if (!naHora(m, tipo) || camadaDe(j.z) !== (caverna ? 'caverna' : 0)) return null;
  if (bioma && m.terreno.bioma(j.x, j.z) !== bioma) return null;
  if (!perto) return j;
  for (let z = Math.floor(j.z) - perto; z <= j.z + perto; z++)
    for (let x = Math.floor(j.x) - perto; x <= j.x + perto; x++) {
      const p = m.terreno.celas.get(`${x},${z}`);
      if (p && !p.vila && PECAS[p.tipo].colhe) return { x: p.x + 1, z: p.z + 1 };
    }
  return null;
}
const livre = (m, x, z) => m.terreno.chunks.has(chaveDe(x, z)) && !m.terreno.solido(x, z, 0.25, m.tempo);
function nascer(m, j) {
  const tipos = Object.keys(PONTINHOS).map((tipo) => [tipo, lugarDe(m, j, tipo)]).filter(([, l]) => l);
  if (!tipos.length) return;
  const [tipo, l] = tipos[Math.floor(m.sorte() * tipos.length)];
  const { perto, caverna } = PONTINHOS[tipo].aparece;
  const [de, ate] = perto || caverna ? [2, 6] : SOLTO.nasce;
  for (let k = 0; k < 8; k++) {
    const a = m.sorte() * Math.PI * 2;
    const d = de + m.sorte() * (ate - de);
    const [x, z] = [l.x + Math.cos(a) * d, l.z + Math.sin(a) * d];
    if (!livre(m, x, z) || (caverna && !m.terreno.ve(j, { x, z }, m.tempo))) continue; // na galeria, só onde dá para vê-lo
    const s = { id: `ts${m.prox++}`, tipo, de: j.id, r: [[x, z]], s: m.tempo, e: m.tempo, muda: m.tempo + 1 };
    m.soltinhos.set(s.id, s);
    m.evento('pontinhoSurgiu', x, z, { p: s.id, tipo, para: j.id });
    return;
  }
}
// anda em linha reta até onde dá
function irAte(m, s, de, x, z) {
  const d = Math.hypot(x - de.x, z - de.z);
  let q = 0;
  for (let k = 0.4; k <= d; k += 0.4) {
    if (!livre(m, de.x + ((x - de.x) * k) / d, de.z + ((z - de.z) * k) / d)) break;
    q = k / d;
  }
  if (q * d < 0.4) return;
  const c = (v) => Math.round(v * 100) / 100;
  s.r = [[c(de.x), c(de.z)], [c(de.x + (x - de.x) * q), c(de.z + (z - de.z) * q)]];
  s.s = m.tempo;
  s.e = m.tempo + (q * d) / SOLTO.vel;
}
export function sumirSolto(m, s, t = 'pontinhoSumiu') {
  const { x, z } = ondeSolto(s, m.tempo);
  m.soltinhos.delete(s.id);
  m.semSolto.set(s.de, m.tempo + SOLTO.folga);
  if (t) m.evento(t, x, z, { p: s.id, tipo: s.tipo });
}
export function passoSoltos(m) {
  for (const s of [...m.soltinhos.values()]) {
    const o = ondeSolto(s, m.tempo);
    const perto = m.vivos.map((j) => [Math.hypot(j.x - o.x, j.z - o.z), j]).sort((a, b) => a[0] - b[0]);
    if (!naHora(m, s.tipo) || !(perto[0]?.[0] < SOLTO.some)) {
      sumirSolto(m, s);
      continue;
    }
    const amigo = perto.find(([d, j]) => d < SOLTO.chega && temOQueQuer(j, s.tipo));
    if (amigo) {
      const [d, j] = amigo;
      // chega perto e fica esperando
      if (d > SOLTO.junto + 0.3) irAte(m, s, o, j.x + ((o.x - j.x) / d) * SOLTO.junto, j.z + ((o.z - j.z) / d) * SOLTO.junto);
      else if (m.tempo < s.e) Object.assign(s, { r: [[o.x, o.z]], s: m.tempo, e: m.tempo });
      s.muda = m.tempo + 2;
    } else if (m.tempo >= s.muda && m.tempo >= s.e) {
      const a = m.sorte() * Math.PI * 2;
      const d = 1 + m.sorte() * SOLTO.anda;
      irAte(m, s, o, o.x + Math.cos(a) * d, o.z + Math.sin(a) * d);
      s.muda = Math.max(m.tempo, s.e) + SOLTO.espera[0] + m.sorte() * (SOLTO.espera[1] - SOLTO.espera[0]);
    }
  }
  if (m.passos % (SOLTO.cada * 20)) return;
  for (const j of m.vivos) {
    if (m.semSolto.get(j.id) > m.tempo || m.sorte() >= SOLTO.chance) continue;
    if ([...m.soltinhos.values()].some((s) => s.de === j.id) || quantos(m) >= PONTINHO.porMundo) continue;
    nascer(m, j);
  }
}
export const soltoPublico = (s) => ({ id: s.id, tipo: s.tipo, solto: 1, r: s.r, s: Math.round(s.s * 100) / 100, e: Math.round(s.e * 100) / 100 });
