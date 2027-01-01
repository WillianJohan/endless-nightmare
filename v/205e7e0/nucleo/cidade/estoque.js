// O que a cidade tem guardado: só os baús das casas com regra, menos o que cada uma manda deixar. É por aqui que todo trabalho tira e põe,
// e só ele: baú sem regra, casa `nossa` e casa aberta não existem para os moradores. Item encantado, com ponta de diamante ou que subiu de nível ninguém pega.
// Cada conta de um turno acontece dentro de `emLote`: os baús mudam na hora e são avisados uma vez só, no fim. Máquina e Pontinho usam os
// mesmos baús, cada um na sua vez, e nada fica na mão de ninguém entre um turno e outro.
import { CIDADE_SUA as C } from '../dados/cidade.js';
import { ITENS } from '../dados/itens.js';
import { META, METAS, assuntoDe } from '../dados/trabalhos.js';
import { por } from '../bolsa.js';
import { bausDe, valeRegra } from './casas.js';
import { ehComida, gastoPorDia, pontosDeComida } from './comida.js';

const comRegra = (m) => m.cidade.casas.filter((o) => o.cuida && valeRegra(m, o, o.cuida) && bausDe(m, o).length);
const longe = (c, o) => Math.hypot(o.x - c.x, o.z - c.z);
// as casas em que este item se guarda, a mais perto do Carretel primeiro. O que não tem casa própria vai para Geral
export function casasPara(m, i) {
  const casas = comRegra(m).sort((a, b) => longe(m.cidade, a) - longe(m.cidade, b));
  const assunto = assuntoDe(i);
  const dela = (qual) => casas.filter((o) => o.cuida === qual);
  const certas = dela(assunto);
  if (certas.length) return certas;
  // arma sem quartel fica na oficina; e o que o artesão usa no meio do caminho também, se não há casa de coisas gerais
  const oficina = assunto === 'quartel' ? dela('oficina') : [];
  if (oficina.length) return oficina;
  const geral = dela('geral');
  return geral.length || assunto !== 'geral' ? geral : dela('oficina');
}

// ---- os baús mudam juntos
export function emLote(m, faz) {
  if (m.loteDaCidade) return faz();
  m.loteDaCidade = new Set();
  try {
    return faz();
  } finally {
    const mexidos = m.loteDaCidade;
    m.loteDaCidade = null;
    for (const p of mexidos) m.terreno.pecaMudou(p);
  }
}
export const mexeuNo = (m, p) => (m.loteDaCidade ? m.loteDaCidade.add(p) : m.terreno.pecaMudou(p));

// ---- quanto há
export const comum = (e) => !!e && !e.e && !e.ponta && !e.nv;
const serve = (e, i) => comum(e) && e.i === i;
const quantos = (baus, i) => baus.reduce((s, p) => s + p.itens.reduce((n, e) => n + (serve(e, i) ? e.n : 0), 0), 0);
const deComer = (baus) => baus.reduce((s, p) => s + p.itens.reduce((n, e) => n + (e && ehComida(e.i) ? e.n : 0), 0), 0);
// quanto desta casa pode sair. `deixe` conta por coisa; na casa da comida, por tudo o que se come
function sobraNa(m, casa, i) {
  const baus = bausDe(m, casa);
  const ha = quantos(baus, i);
  if (casa.cuida === 'comida') return ehComida(i) ? Math.min(ha, Math.max(0, deComer(baus) - casa.deixe)) : ha;
  return Math.max(0, ha - casa.deixe);
}
export const guardado = (m, i) => comRegra(m).reduce((s, o) => s + quantos(bausDe(m, o), i), 0);
export const disponivel = (m, i) => comRegra(m).reduce((s, o) => s + sobraNa(m, o, i), 0);
export const temPara = (m, receita) => Object.entries(receita).every(([i, n]) => disponivel(m, i) >= n);

