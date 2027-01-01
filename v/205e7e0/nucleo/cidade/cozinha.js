// As duas mesas de trabalho da cidade: a do cozinheiro e a do artesão. Os dois tiram e põem nos baús com regra, uma receita de cada vez.
import { CIDADE_SUA as C } from '../dados/cidade.js';
import { ITENS, PECAS } from '../dados/itens.js';
import { LIDA, fabricavel } from '../dados/trabalhos.js';
import { novo } from '../bolsa.js';
import { oficinaDe } from '../comandos/comum.js';
import { bausDe, pecasDaCidade, valeRegra } from './casas.js';
import { ehComida, gastoPorDia, qualidade } from './comida.js';
import { cabe, casasPara, diasDaMeta, disponivel, guardado, temPara, trocar } from './estoque.js';

const daCidade = (m) => pecasDaCidade(m.terreno, m.cidade).filter((p) => !p.vila);
export const temNaCidade = (m, tipo) => daCidade(m).some((p) => p.tipo === tipo);
export const temFogo = (m) => daCidade(m).some((p) => PECAS[p.tipo].cozinha);

// ---- a cozinha
const fomeDe = (i) => ITENS[i].come?.fome ?? 0;
const melhor = (i) => Math.max(fomeDe(i), ITENS[i].assa ? fomeDe(ITENS[i].assa) : 0);
const DESPERDICA = 0.6; // com a barriga cheia, ele aceita gastar até isto a mais para fazer um prato bom
// tudo o que um cozinheiro sabe: [receita, o que sai, quanto se ganha de comida, se pede caldeirão]
const ASSADOS = Object.keys(ITENS).filter((i) => ITENS[i].assa).map((i) => [{ [i]: 1 }, ITENS[i].assa, fomeDe(ITENS[i].assa) - fomeDe(i), false]);
const PRATOS = Object.entries(ITENS)
  .filter(([, d]) => d.banca === 'caldeirao' && d.come?.fome > 0)
  .map(([i, d]) => {
    const custa = Object.entries(d.receita).reduce((s, [k, n]) => s + melhor(k) * n, 0);
    return [d.receita, i, d.come.fome - custa, true, d.come.fome / (custa || 1)];
  })
  .filter(([, , , , vale]) => vale >= DESPERDICA);
const PRONTOS = Object.keys(ITENS).filter((i) => ehComida(i) && qualidade(i) !== 'cru');
export const RECEITAS_DE_COMER = [...ASSADOS, ...PRATOS].sort((a, b) => b[2] - a[2]);
export const diasProntos = (m) => PRONTOS.reduce((s, i) => s + guardado(m, i) * fomeDe(i), 0) / (gastoPorDia(m.cidade) || C.fome);

export function cozinhar(m) {
  if (!temFogo(m)) return ['semFogo', null];
  const dias = diasProntos(m);
  if (dias >= diasDaMeta(m)) return ['meta', 'comida'];
  const caldeirao = temNaCidade(m, 'caldeirao');
  let cheio = null;
  // primeiro o que rende mais; o prato que gasta mais do que dá, só com comida para hoje
  const fartura = dias >= 1 ? [...RECEITAS_DE_COMER].sort((a, b) => b[3] - a[3]) : RECEITAS_DE_COMER;
  for (const [receita, i, ganha, prato] of fartura) {
    if ((prato && !caldeirao) || (ganha < 0 && dias < 1) || !temPara(m, receita)) continue;
    if (trocar(m, receita, [novo(i, ITENS[i].rende ?? 1)])) return null;
    cheio ??= casasPara(m, i)[0]?.id ?? null;
  }
  return cheio ? ['cheio', cheio] : ['semCru', null];
}

