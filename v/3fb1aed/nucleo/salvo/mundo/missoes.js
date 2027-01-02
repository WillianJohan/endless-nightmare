// As missões em andamento, o quadro de hoje de cada lugar e quem pagou o pedágio. Também serve para começar: sem nada, devolve tudo vazio.
// O que estiver torto fica de fora, e a missão sem dono ou sem fim não entra: ela ficaria para sempre na tela.
import { BICHOS } from '../../dados/bichos.js';
import { FACCOES } from '../../dados/faccoes.js';
import { TIPOS } from '../../dados/gente.js';
import { ANTIGO } from '../../dados/nivel.js';
import { ITENS } from '../../dados/itens.js';
import { QUADRO as Q, RARAS, TROCAS_DO_QUADRO } from '../../dados/missoes.js';
import { VIAJANTE } from '../../dados/viajantes.js';
import { skinGuardada } from '../../pessoa.js';
import { LONGE, texto } from '../comum.js';

const TIPO = ['caca', 'avesso', 'monstrao', 'trazer', 'recado', 'procurado', 'escolta', 'pedido', 'bau', 'cobrar', 'contrabando', 'vigilia'];
const COM_COISA = ['trazer', 'pedido', 'contrabando'];
const LUGAR = /^(vila:inicio|(vila|cidade):-?\d{1,7},-?\d{1,7}|cidade)$/;
const PESSOA = /^p\d{1,12}$/;
const objeto = (v) => !!v && typeof v === 'object' && !Array.isArray(v);
const inteiro = (v, de, ate) => (Number.isInteger(v) && v >= de && v <= ate ? v : null);
const tem = (l, k) => typeof k === 'string' && Object.hasOwn(l, k);
const ponto = (v) => typeof v === 'number' && Number.isFinite(v) && Math.abs(v) <= LONGE;
const coisas = (l) => (Array.isArray(l) ? l : []).filter((e) => Array.isArray(e) && tem(ITENS, e[0]) && inteiro(e[1], 1, 99)).slice(0, 3).map(([i, n]) => [i, n]);

