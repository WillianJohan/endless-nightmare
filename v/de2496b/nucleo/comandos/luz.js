// Alimentar o fogo e assar nele.
import { CHEIO } from '../dados/regras.js';
import { ITENS, PECAS } from '../dados/itens.js';
import { contar, novo, porNaBolsa, tirar } from '../bolsa.js';
import { porNoFogo, receitaDoFogo } from '../forno.js';
import { alcanca, vaga } from './comum.js';

export const LUZ = {
  abastecer(m, j, c) {
    const p = m.terreno.peca(c.id);
    const luz = p && PECAS[p.tipo].luz;
    if (!luz || luz.sempre || luz.fraca || !alcanca(j, p, m.terreno)) return false;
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
  // põe no fogo tudo o que a pessoa tem daquele item e cabe; fica pronto sozinho (sistemas/forno.js)
  cozinhar(m, j, c) {
    const p = m.terreno.peca(c.id);
    if (!p || !alcanca(j, p, m.terreno) || !receitaDoFogo(p.tipo, c.i)) return false;
    const tem = contar(j.bolsa, c.i);
    if (!tem) return false;
    const foi = porNoFogo(p, c.i, tem);
    if (!foi) {
      m.evento('recusou', p.x + 0.5, p.z + 0.5, { j: j.id, motivo: 'fogoOcupado' });
      return false;
    }
    tirar(j.bolsa, c.i, foi);
    m.terreno.pecaMudou(p);
    j.v++;
    m.evento('noFogo', p.x + 0.5, p.z + 0.5, { j: j.id });
    return true;
  },
  // pega do fogo: o que ficou pronto no lugar `k` (ou o cru, se nada ficou). Sem `k`, tudo o que está pronto
  tirarDoFogo(m, j, c) {
    const p = m.terreno.peca(c.id);
    if (!p?.forno || !alcanca(j, p, m.terreno)) return false;
    if (c.k !== undefined && (!vaga(p.forno, c.k) || !p.forno[c.k])) return false;
    let foi = false;
    p.forno.forEach((l, k) => {
      if (!l || (c.k === undefined ? !l.feito : c.k !== k)) return;
      const pronto = l.feito > 0;
      const i = pronto ? receitaDoFogo(p.tipo, l.i).da : l.i;
      const quer = pronto ? l.feito : l.n;
      const sobra = porNaBolsa(j, novo(i, quer))?.n ?? 0;
      if (sobra === quer) return;
      if (pronto) l.feito = sobra;
      else Object.assign(l, { n: sobra, em: null });
      if (!l.n && !l.feito) p.forno[k] = null;
      foi = true;
      m.evento('pegou', j.x, j.z, { j: j.id, i, n: quer - sobra });
    });
    if (!foi) {
      m.evento('cheia', j.x, j.z, { j: j.id });
      return false;
    }
    m.terreno.pecaMudou(p);
    j.v++;
    return true;
  },
};
