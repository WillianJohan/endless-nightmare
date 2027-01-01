// Quem bate à porta da cidade de quem joga: quando vem, quem é e do que gosta.
import { CIDADE_SUA as C } from '../dados/cidade.js';
import { ARMA_FORTE, TIPOS } from '../dados/gente.js';
import { JEITOS, PUXA, VOCACOES } from '../dados/jeitos.js';
import { DIA, diaDe } from '../dados/regras.js';
import { FAMA } from '../dados/fama.js';
import { melhorFama } from '../fama.js';
import { sortearPessoa } from '../pessoa.js';
import { limparMorador } from '../salvo/mundo/cidade.js';
import { gastoPorDia, pontosDeComida } from './comida.js';

const { pedido: P } = C;
// { nome: peso } -> um nome
function pesado(m, pesos) {
  const l = Object.entries(pesos);
  let r = m.sorte() * l.reduce((s, [, n]) => s + n, 0);
  return (l.find(([, n]) => (r -= n) < 0) ?? l[0])[0];
}
const semNulos = (o) => Object.fromEntries(Object.entries(o).filter(([, n]) => n > 0));
// a vocação, o que detesta e as duas tendências
export function sortearJeito(m, tipo) {
  const voc = pesado(m, Object.fromEntries(Object.keys(VOCACOES).map((v) => [v, PUXA[tipo]?.[v] ?? 1])));
  const odeia = pesado(m, semNulos(Object.fromEntries(Object.keys(VOCACOES).map((v) => [v, v === voc ? 0 : 1]))));
  const um = pesado(m, Object.fromEntries(Object.entries(JEITOS).map(([j, d]) => [j, d.peso])));
  const dois = pesado(m, semNulos(Object.fromEntries(Object.entries(JEITOS).map(([j, d]) => [j, j === um || d.contra === um ? 0 : d.peso]))));
  return { voc, odeia, jeitos: [um, dois] };
}
// malvistos, vocês atraem mais bandido: ele passa a ser uma parte certa dos que pedem
function tiposDeHoje(m) {
  if (melhorFama(m) > -25) return P.tipos;
  const outros = Object.entries(P.tipos).reduce((s, [t, n]) => s + (t === 'bandido' ? 0 : n), 0);
  return { ...P.tipos, bandido: (outros * FAMA.bandidos) / (1 - FAMA.bandidos) };
}
export function sortearVizinho(m, tipo = pesado(m, tiposDeHoje(m))) {
  const id = `v${m.prox++}`;
  const { armas, fortes } = TIPOS[tipo];
  // sem xará na cidade: sorteia outra pessoa enquanto o nome já for de alguém
  const c = m.cidade;
  const nomes = new Set([...(c?.gente ?? []), ...(c?.pedidos ?? [])].map((g) => g.nome));
  let pessoa = sortearPessoa(tipo, `${m.semente}|${id}`, { mora: true });
  for (let k = 1; k < 40 && nomes.has(pessoa.nome); k++) pessoa = sortearPessoa(tipo, `${m.semente}|${id}|${k}`, { mora: true });
  const de = fortes && diaDe(m.tempo) >= ARMA_FORTE ? fortes : armas;
  return limparMorador({ id, humor: tipo, ...pessoa, arma: de[Math.floor(m.sorte() * de.length)], ...sortearJeito(m, tipo) });
}
// o que falta para vir gente, com tantas camas vagas: null, 'cheia', 'cama', 'segura' ou 'comida'
function falta(m, vagas) {
  const c = m.cidade;
  if (c.gente.length >= C.max.gente) return 'cheia';
  if (vagas <= 0) return 'cama';
  if (c.segura < P.segura) return 'segura';
  return pontosDeComida(m) < gastoPorDia(c) ? 'comida' : null;
}
// a regra: quem já está a caminho tem a cama dele guardada
export const oQueAfasta = (m) => falta(m, m.vagas - m.cidade.pedidos.length);
// para mostrar: a cama guardada continua livre, e o que se diz é que alguém vem
export const oQueFalta = (m) => falta(m, m.vagas);
// quem ainda não apareceu vem 'hoje' ou 'amanha'? null se não vem ninguém
export function quandoVem(m) {
  const vem = m.cidade.pedidos.filter((g) => !g.ate);
  if (!vem.length) return null;
  const hoje = m.tempo % DIA.total <= P.ultima;
  return hoje && vem.some((g) => diaDe(g.chega) <= diaDe(m.tempo)) ? 'hoje' : 'amanha';
}
// ao amanhecer: alguém resolve vir hoje? Devolve o pedido, ou null
export function chamarVizinho(m, t) {
  const c = m.cidade;
  if (c.pedidos.length >= C.max.pedidos || oQueAfasta(m)) return null;
  if (c.sem < P.certeza && m.sorte() >= Math.min(P.ate, c.segura / 100 + melhorFama(m) / FAMA.vizinho)) {
    c.sem++;
    return null;
  }
  c.sem = 0;
  const g = { ...sortearVizinho(m), chega: t + m.sorte() * P.chega, ate: 0 };
  c.pedidos.push(g);
  return g;
}
