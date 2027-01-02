// O que está no fogo. Cada fogo tem lugares (`forno` na ficha da peça); a peça guarda `p.forno`, uma lista de lugares, cada um
// null ou { i: o que se pôs, n: quanto falta fazer, feito: quanto já ficou pronto, em: quando começou o de agora } (e `parou`, quanto já
// tinha andado quando o fio desligou a fornalha).
import { ITENS, PECAS } from './dados/itens.js';
import { COZINHAR } from './dados/regras.js';

export const NO_FOGO = 20; // quanto cabe em cada lugar

// no que o item vira neste fogo: { da, usa, rende, tempo }, ou null. Comida, em qualquer um; minério e tora, só no forno
export function receitaDoFogo(tipo, i) {
  const d = Object.hasOwn(ITENS, i) && ITENS[i];
  if (!d || !PECAS[tipo]?.forno) return null;
  if (d.assa) return { da: d.assa, usa: 1, rende: 1, tempo: COZINHAR };
  return PECAS[tipo].derrete ? (d.derrete ?? null) : null;
}
// de 0 a 1, para a barra
export const andou = (tipo, l, tempo) =>
  Math.max(0, Math.min(1, (l.em === null ? (l.parou ?? 0) : tempo - l.em) / receitaDoFogo(tipo, l.i).tempo));
export const temPronto = (p) => !!p.forno?.some((l) => l?.feito);

// põe até `n` do item e devolve quantos entraram: 0 se não há lugar
export function porNoFogo(p, i, n) {
  p.forno ??= Array(PECAS[p.tipo].forno).fill(null);
  let k = p.forno.findIndex((l) => l?.i === i);
  if (k < 0) k = p.forno.findIndex((l) => !l);
  if (k < 0) return 0;
  const l = (p.forno[k] ??= { i, n: 0, feito: 0, em: null });
  const entra = Math.min(n, NO_FOGO - l.n);
  l.n += entra;
  return entra;
}
// tudo o que cairia no chão se a peça sumisse: [[item, quantos]]
export const doForno = (p) =>
  (p.forno ?? []).filter(Boolean).flatMap((l) => [[l.i, l.n], [receitaDoFogo(p.tipo, l.i).da, l.feito]]).filter(([, n]) => n);
