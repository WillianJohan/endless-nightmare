// Guardar numa construção e pegar de volta.
import { por } from '../bolsa.js';
import { alcanca, vaga } from './comum.js';

export const BAU = {
  guardar(m, j, c) {
    return mover(m, j, c, true);
  },
  pegar(m, j, c) {
    return mover(m, j, c, false);
  },
};

function mover(m, j, c, guarda) {
  const p = m.terreno.peca(c.id);
  if (!p?.itens || !alcanca(j, p)) return false;
  const de = guarda ? j.bolsa : p.itens;
  const para = guarda ? p.itens : j.bolsa;
  if (!vaga(de, c.k) || !de[c.k]) return false;
  const antes = de[c.k].n;
  const sobra = por(para, de[c.k]);
  de[c.k] = sobra;
  if (sobra?.n === antes) return false;
  j.v++;
  m.terreno.pecaMudou(p);
  return true;
}