// ---- a oficina
// a lista de todas as oficinas: [item, quantos manter], o que está mais longe primeiro
export function listaDaOficina(m) {
  const l = m.cidade.casas.filter((o) => valeRegra(m, o, 'oficina') && bausDe(m, o).length).flatMap((o) => o.manter);
  return l.map(([i, n]) => [i, n, guardado(m, i) / n]).filter(([, , p]) => p < 1).sort((a, b) => a[2] - b[2]);
}
const receitasDe = (i) => [ITENS[i].receita, ...(ITENS[i].outras ?? [])];
const temOficina = (m, i) => {
  const qual = oficinaDe(ITENS[i]);
  return !qual || temNaCidade(m, qual);
};
// os passos até o item sair, do primeiro ao último: [[item, receita]]. Faz a corda antes do tecido, se faltar; null se o material não chega,
// para ninguém gastar capim numa coisa que não vai terminar. `sobra`: o que ainda há, descontado o que os passos de antes usam
function planejar(m, i, sobra, fundo = 0) {
  if (fundo > 3 || !fabricavel(i) || !temOficina(m, i)) return null;
  for (const receita of receitasDe(i)) {
    const resta = new Map(sobra);
    const quanto = (k) => resta.get(k) ?? disponivel(m, k);
    const passos = [];
    const deu = Object.entries(receita).every(([k, n]) => {
      while (quanto(k) < n) {
        const antes = planejar(m, k, resta, fundo + 1);
        if (!antes || passos.length + antes.length > 30) return false;
        passos.push(...antes);
        for (const [q, v] of antes.sobra) resta.set(q, v);
      }
      resta.set(k, quanto(k) - n);
      return true;
    });
    if (!deu) continue;
    resta.set(i, quanto(i) + (ITENS[i].rende ?? 1));
    return Object.assign([...passos, [i, receita]], { sobra: resta });
  }
  return null;
}
// a próxima peça da lista que dá para fazer, ou null: { i, passos, gasta, da }. O material só sai do baú com a peça pronta, de uma vez; o que
// se faz no caminho nem passa pelo baú, e só o que sobra dele fica guardado. Serve também para saber se vale chamar um artesão
export function proximaPeca(m) {
  if (!temNaCidade(m, 'bancada')) return null;
  for (const [i] of listaDaOficina(m)) {
    const passos = planejar(m, i, new Map());
    if (!passos) continue;
    const conta = {};
    for (const [feito, receita] of passos) {
      conta[feito] = (conta[feito] ?? 0) + (ITENS[feito].rende ?? 1);
      for (const [k, n] of Object.entries(receita)) conta[k] = (conta[k] ?? 0) - n;
    }
    const gasta = Object.fromEntries(Object.entries(conta).filter(([, n]) => n < 0).map(([k, n]) => [k, -n]));
    const da = Object.entries(conta).filter(([, n]) => n > 0);
    if (da.every(([k, n]) => cabe(m, k, n))) return { i, passos: passos.length, gasta, da };
  }
  return null;
}
const POUPA = 'poupa';
export const vaiPoupar = (g) => g.jeitos.includes('caprichoso') && (g.resto[POUPA] ?? 0) >= 1 - 1e-6;
export function contarCapricho(g, deGraca) {
  if (g.jeitos.includes('caprichoso')) g.resto[POUPA] = Math.max(0, (g.resto[POUPA] ?? 0) + LIDA.poupa - (deGraca ? 1 : 0));
}
export function fabricarDaLista(m, g) {
  if (!temNaCidade(m, 'bancada')) return ['semBancada', null];
  const lista = listaDaOficina(m);
  if (!lista.length) return ['meta', 'oficina'];
  const peca = proximaPeca(m);
  if (!peca) return ['semMaterial', lista[0][0]];
  const { i, passos, gasta, da } = peca;
  // cada passo é uma tarefa: o tecido com quatro cordas por fazer leva cinco
  const passo = `faz ${i}`;
  g.resto[passo] = (g.resto[passo] ?? 0) + 1;
  if (g.resto[passo] < passos) return null;
  // o caprichoso aproveita o retalho: uma em cada cinco sai sem gastar
  const deGraca = vaiPoupar(g);
  if (!trocar(m, deGraca ? {} : gasta, da.map(([k, n]) => novo(k, n)))) return ['cheio', casasPara(m, i)[0]?.id ?? null];
  delete g.resto[passo];
  contarCapricho(g, deGraca);
  return null;
}
