// O minerador automático: a cada `minera` segundos (na ficha da peça) põe uma coisa no próprio baú. Quem volta de longe acha o que
// ele cavou nesse tempo. Cheio, ele para.
import { por, novo } from '../bolsa.js';
import { PECAS } from '../dados/itens.js';
import { FILAO } from '../dados/minerador.js';

function sorteado(lista, r) {
  let q = r * lista.reduce((s, [peso]) => s + peso, 0);
  return (lista.find(([peso]) => (q -= peso) < 0) ?? lista[0])[1];
}
export function cavar(m, p) {
  const cada = PECAS[p.tipo].minera;
  if (m.tempo - p.desde < cada) return;
  const lista = m.terreno.cavernaLivre(p.x, p.z) ? FILAO.caverna : FILAO.superficie;
  let ultimo = null;
  while (m.tempo - p.desde >= cada) {
    const i = sorteado(lista, m.sorte());
    if (por(p.itens, novo(i))) {
      p.desde = m.tempo; // não coube
      break;
    }
    p.desde += cada;
    ultimo = i;
  }
  if (!ultimo) return;
  m.terreno.pecaMudou(p);
  m.evento('cavou', p.x + 1, p.z + 1, { p: p.id, i: ultimo });
}

export const minerador = {
  nome: 'minerador',
  passo(m) {
    if (m.passos % 20) return;
    for (const chave of m.terreno.chunks.keys())
      for (const p of Object.values(m.terreno.registros.get(chave)?.pecas ?? {})) if (PECAS[p.tipo].minera) cavar(m, p);
  },
};