// ---- a meta
const metaDa = (casa) => METAS[casa.meta] ?? METAS[META];
export const diasDaMeta = (m) => Math.max(0, ...comRegra(m).filter((o) => o.cuida === 'comida').map((o) => metaDa(o).dias)) || METAS[META].dias;
// quanto da meta deste item já se juntou, de 0 a 1 ou mais; null se não há casa para ele
export function parteDaMeta(m, i) {
  const casas = casasPara(m, i);
  if (!casas.length) return null;
  if (ehComida(i)) return pontosDeComida(m) / Math.max(1, gastoPorDia(m.cidade) || C.fome) / diasDaMeta(m);
  const ha = casas.reduce((s, o) => s + quantos(bausDe(m, o), i), 0);
  return ha / casas.reduce((s, o) => s + metaDa(o).n, 0);
}

// ---- pôr e tirar
// anota no boletim do dia: `entrou` o que veio de fora ou foi feito, `saiu` o que se gastou
export function contarNoDia(m, qual, i, n) {
  const b = m.cidade.hoje[qual];
  b[i] = (b[i] ?? 0) + n;
}
// põe nas casas que cuidam disso. Devolve o que não coube, inteiro como veio, ou null
export function guardar(m, coisa) {
  let resta = { ...coisa };
  for (const casa of casasPara(m, coisa.i))
    for (const p of bausDe(m, casa)) {
      const antes = resta.n;
      const sobra = por(p.itens, resta);
      if ((sobra?.n ?? 0) !== antes) mexeuNo(m, p);
      if (!sobra) return null;
      resta = sobra;
    }
  return resta;
}
export function cabe(m, i, n = 1) {
  const { pilha } = ITENS[i];
  let falta = n;
  for (const casa of casasPara(m, i)) for (const p of bausDe(m, casa)) for (const e of p.itens) falta -= !e ? pilha : e.i === i && pilha > 1 ? Math.max(0, pilha - e.n) : 0;
  return falta <= 0;
}
// tira das casas, sem passar do que cada uma manda deixar. Quem chama já conferiu com `temPara`
function gastar(m, i, n) {
  for (const casa of comRegra(m)) {
    let leva = Math.min(n, sobraNa(m, casa, i));
    n -= leva;
    for (const p of bausDe(m, casa)) {
      if (!leva) break;
      for (let k = p.itens.length - 1; k >= 0 && leva; k--) {
        const e = p.itens[k];
        if (!serve(e, i)) continue;
        const q = Math.min(leva, e.n);
        e.n -= q;
        leva -= q;
        if (!e.n) p.itens[k] = null;
        mexeuNo(m, p);
      }
    }
  }
}
// gasta a receita e guarda o que sai dela, ou não faz nada: se o resultado não cabe, tudo volta a ser como era. Devolve se fez.
// `da` é uma lista de coisas ({ i, n, u? })
export function trocar(m, receita, da = []) {
  if (!temPara(m, receita)) return false;
  const baus = comRegra(m).flatMap((o) => bausDe(m, o));
  const antes = baus.map((p) => p.itens.map((e) => e && { ...e }));
  for (const [i, n] of Object.entries(receita)) gastar(m, i, n);
  if (da.some((coisa) => guardar(m, coisa))) {
    // no mesmo lugar da memória: quem está com a lista do baú na mão continua com a certa
    baus.forEach((p, k) => p.itens.splice(0, p.itens.length, ...antes[k]));
    return false;
  }
  for (const [i, n] of Object.entries(receita)) contarNoDia(m, 'saiu', i, n);
  for (const e of da) contarNoDia(m, 'entrou', e.i, e.n);
  return true;
}
// a ferramenta de alguém: uma peça inteira, com o gasto que ela tem, que passe em `quer`. Entre várias, a mais simples; a boa fica para quem
// joga. Não obedece ao `deixe`, porque ela volta. Devolve a coisa, ou null
function acharUma(m, quer) {
  const todas = comRegra(m).flatMap((o) => bausDe(m, o)).flatMap((p) => p.itens.map((e, k) => ({ p, e, k })));
  return todas.filter(({ e }) => comum(e) && ITENS[e.i].pilha === 1 && quer(e.i)).sort((a, b) => (ITENS[a.e.i].usos ?? 0) - (ITENS[b.e.i].usos ?? 0))[0];
}
export const haUma = (m, quer) => !!acharUma(m, quer);
export function pegarUma(m, quer) {
  const achou = acharUma(m, quer);
  if (!achou) return null;
  achou.p.itens[achou.k] = null;
  mexeuNo(m, achou.p);
  return achou.e;
}
