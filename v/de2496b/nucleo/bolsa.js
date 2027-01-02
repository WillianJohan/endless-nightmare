// Contas de bolsa: uma lista de espaços, cada um null ou { i: item, n: quantidade, u: usos ou segundos que restam }.
import { ITENS } from './dados/itens.js';
import { GENTE } from './dados/regras.js';
import { PONTA } from './dados/diamante.js';
import { pilhaDe } from './nivel.js';

// quantos espaços a bolsa tem com esta mochila (ou sem nenhuma)
export const espacosCom = (mochila) => {
  const d = mochila && ITENS[mochila.i].mochila;
  return d === true ? GENTE.comMochila : d || GENTE.espacos;
};

export const novo = (i, n = 1) => {
  const d = ITENS[i];
  const u = d.usos ?? d.dura;
  return u ? { i, n, u } : { i, n };
};
// quanto a coisa aguenta quando está inteira: com a ponta de diamante (`ponta`), mais
export const usosMax = (e) => {
  const { usos } = ITENS[e.i];
  return usos && e.ponta ? Math.round(usos * PONTA.usos) : usos;
};
export const contar = (espacos, i) => espacos.reduce((s, e) => s + (e?.i === i ? e.n : 0), 0);

// põe nos espaços e devolve o que não coube (ou null). `pilha` é quanto cabe em cada um; na bolsa de uma pessoa use `porNaBolsa`
export function por(espacos, coisa, pilha = ITENS[coisa.i].pilha) {
  let n = coisa.n;
  if (pilha > 1) {
    for (const e of espacos) {
      if (!n) break;
      if (e?.i !== coisa.i || e.n >= pilha) continue;
      const cabe = Math.min(n, pilha - e.n);
      e.n += cabe;
      n -= cabe;
    }
  }
  for (let k = 0; k < espacos.length && n; k++) {
    if (espacos[k]) continue;
    const cabe = Math.min(n, pilha);
    espacos[k] = { ...coisa, n: cabe };
    n -= cabe;
  }
  return n ? { ...coisa, n } : null;
}
// o mesmo na bolsa de `j`, onde a força faz caber mais em cada espaço
export const porNaBolsa = (j, coisa) => por(j.bolsa, coisa, pilhaDe(j, coisa.i));
// a coisa repartida em pilhas comuns, para o que sai da bolsa de quem é forte
export function emPilhas(coisa) {
  const { pilha } = ITENS[coisa.i];
  if (!(coisa.n > pilha)) return [coisa];
  const partes = [];
  for (let { n } = coisa; n > 0; n -= pilha) partes.push({ ...coisa, n: Math.min(n, pilha) });
  return partes;
}
// do fim para o começo; a arma que já subiu de nível (`nv`) fica por último, para não ir embora no lugar de uma comum
export const doFim = (espacos, i) => espacos.flatMap((e, k) => (e?.i === i ? [k] : [])).sort((a, b) => !!espacos[a].nv - !!espacos[b].nv || b - a);
export function tirar(espacos, i, n) {
  for (const k of doFim(espacos, i)) {
    if (!n) break;
    const e = espacos[k];
    const leva = Math.min(n, e.n);
    e.n -= leva;
    n -= leva;
    if (!e.n) espacos[k] = null;
  }
  return n === 0;
}
export const temTudo = (espacos, receita) => Object.entries(receita).every(([i, n]) => contar(espacos, i) >= n);
