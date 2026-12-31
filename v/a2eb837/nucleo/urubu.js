// O urubu: dá voltas no alto, e com fome desce para comer a carne largada no chão, de quem quer que seja. Só voa de susto.
import { CHUNK, PASSO } from './dados/regras.js';
import { CADEIA, CACA } from './dados/cadeia.js';
import { andar } from './andar.js';
import { alimentar, comFome } from './animo.js';
import { planar, sentirSusto, subir } from './caca.js';

const CARNES = new Set(['carne', 'carneAssada', 'carneSeca', 'peixe']);
const OLHA = 20; // de quantos em quantos passos varre o chão
function acharCarne(m, b) {
  let achou = null;
  let d = CADEIA[b.tipo].carnica;
  for (const c of m.terreno.chunks.values()) {
    if (Math.abs(c.cx * CHUNK + CHUNK / 2 - b.x) > CHUNK * 1.5 || Math.abs(c.cz * CHUNK + CHUNK / 2 - b.z) > CHUNK * 1.5) continue;
    for (const s of Object.values(m.terreno.registros.get(c.chave)?.soltos ?? {})) {
      const q = Math.hypot(s.x - b.x, s.z - b.z);
      if (q >= d || !CARNES.has(s.i)) continue;
      d = q;
      achou = s;
    }
  }
  return achou?.id ?? null;
}
// leva um pedaço só: o resto da pilha continua no chão
function comer(m, b, item) {
  const { id, x, z, ...coisa } = item;
  m.tirarSolto(item);
  if (coisa.n > 1) m.largar({ ...coisa, n: coisa.n - 1 }, x, z, 0);
  alimentar(b, 0.6);
  b.come = CACA.come;
  b.carne = null;
  m.evento('comeuPresa', b.x, b.z, { b: b.id });
}
export function urubu(m, b, f, perigo) {
  if (perigo && !(b.alt > 0.8)) {
    sentirSusto(b);
    Object.assign(b, { faz: 'foge', come: 0, carne: null, olhaEm: m.passos + 60 });
    subir(b, 1, 2.2);
    andar(m, b, Math.atan2(b.z - perigo.z, b.x - perigo.x), f.vel);
    return;
  }
  b.faz = 'para';
  if (b.come > 0) {
    b.come -= PASSO;
    subir(b, 0, 2);
    return;
  }
  if (comFome(b) && !(m.passos < b.olhaEm)) {
    b.olhaEm = m.passos + OLHA;
    b.carne = acharCarne(m, b);
  }
  const item = b.carne && m.solto(b.carne);
  if (!item) return planar(m, b);
  const d = Math.hypot(item.x - b.x, item.z - b.z);
  subir(b, d < 2.5 ? 0 : 1, 1.5);
  if (d > 0.4) andar(m, b, Math.atan2(item.z - b.z, item.x - b.x), Math.min(f.vel, d / PASSO));
  else if (!(b.alt > 0.05)) comer(m, b, item);
}
