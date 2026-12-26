// Alimentar o fogo e assar nele.
import { COZINHAR, CHEIO } from '../dados/regras.js';
import { ITENS, PECAS } from '../dados/itens.js';
import { tirar } from '../bolsa.js';
import { alcanca } from './comum.js';

export const LUZ = {
  abastecer(m, j, c) {
    const p = m.terreno.peca(c.id);
    const luz = p && PECAS[p.tipo].luz;
    if (!luz || luz.sempre || !alcanca(j, p)) return false;
    const da = luz.so ? (Object.hasOwn(luz.so, c.i) ? luz.so[c.i] : 0) : Object.hasOwn(ITENS, c.i) ? ITENS[c.i].queima : 0;
    const resta = m.terreno.resta(p, m.tempo);
    if (!da) return false;
    if (resta >= luz.max - CHEIO.fogo) {
      m.evento('recusou', p.x + 0.5, p.z + 0.5, { j: j.id, motivo: 'fogoCheio' });
      return false;
    }
    if (!tirar(j.bolsa, c.i, 1)) return false;
    p.fogo = { r: Math.min(luz.max, resta + da), em: m.tempo };
    m.terreno.pecaMudou(p);
    j.v++;
    m.evento('abasteceu', p.x + 0.5, p.z + 0.5);
    return true;
  },
  cozinhar(m, j, c) {
    const p = m.terreno.peca(c.id);
    if (!p || !PECAS[p.tipo].cozinha || !alcanca(j, p) || !m.terreno.acesa(p, m.tempo)) return false;
    if (!Object.hasOwn(ITENS, c.i) || !ITENS[c.i].assa || !j.bolsa.some((e) => e?.i === c.i)) return false;
    j.cozinha = { id: p.id, i: c.i, t: COZINHAR, cada: COZINHAR };
    j.v++;
    return true;
  },
};
