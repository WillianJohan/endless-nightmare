// Imbuir: na bancada própria, um fragmento vira o encantamento de uma arma, no lugar do que ela tinha.
import { PECAS } from '../dados/itens.js';
import { ENCANTOS } from '../dados/encantos.js';
import { contar } from '../bolsa.js';
import { imbuivel } from '../encantos.js';
import { alcanca, bausPerto, pagar, tudoDe, vaga } from './comum.js';

export const IMBUIR = {
  // `k` é o espaço da bolsa, ou 'mao'; `i` confere que a arma ainda é a que a pessoa viu
  imbuir(m, j, c) {
    const p = m.terreno.peca(c.id);
    const arma = c.k === 'mao' ? j.mao : vaga(j.bolsa, c.k) ? j.bolsa[c.k] : null;
    if (!p || !PECAS[p.tipo].imbui || !alcanca(j, p) || !Object.hasOwn(ENCANTOS, c.e)) return false;
    if (!imbuivel(arma) || arma.i !== c.i || arma.e === c.e) return false;
    const { fragmento } = ENCANTOS[c.e];
    const baus = bausPerto(m.terreno, j);
    if (!contar(tudoDe(j, baus).filter(Boolean), fragmento)) return false;
    for (const b of pagar(j, { [fragmento]: 1 }, baus)) m.terreno.pecaMudou(b);
    arma.e = c.e;
    j.v++;
    m.evento('imbuiu', p.x + 1, p.z + 0.5, { j: j.id, i: arma.i, e: c.e });
    return true;
  },
};
