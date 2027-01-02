// Peças dos limpadores: número dentro da faixa, texto sem lixo e item que o jogo conhece.
import { ITENS } from '../dados/itens.js';
import { ENCANTOS } from '../dados/encantos.js';
import { evolucaoLimpa } from '../armas.js';
import { usosMax } from '../bolsa.js';
import { EVOLUCOES } from '../dados/nivel.js';
import { pilhaDe } from '../nivel.js';
import { aceitaPonta, imbuivel } from '../encantos.js';

export const num = (v, min, max, padrao = null) => {
  if (typeof v === 'number' && Number.isFinite(v) && v >= min && v <= max) return v;
  if (padrao === null) throw new Error('arquivo estragado');
  return padrao;
};
export const LONGE = 1e8;
export const texto = (v, n) =>
  String(v ?? '')
    .replace(/[\u0000-\u001f<>]/g, '')
    .slice(0, n);

const O_MAIS_FORTE = { evolui: { forca: EVOLUCOES.forca.max } };
export const limparItem = (e) => limparItemAte(e);
// o mesmo, com até `ate(i)` unidades: a bolsa de quem é forte leva mais que a pilha comum. O que passa do limite é cortado nele;
// mais do que o mais forte leva é arquivo mexido, e vira 1
export function limparItemAte(e, ate = (i) => ITENS[i].pilha) {
  if (!e || typeof e !== 'object' || !Object.hasOwn(ITENS, e.i)) return null;
  const d = ITENS[e.i];
  const s = { i: e.i, n: Math.floor(Math.min(ate(e.i), num(e.n, 1, pilhaDe(O_MAIS_FORTE, e.i), 1))) };
  if (e.ponta && aceitaPonta(s)) s.ponta = 1;
  const max = usosMax(s) ?? d.dura;
  Object.assign(s, evolucaoLimpa(e, s.i));
  if (max) s.u = num(e.u, s.nv ? 0 : 0.01, max, max); // só a evoluída chega a zero sem sumir
  if (typeof e.e === 'string' && Object.hasOwn(ENCANTOS, e.e) && imbuivel(s)) s.e = e.e;
  return s;
}
export const lista = (l, n, ate) => Array.from({ length: n }, (_, k) => limparItemAte(Array.isArray(l) ? l[k] : null, ate));
