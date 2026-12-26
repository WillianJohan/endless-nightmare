// Uma batida de machado numa coisa que se corta. Vale para o botão de usar e para o golpe que pega nela.
import { VOLTA, GOLPES_ARVORE } from './dados/regras.js';
import { ITENS } from './dados/itens.js';
import { novo } from './bolsa.js';
import { gastar } from './golpes.js';

// quem chama já conferiu a ferramenta, o alcance e o tempo; `d` é a ficha da coisa `o`
export function cortar(m, j, o, d) {
  j.a = Math.atan2(o.z + 0.5 - j.z, o.x + 0.5 - j.x);
  const k = `${o.x},${o.z}`;
  m.cortes ??= new Map();
  const n = (m.cortes.get(k) ?? 0) + 1;
  m.evento('cortou', o.x + 0.5, o.z + 0.5, { j: j.id, a: j.a, ox: o.x, oz: o.z });
  const golpes = ITENS[j.mao.i].golpes ?? GOLPES_ARVORE;
  gastar(m, j);
  if (n < golpes) {
    m.cortes.set(k, n);
    return;
  }
  m.cortes.delete(k);
  m.terreno.tirar(o.x, o.z, m.tempo + VOLTA.arvore);
  for (const [i, q] of Object.entries(d.corta)) for (let v = 0; v < q; v++) m.largar(novo(i), o.x + 0.5, o.z + 0.5, 1);
  m.evento('tombou', o.x + 0.5, o.z + 0.5, { tipo: o.tipo });
}
