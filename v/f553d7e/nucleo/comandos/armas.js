// Evoluir uma arma, na bancada de imbuir: subir de nível, escolher o atributo e consertar; e, em qualquer lugar, trocar o especial. As contas são de ../armas.js.
import { PECAS } from '../dados/itens.js';
import { temTudo, usosMax } from '../bolsa.js';
import { escolher, escolherEspecial, precoDeSubir, precoDoReparo, subir } from '../armas.js';
import { cobrar, podePagar } from '../nivel.js';
import { alcanca, bausPerto, pagar, tudoDe, armaEm } from './comum.js';

// a bancada ao lado e a arma do pedido: { p, arma }. `k` é o espaço da bolsa, ou o nome de uma das mãos ou campos; `i` confere que ainda é a que a pessoa viu
function naBancada(m, j, c) {
  const p = m.terreno.peca(c.id);
  const arma = armaEm(j, c.k);
  return p && PECAS[p.tipo].imbui && alcanca(j, p, m.terreno) && arma && arma.i === c.i ? { p, arma } : null;
}
// paga `itens` com a bolsa e os baús em volta, e `nivel` se houver. Ou paga tudo, ou não mexe em nada
function cobrarTudo(m, j, itens, nivel = 0) {
  const baus = bausPerto(m.terreno, j);
  if ((nivel && !podePagar(j, nivel)) || !temTudo(tudoDe(j, baus).filter(Boolean), itens)) return false;
  for (const b of pagar(j, itens, baus)) m.terreno.pecaMudou(b);
  if (nivel) cobrar(j, nivel);
  return true;
}
const pronto = (m, j, p, t, mais) => {
  j.v++;
  m.evento(t, p.x + 1, p.z + 0.5, { j: j.id, ...mais });
  return true;
};

export const ARMAS_COMANDOS = {
  // qual dos dois especiais fica no botão: `q` é 1 ou 2. Em qualquer lugar, no meio da luta; a recarga é da pessoa e não recomeça
  trocarEspecial(m, j, c) {
    const arma = armaEm(j, c.k);
    if (!arma || arma.i !== c.i || !escolherEspecial(arma, c.q)) return false;
    j.v++;
    m.evento('trocouEspecial', j.x, j.z, { j: j.id, i: arma.i, q: c.q });
    return true;
  },
  subirArma(m, j, c) {
    const { p, arma } = naBancada(m, j, c) ?? {};
    const preco = precoDeSubir(arma);
    if (!preco || !cobrarTudo(m, j, preco.itens, preco.nivel)) return false;
    subir(m, arma);
    return pronto(m, j, p, 'subiuArma', { i: arma.i, n: arma.nv });
  },
  escolherAtributo(m, j, c) {
    const { p, arma } = naBancada(m, j, c) ?? {};
    return !!arma && escolher(arma, c.a) && pronto(m, j, p, 'ganhouAtributo', { i: arma.i, a: c.a });
  },
  consertarArma(m, j, c) {
    const { p, arma } = naBancada(m, j, c) ?? {};
    const preco = precoDoReparo(arma);
    if (!preco || !cobrarTudo(m, j, preco)) return false;
    arma.u = usosMax(arma);
    return pronto(m, j, p, 'consertouArma', { i: arma.i });
  },
};
