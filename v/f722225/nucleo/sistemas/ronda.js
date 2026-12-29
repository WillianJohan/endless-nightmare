// A noite aperta: de tempos em tempos um grupo de mutantes vem rondar a luz onde há gente, ou caçar quem está no escuro. Na
// borda eles têm medo, mas podem tomar coragem; avançam sobre construção apagada e sobre quem sai, e somem de volta no escuro. Como se movem está em ../bichos.js.
import { RONDA, RENASCER, LUZ_MARGEM, diaDe, ehNoite } from '../dados/regras.js';
import { BICHOS } from '../dados/bichos.js';
import { camadaDe } from '../andares.js';
import { PECAS } from '../dados/itens.js';
import { chaveDe } from '../terreno.js';

// quem vem, conforme o dia
const tipos = (dia) => ['coelho', 'sapo', ...(dia > 1 ? ['javali'] : []), ...(dia > 3 ? ['lobo'] : [])];

// `luz` é a que o grupo ronda; sem ela, vem direto atrás de `j`
function chamar(m, luz, j) {
  const dia = diaDe(m.tempo);
  const lista = tipos(dia);
  const x0 = luz ? luz.x + 0.5 : j.x;
  const z0 = luz ? luz.z + 0.5 : j.z;
  const base = m.sorte() * Math.PI * 2;
  const quantos = dia > 1 ? 3 : 2;
  let vieram = 0;
  for (let k = 0; k < 16 && vieram < quantos; k++) {
    const a = base + (vieram * 0.4 + (k - vieram) * 0.9);
    const d = (luz ? PECAS[luz.tipo].luz.raio + RONDA.nasce : RONDA.caca) + m.sorte() * 3;
    const x = x0 + Math.cos(a) * d;
    const z = z0 + Math.sin(a) * d;
    const tipo = lista[Math.floor(m.sorte() * lista.length)];
    const casa = chaveDe(x, z);
    if (!m.terreno.chunks.has(casa) || m.terreno.coberto(x, z) || m.terreno.solido(x, z, BICHOS[tipo].raio, m.tempo)) continue;
    // nem em cima de quem está fora da luz, nem perto de quem acabou de renascer
    const folga = (o) => (o.paz > 0 ? RENASCER.livre : m.abrigado(o) ? 0 : 10);
    if (m.terreno.luzForte(x, z, m.tempo, 2) || m.vivos.some((o) => Math.hypot(o.x - x, o.z - z) < folga(o))) continue;
    const id = `r${m.prox++}`;
    m.bichos.set(id, {
      id,
      area: 'ronda',
      tipo,
      casa,
      cx: x,
      cz: z,
      x,
      z,
      a: a + Math.PI,
      virou: true,
      vida: BICHOS[tipo].avesso.vida,
      faz: 'para',
      t: 1,
      espera: 0,
      ...(luz ? {} : { alvo: j.id, bravo: 12 }),
      ronda: { x: x0, z: z0, luz: luz?.id ?? null, ate: m.tempo + RONDA.dura },
    });
    m.evento('apareceu', x, z, { b: id });
    vieram++;
  }
}

export const ronda = {
  nome: 'ronda',
  passo(m) {
    if (!ehNoite(m.tempo)) {
      m.rondaEm = null;
      for (const b of m.bichos.values()) if (b.ronda) m.bichos.delete(b.id);
      return;
    }
    m.rondaEm ??= m.tempo + RONDA.primeira;
    if (m.tempo < m.rondaEm) return;
    m.rondaEm = m.tempo + RONDA.cada;
    for (const j of m.vivos) {
      if (camadaDe(j.z) !== 0) continue; // no andar de cima ninguém chega, e lá embaixo já mora quem tem de morar
      const luz = m.terreno.luzForte(j.x, j.z, m.tempo, LUZ_MARGEM);
      if (!luz && (j.dorme || j.paz > 0)) continue;
      // um grupo por lugar, e um por pessoa caçada
      const onde = luz ?? j;
      const tem = [...m.bichos.values()].some(
        (b) => b.ronda && ((!luz && b.alvo === j.id) || Math.hypot(b.ronda.x - onde.x, b.ronda.z - onde.z) < 20),
      );
      if (!tem) chamar(m, luz, j);
    }
  },
};
