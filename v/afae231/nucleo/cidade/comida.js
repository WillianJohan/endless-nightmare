// O que os moradores comem: os armazéns de comida (sem nenhum, os de coisas gerais), menos o que cada um manda deixar. Primeiro o prato do caldeirão,
// depois o que já está pronto, e o cru só quando não há outra coisa.
import { CIDADE_SUA as C } from '../dados/cidade.js';
import { ITENS } from '../dados/itens.js';
import { contar, tirar } from '../bolsa.js';
import { despensasDe, pecaDo, queValem } from './armazens.js';

export const ehComida = (i) => ITENS[i]?.come?.fome > 0;
export const qualidade = (i) => (ITENS[i].assa ? 'cru' : ITENS[i].banca === 'caldeirao' ? 'prato' : 'simples');
const ORDEM = ['prato', 'simples', 'cru'];
export const precisa = (g) => C.fome * (g.jeitos.includes('comilao') ? 2 : 1);

// o que cada armazém tem para dar: [{ p, sobra: quantos itens podem sair }]
const despensas = (m) =>
  despensasDe(m).map((a) => {
    const p = pecaDo(m, a);
    const n = p.itens.reduce((s, e) => s + (e && ehComida(e.i) ? e.n : 0), 0);
    return { p, sobra: Math.max(0, n - a.deixe) };
  });
// quantos pontos de comida há, contando do melhor para o pior até o que se pode tirar
export function pontosDeComida(m) {
  let pontos = 0;
  for (const { p, sobra } of despensas(m)) {
    let resta = sobra;
    const tudo = p.itens.filter((e) => e && ehComida(e.i)).sort((a, b) => ORDEM.indexOf(qualidade(a.i)) - ORDEM.indexOf(qualidade(b.i)));
    for (const e of tudo) {
      const n = Math.min(resta, e.n);
      resta -= n;
      pontos += n * ITENS[e.i].come.fome;
    }
  }
  return pontos;
}
export const gastoPorDia = (c) => c.gente.reduce((s, g) => s + precisa(g), 0);
export const diasDeComida = (m) => Math.min(99, Math.floor(pontosDeComida(m) / (gastoPorDia(m.cidade) || C.fome)));

// tira uma unidade do que houver de melhor. Devolve o item, ou null
function servir(m, onde) {
  for (const q of ORDEM)
    for (const d of onde) {
      if (d.sobra <= 0) continue;
      const e = d.p.itens.find((o) => o && ehComida(o.i) && qualidade(o.i) === q);
      if (!e) continue;
      const { i } = e;
      tirar(d.p.itens, i, 1);
      d.sobra--;
      m.cidade.hoje.comeu++;
      m.terreno.pecaMudou(d.p);
      return i;
    }
  return null;
}
// a ceia: todos comem juntos, e o que sobra de um prato passa para o seguinte
export function cear(m) {
  const onde = despensas(m);
  let panela = null; // { q, n }: o que já foi servido e ainda dá para comer
  for (const g of m.cidade.gente) {
    let falta = precisa(g);
    let pior = null;
    while (falta > 0) {
      if (!panela?.n) {
        const i = servir(m, onde);
        if (!i) break;
        panela = { q: qualidade(i), n: ITENS[i].come.fome };
      }
      const come = Math.min(falta, panela.n);
      panela.n -= come;
      falta -= come;
      if (pior === null || ORDEM.indexOf(panela.q) > ORDEM.indexOf(pior)) pior = panela.q;
    }
    // meia barriga ainda conta como ceia
    g.comeu = falta <= precisa(g) / 2 ? pior : 'nada';
    g.fome = g.comeu === 'nada' ? g.fome + 1 : 0;
  }
}
// a festa: `n` comidas de uma vez, ou nenhuma. Devolve se deu
export function banquete(m, n) {
  const onde = despensas(m);
  if (onde.reduce((s, d) => s + d.sobra, 0) < n) return false;
  for (let k = 0; k < n; k++) servir(m, onde);
  return true;
}
// um item comum some de um armazém. Devolve o item, ou null
export function sumirDoArmazem(m) {
  const cheios = queValem(m).map((a) => pecaDo(m, a)).flatMap((p) => p.itens.filter((e) => e && !e.u && !e.e && ITENS[e.i].pilha > 1).map((e) => [p, e.i]));
  if (!cheios.length) return null;
  const [p, i] = cheios[Math.floor(m.sorte() * cheios.length)];
  if (!contar(p.itens, i)) return null;
  tirar(p.itens, i, 1);
  m.terreno.pecaMudou(p);
  return i;
}
