// Sorteia o conteúdo de um recipiente. `sorte(sal)` é o número fixo do bloco, então a mesma semente dá o mesmo saque.
import { SAQUES } from '../dados/lugares/saque.js';
import { novo } from '../bolsa.js';

export function saquear(tabela, sorte) {
  const t = SAQUES[tabela];
  const saida = [];
  let sal = 0;
  const entre = (a, b) => a + Math.floor(sorte(sal++) * (b - a + 1));
  for (const [i, n, usos] of t.sempre ?? []) saida.push(usos ? { ...novo(i, n), u: usos } : novo(i, n));
  const total = t.itens.reduce((s, l) => s + l[0], 0);
  for (let k = entre(...t.n); k > 0; k--) {
    let r = sorte(sal++) * total;
    const linha = t.itens.find((l) => (r -= l[0]) < 0) ?? t.itens[0];
    saida.push(novo(linha[1], entre(linha[2], linha[3])));
  }
  if (t.raro && sorte(sal++) < t.raro[0]) saida.push(novo(t.raro[1][entre(0, t.raro[1].length - 1)]));
  for (const [i, a, b] of t.mais ?? []) saida.push(novo(i, entre(a, b)));
  return saida;
}
