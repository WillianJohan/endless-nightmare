// O minerador automático: a cada `minera` segundos (na ficha da peça) põe uma coisa no próprio baú. Quem volta de longe acha o que
// ele cavou nesse tempo. Cheio, ele para. Com fio embaixo, só cava com o fio ligado. O que está numa linha de Pontinhos e ficou longe
// (`visto`) espera por ../pontinhos/linha.js.
import { por, novo } from '../bolsa.js';
import { trabalha } from '../circuito.js';
import { PECAS } from '../dados/itens.js';
import { FILAO } from '../dados/minerador.js';

function sorteado(lista, r) {
  let q = r * lista.reduce((s, [peso]) => s + peso, 0);
  return (lista.find(([peso]) => (q -= peso) < 0) ?? lista[0])[1];
}
// cava o que deu tempo até `t`. Parado pelo fio, guarda em `parou` quanto já tinha andado e continua dali
export function cavar(m, p, t = m.tempo, calado = false) {
  const cada = PECAS[p.tipo].minera;
  if (!trabalha(m.terreno, p)) {
    p.parou ??= Math.max(0, Math.min(cada, t - p.desde));
    return;
  }
  if (p.parou !== undefined) {
    p.desde = t - p.parou;
    delete p.parou;
  }
  if (t - p.desde < cada) return;
  const lista = m.terreno.cavernaLivre(p.x, p.z) ? FILAO.caverna : FILAO.superficie;
  let ultimo = null;
  while (t - p.desde >= cada) {
    const i = sorteado(lista, m.sorte());
    if (por(p.itens, novo(i))) {
      p.desde = t; // não coube
      break;
    }
    p.desde += cada;
    ultimo = i;
  }
  if (!ultimo) return;
  m.terreno.pecaMudou(p);
  if (!calado) m.evento('cavou', p.x + 1, p.z + 1, { p: p.id, i: ultimo });
}

export const minerador = {
  nome: 'minerador',
  passo(m) {
    if (m.passos % 20) return;
    for (const p of m.terreno.maquinas.values())
      if (PECAS[p.tipo].minera && p.visto === undefined && m.terreno.chunks.has(p.id.split('|')[0])) cavar(m, p);
  },
};
