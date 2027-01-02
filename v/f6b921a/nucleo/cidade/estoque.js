// O que a cidade tem guardado: só os armazéns e os baús da vila, menos o que cada um manda deixar. É por aqui que todo trabalho tira e põe, e só por
// aqui: baú privado não existe para os moradores. Item encantado, com ponta de diamante ou que subiu de nível ninguém pega.
// Cada conta de um turno acontece dentro de `emLote`: os armazéns mudam na hora e são avisados uma vez só, no fim. Máquina e Pontinho usam os
// mesmos armazéns, cada um na sua vez, e nada fica na mão de ninguém entre um turno e outro.
import { CIDADE_SUA as C } from '../dados/cidade.js';
import { ITENS } from '../dados/itens.js';
import { META, METAS, assuntoDe } from '../dados/trabalhos.js';
import { por } from '../bolsa.js';
import { despensasDe, pecaDo, queCuidam, queValem } from './armazens.js';
import { ehComida, gastoPorDia, pontosDeComida } from './comida.js';

const longe = (c, o) => Math.hypot(o.x - c.x, o.z - c.z);
// os armazéns em que este item se guarda, o mais perto do Carretel primeiro. O que não tem armazém próprio vai para o de coisas gerais
export function armazensPara(m, i) {
  const assunto = assuntoDe(i);
  const de = (qual) => queCuidam(m, qual).sort((a, b) => longe(m.cidade, a) - longe(m.cidade, b));
  const certos = de(assunto);
  if (certos.length) return certos;
  // arma sem quartel fica na oficina; e o que o artesão usa no meio do caminho também, se não há um de coisas gerais
  const oficina = assunto === 'quartel' ? de('oficina') : [];
  if (oficina.length) return oficina;
  const geral = de('geral');
  return geral.length || assunto !== 'geral' ? geral : de('oficina');
}

// ---- os armazéns mudam juntos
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
const quantos = (p, i) => p.itens.reduce((n, e) => n + (serve(e, i) ? e.n : 0), 0);
const deComer = (p) => p.itens.reduce((n, e) => n + (e && ehComida(e.i) ? e.n : 0), 0);
// quanto deste armazém pode sair. `deixe` conta por coisa; da comida, por tudo o que se come
function sobraNo(m, a, i) {
  const p = pecaDo(m, a);
  const ha = quantos(p, i);
  if (ehComida(i)) return Math.min(ha, Math.max(0, deComer(p) - a.deixe));
  return a.cuida === 'comida' ? ha : Math.max(0, ha - a.deixe);
}
export const guardado = (m, i) => queValem(m).reduce((s, a) => s + quantos(pecaDo(m, a), i), 0);
export const disponivel = (m, i) => queValem(m).reduce((s, a) => s + sobraNo(m, a, i), 0);
export const temPara = (m, receita) => Object.entries(receita).every(([i, n]) => disponivel(m, i) >= n);

// ---- a meta
const metaDa = (a) => METAS[a.meta] ?? METAS[META];
export const diasDaMeta = (m) => Math.max(0, ...despensasDe(m).map((a) => metaDa(a).dias)) || METAS[META].dias;
// quanto da meta deste item já se juntou, de 0 a 1 ou mais; null se não há armazém para ele
export function parteDaMeta(m, i) {
  const l = armazensPara(m, i);
  if (!l.length) return null;
  if (ehComida(i)) return pontosDeComida(m) / Math.max(1, gastoPorDia(m.cidade) || C.fome) / diasDaMeta(m);
  return l.reduce((s, a) => s + quantos(pecaDo(m, a), i), 0) / l.reduce((s, a) => s + metaDa(a).n, 0);
}

// ---- pôr e tirar
// anota no boletim do dia: `entrou` o que veio de fora ou foi feito, `saiu` o que se gastou
export function contarNoDia(m, qual, i, n) {
  const b = m.cidade.hoje[qual];
  b[i] = (b[i] ?? 0) + n;
}
// põe nos armazéns que cuidam disso. Devolve o que não coube, inteiro como veio, ou null
export function guardar(m, coisa) {
  let resta = { ...coisa };
  for (const a of armazensPara(m, coisa.i)) {
    const p = pecaDo(m, a);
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
  for (const a of armazensPara(m, i)) for (const e of pecaDo(m, a).itens) falta -= !e ? pilha : e.i === i && pilha > 1 ? Math.max(0, pilha - e.n) : 0;
  return falta <= 0;
}
// tira dos armazéns, sem passar do que cada um manda deixar. Quem chama já conferiu com `temPara`
function gastar(m, i, n) {
  for (const a of queValem(m)) {
    const p = pecaDo(m, a);
    let leva = Math.min(n, sobraNo(m, a, i));
    n -= leva;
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
// gasta a receita e guarda o que sai dela, ou não faz nada: se o resultado não cabe, tudo volta a ser como era. Devolve se fez.
// `da` é uma lista de coisas ({ i, n, u? })
export function trocar(m, receita, da = []) {
  if (!temPara(m, receita)) return false;
  const pecas = queValem(m).map((a) => pecaDo(m, a));
  const antes = pecas.map((p) => p.itens.map((e) => e && { ...e }));
  for (const [i, n] of Object.entries(receita)) gastar(m, i, n);
  if (da.some((coisa) => guardar(m, coisa))) {
    // no mesmo lugar da memória: quem está com a lista do armazém na mão continua com a certa
    pecas.forEach((p, k) => p.itens.splice(0, p.itens.length, ...antes[k]));
    return false;
  }
  for (const [i, n] of Object.entries(receita)) contarNoDia(m, 'saiu', i, n);
  for (const e of da) contarNoDia(m, 'entrou', e.i, e.n);
  return true;
}
// a ferramenta de alguém: uma peça inteira, com o gasto que ela tem, que passe em `quer`. Entre várias, a mais simples; a boa fica para quem
// joga. Não obedece ao `deixe`, porque ela volta. Devolve a coisa, ou null
function acharUma(m, quer) {
  const todas = queValem(m).map((a) => pecaDo(m, a)).flatMap((p) => p.itens.map((e, k) => ({ p, e, k })));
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
