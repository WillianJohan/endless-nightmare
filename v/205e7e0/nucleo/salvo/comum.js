// Peças dos limpadores: número dentro da faixa, texto sem lixo e item que o jogo conhece.
import { ITENS } from '../dados/itens.js';
import { ENCANTOS } from '../dados/encantos.js';
import { evolucaoLimpa } from '../armas.js';
import { usosMax } from '../bolsa.js';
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

export function limparItem(e) {
  if (!e || typeof e !== 'object' || !Object.hasOwn(ITENS, e.i)) return null;
  const d = ITENS[e.i];
  const s = { i: e.i, n: Math.floor(num(e.n, 1, d.pilha, 1)) };
  if (e.ponta && aceitaPonta(s)) s.ponta = 1;
  const max = usosMax(s) ?? d.dura;
  Object.assign(s, evolucaoLimpa(e, s.i));
  if (max) s.u = num(e.u, s.nv ? 0 : 0.01, max, max); // só a evoluída chega a zero sem sumir
  if (typeof e.e === 'string' && Object.hasOwn(ENCANTOS, e.e) && imbuivel(s)) s.e = e.e;
  return s;
}
export const lista = (l, n) => Array.from({ length: n }, (_, k) => limparItem(Array.isArray(l) ? l[k] : null));
