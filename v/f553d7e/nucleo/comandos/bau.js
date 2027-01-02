// Guardar numa construção e pegar de volta.
import { por } from '../bolsa.js';
import { ITENS } from '../dados/itens.js';
import { cabeNela } from '../maquinas.js';
import { guardouNoBau, pegouDoBau } from '../vilas/furto.js';
import { alcanca, vaga } from './comum.js';

const ORDEM = new Map(Object.keys(ITENS).map((i, k) => [i, k]));

export const BAU = {
  guardar(m, j, c) {
    return mover(m, j, c, true);
  },
  pegar(m, j, c) {
    return mover(m, j, c, false);
  },
  // junta as pilhas e põe em ordem de tipo: a mesma em que os itens estão escritos em dados/itens (materiais, armas, comida…)
  organizar(m, j, c) {
    const p = m.terreno.peca(c.id);
    if (!p?.itens || !alcanca(j, p, m.terreno)) return false;
    const coisas = p.itens.filter(Boolean).sort((a, b) => ORDEM.get(a.i) - ORDEM.get(b.i) || (b.u ?? 0) - (a.u ?? 0) || b.n - a.n);
    const nova = p.itens.map(() => null);
    for (const e of coisas) por(nova, e);
    p.itens.splice(0, p.itens.length, ...nova);
    m.terreno.pecaMudou(p);
    return true;
  },
};

function mover(m, j, c, guarda) {
  const p = m.terreno.peca(c.id);
  if (!p?.itens || !alcanca(j, p, m.terreno)) return false;
  const de = guarda ? j.bolsa : p.itens;
  const para = guarda ? p.itens : j.bolsa;
  if (!vaga(de, c.k) || !de[c.k]) return false;
  const { i, n: antes } = de[c.k];
  const pode = guarda ? cabeNela(p, i, antes) : antes; // a máquina só aceita o que usa
  const foi = pode - (pode ? (por(para, { ...de[c.k], n: pode })?.n ?? 0) : 0);
  if (!foi) return false;
  if (foi === antes) de[c.k] = null;
  else de[c.k].n -= foi;
  if (guarda) guardouNoBau(p, i, foi);
  else pegouDoBau(m, j, p, i, foi);
  j.v++;
  m.terreno.pecaMudou(p);
  return true;
}