function limparPaga(v) {
  if (!objeto(v)) return null;
  const itens = coisas(v.itens);
  const fio = inteiro(v.fio, 1, 999) ?? (inteiro(v.nivel, 1, 9) ?? 0) * ANTIGO.fio; // a missão de quando se pagava em nível
  const conf = inteiro(v.conf, 1, 50);
  return fio || itens.length || conf ? { ...(fio && { fio }), ...(itens.length && { itens }), ...(conf && { conf }) } : null;
}
function limparVai(v) {
  return objeto(v) && ponto(v.x) && ponto(v.z) && (v.id === null || LUGAR.test(v.id)) ? { id: v.id, nome: texto(v.nome, 40), x: v.x, z: v.z } : null;
}
function limparGente(v, ativa) {
  if (!objeto(v) || !tem(TIPOS, v.humor)) return null;
  const id = /^v\d{1,12}$/.test(v.id) ? v.id : null;
  if (ativa && !id) return null;
  const arma = tem(ITENS, v.arma) && ITENS[v.arma].mao?.dano && ITENS[v.arma].mao.alcance ? v.arma : TIPOS[v.humor].armas[0];
  const max = VIAJANTE.vida[v.humor];
  return { humor: v.humor, nome: texto(v.nome, 32).trim() || 'Alguém', skin: skinGuardada(v.skin, v.humor, id ?? 'missao', {}), arma, ...(ativa && { id, vida: typeof v.vida === 'number' && v.vida >= 1 && v.vida <= max ? v.vida : null }) };
}
// o que a oferta e a missão pega têm em comum, ou null
function limparMissao(v, ativa) {
  if (!objeto(v) || !TIPO.includes(v.tipo)) return null;
  const n = inteiro(v.n, 1, 200);
  const paga = limparPaga(v.paga);
  const vai = limparVai(v.vai);
  const gente = limparGente(v.gente, ativa);
  const quem = objeto(v.quem) && /^v\d{1,12}$/.test(v.quem.id) ? { id: v.quem.id, nome: texto(v.quem.nome, 14) } : null;
  const falta =
    !n || !paga || (v.tipo === 'caca' && !tem(BICHOS, v.alvo)) || (COM_COISA.includes(v.tipo) && !tem(ITENS, v.i)) || (v.tipo === 'pedido' && !quem) ||
    (['recado', 'procurado', 'escolta'].includes(v.tipo) && !vai) || (['recado', 'escolta'].includes(v.tipo) && !vai.id) || (['procurado', 'escolta'].includes(v.tipo) && !gente);
  if (falta) return null;
  return {
    tipo: v.tipo, fac: tem(FACCOES, v.fac) ? v.fac : null, contra: tem(FACCOES, v.contra) ? v.contra : null, n, paga,
    ...(v.tipo === 'caca' && { alvo: v.alvo }), ...(COM_COISA.includes(v.tipo) && { i: v.i }), ...(vai && { vai }), ...(gente && { gente }), ...(quem && { quem }),
  };
}
function limparAtiva(v) {
  const mi = limparMissao(v, true);
  if (!mi || !/^m\d{1,9}$/.test(v.id) || !PESSOA.test(v.por) || typeof v.ate !== 'number' || !(v.ate > 0 && v.ate < 1e12)) return null;
  return { ...mi, id: v.id, por: v.por, ate: v.ate, feito: inteiro(v.feito, 0, mi.n) ?? 0, ajudou: [...new Set((Array.isArray(v.ajudou) ? v.ajudou : []).filter((id) => PESSOA.test(id)))].slice(0, 50) };
}
const limparTrocas = (l, de, max, vezes) =>
  (Array.isArray(l) ? l : []).filter((t) => Array.isArray(t) && inteiro(t[0], 0, de.length - 1) !== null && inteiro(t[1], 0, vezes) !== null).slice(0, max).map(([k, n]) => [k, n]);
function limparQuadro(v) {
  if (!objeto(v) || !inteiro(v.dia, 1, 1e7) || !Array.isArray(v.ofertas)) return null;
  const ofertas = v.ofertas.slice(0, 12).flatMap((o) => {
    const mi = limparMissao(o, false);
    return mi && /^\d{1,7}:\d{1,2}$/.test(o.id) ? [{ id: o.id, ...mi, pega: o.pega === true }] : [];
  });
  return { dia: v.dia, ofertas, trocas: limparTrocas(v.trocas, TROCAS_DO_QUADRO, Q.trocas, Q.vezes), raras: limparTrocas(v.raras, RARAS, 1, 1) };
}
export function limparMissoes(v) {
  const d = objeto(v) ? v : {};
  const ativas = [];
  for (const mi of (Array.isArray(d.ativas) ? d.ativas : []).slice(0, 40).map(limparAtiva)) if (mi && ativas.length < Q.porSala && !ativas.some((o) => o.id === mi.id)) ativas.push(mi);
  const maior = Math.max(0, ...ativas.map((mi) => Number(mi.id.slice(1))));
  return {
    prox: Math.max(maior + 1, inteiro(d.prox, 1, 1e9) ?? 1),
    ativas,
    quadros: new Map(Object.entries(objeto(d.quadros) ? d.quadros : {}).filter(([id]) => LUGAR.test(id)).slice(-40).map(([id, q]) => [id, limparQuadro(q)]).filter(([, q]) => q)),
    pagou: Object.fromEntries(Object.entries(objeto(d.pagou) ? d.pagou : {}).filter(([id, dia]) => PESSOA.test(id) && inteiro(dia, 1, 1e7)).slice(0, 200)),
  };
}
// no arquivo, os quadros são um objeto; no mundo aberto, um Map
export const missoes = { campo: 'missoes', limpar: (v) => { const o = limparMissoes(v); return { ...o, quadros: Object.fromEntries(o.quadros) }; } };
