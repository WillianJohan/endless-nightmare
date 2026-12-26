// Fabricar, construir e desmontar.
import { ITENS, PECAS } from '../dados/itens.js';
import { distPeca, medidas } from '../terreno.js';
import { novo, temTudo } from '../bolsa.js';
import { alcanca, pagar, temOficina, tudoDe } from './comum.js';

export const OBRA = {
  fabricar(m, j, c) {
    const d = Object.hasOwn(ITENS, c.i) && ITENS[c.i];
    // item com mais de uma receita: vale a primeira que a pessoa consegue pagar
    const receita = d?.receita && [d.receita, ...(d.outras ?? [])].find((r) => temTudo(tudoDe(j), r));
    if (!receita || !temOficina(m, j, d)) return false;
    pagar(j, receita);
    m.dar(j, novo(c.i, d.rende ?? 1));
    m.evento('fabricou', j.x, j.z, { j: j.id, i: c.i });
    return true;
  },
  construir(m, j, c) {
    const d = Object.hasOwn(PECAS, c.p) && PECAS[c.p];
    if (!d || !Number.isInteger(c.x) || !Number.isInteger(c.z)) return false;
    const g = Number.isInteger(c.g) && c.g >= 0 && c.g < 4 ? c.g : undefined; // a direção escolhida; sem ela, a peça se ajeita
    const m2 = medidas({ tipo: c.p, g });
    if (distPeca({ tipo: c.p, x: c.x, z: c.z, g }, j.x, j.z) > 5) return false;
    if (!temOficina(m, j, d) || !temTudo(tudoDe(j), d.receita)) return false;
    if (!m.terreno.cabe(c.p, c.x, c.z, m.tempo, g)) return false;
    const motivo = !d.passa && ocupado(m, m2, c.x, c.z);
    if (motivo) {
      m.evento('recusou', j.x, j.z, { j: j.id, motivo });
      return false;
    }
    pagar(j, d.receita);
    const chave = `${Math.floor(c.x / 32)},${Math.floor(c.z / 32)}`;
    const p = { id: `${chave}|c${m.prox++}`, tipo: c.p, x: c.x, z: c.z, vida: d.vida };
    if (c.v) p.v = 1;
    if (g !== undefined) p.g = g;
    if (d.luz && !d.luz.sempre) p.fogo = { r: d.luz.nasce, em: m.tempo };
    if (d.guarda) p.itens = Array(d.guarda).fill(null);
    if (d.usos) p.usos = d.usos;
    if (d.colhe) p.desde = m.tempo;
    // por cima de toco, a árvore não volta mais
    for (let z = 0; z < m2.h; z++)
      for (let x = 0; x < m2.w; x++) if (m.terreno.coisaEm(c.x + x, c.z + z, m.tempo)) m.terreno.tirar(c.x + x, c.z + z, -1);
    m.terreno.por(p);
    m.evento('construiu', c.x + m2.w / 2, c.z + m2.h / 2, { j: j.id, tipo: c.p });
    j.v++;
    return true;
  },
  desmontar(m, j, c) {
    const p = m.terreno.peca(c.id);
    if (!p || !alcanca(j, p)) return false;
    m.derrubar(p);
    for (const [i, n] of Object.entries(PECAS[p.tipo].receita)) {
      const volta = i === 'coracao' ? n : Math.floor(n / 2);
      if (volta) m.dar(j, novo(i, volta));
    }
    m.evento('desmontou', p.x + 0.5, p.z + 0.5, { j: j.id });
    return true;
  },
};

function ocupado(m, d, x, z) {
  const dentro = (c, r) => c.x > x - r && c.x < x + d.w + r && c.z > z - r && c.z < z + d.h + r;
  if ([...m.bichos.values()].some((b) => !b.sumido && dentro(b, 0.2))) return 'bicho';
  return m.presentes.some((j) => !j.morto && dentro(j, 0.25)) && 'gente';
}
