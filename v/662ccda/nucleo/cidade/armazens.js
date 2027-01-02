// Os armazéns da cidade de quem joga: o único lugar em que morador põe e tira. Baú é de quem joga, e nenhuma conta da cidade olha para ele. A
// cidade lembra de cada armazém o lugar e a regra (`m.cidade.armazens`: o que guarda, quanto juntar e quanto deixar); a peça de cada um, que tem
// as coisas dentro, fica em `m.armazens`, refeita com as casas (./casas.js).
import { CIDADE_SUA as C } from '../dados/cidade.js';
import { PECAS } from '../dados/itens.js';
import { CUIDA, ORDEM_DOS_ARMAZENS } from '../dados/trabalhos.js';

export const ehArmazem = (p) => !!PECAS[p.tipo].armazem && !p.vila;
const numero = (a) => Number(a.id.slice(1));
const ali = (a) => (p) => p.x === a.x && p.z === a.z;

// muda o que ele guarda. A lista do artesão de um mundo salvo antes dos armazéns vai para a primeira oficina
export function cuidar(m, a, qual) {
  if (a.cuida !== qual) a.deixe = CUIDA[qual].deixe;
  a.cuida = qual;
  if (qual !== 'oficina' || a.manter.length || !m.cidade.listaVelha.length) return;
  a.manter = m.cidade.listaVelha;
  m.cidade.listaVelha = [];
}
// refaz a lista. `pecas`: tudo o que está na área da cidade
export function contarArmazens(m, pecas) {
  const c = m.cidade;
  const achados = pecas.filter(ehArmazem);
  // continua lembrado o que só ficou fora da área e o que o construtor ainda vai refazer
  const fica = (a) => achados.some(ali(a)) || c.quebradas.some((q) => PECAS[q.tipo].armazem && ali(a)(q)) || [m.terreno.celas.get(`${a.x},${a.z}`)].some((p) => p && ehArmazem(p) && ali(a)(p));
  c.armazens = c.armazens.filter(fica);
  c.prox = Math.max(c.prox, ...c.armazens.map((a) => numero(a) + 1));
  for (const p of achados) {
    if (c.armazens.length >= C.max.armazens || c.armazens.some(ali(p))) continue;
    const a = { id: `a${c.prox++}`, x: p.x, z: p.z, nome: p.nome ?? '', cuida: null, meta: null, deixe: 0, manter: [] };
    cuidar(m, a, ORDEM_DOS_ARMAZENS.find((k) => !c.armazens.some((o) => o.cuida === k)) ?? 'geral');
    c.armazens.push(a);
    c.tinhaRegra = false; // quem tinha baú com regra já sabe do armazém
    m.evento('armazemPronto', p.x + 1, p.z + 1, { cuida: a.cuida, todos: true });
  }
  m.armazens = new Map(c.armazens.map((a) => [a.id, achados.find(ali(a))]).filter(([, p]) => p));
  for (const a of c.armazens) if (a.nome) nomearArmazem(m, a, a.nome); // o refeito pelo construtor, e o de antes de o nome aparecer no mundo
}
// o nome dele é um só: o que se escreve na janela (`p.nome`, que aparece em cima dele) e o da folha Armazéns (`a.nome`)
export function batizarArmazem(m, p) {
  const a = PECAS[p.tipo].armazem && m.cidade?.armazens.find(ali(p));
  if (!a) return;
  a.nome = p.nome ?? '';
  m.cidadeMexida = (m.cidadeMexida ?? 0) + 1;
}
export function nomearArmazem(m, a, nome) {
  a.nome = nome;
  const p = pecaDo(m, a);
  if (!p || (p.nome ?? '') === nome) return;
  if (nome) p.nome = nome;
  else delete p.nome;
  m.terreno.pecaMudou(p);
}
// um armazém mudou de lugar: a regra vai junto
export function moveuArmazem(m, de, para) {
  const a = PECAS[de.tipo].armazem && m.cidade.armazens.find(ali(de));
  if (a) Object.assign(a, { x: para.x, z: para.z });
}

// a construção dele, se está de pé e na área da cidade. Entre uma contagem e outra ele pode ter sido desmontado: aí já não vale
export function pecaDo(m, a) {
  const p = m.armazens?.get(a.id);
  return p && m.terreno.peca(p.id) === p ? p : null;
}
export const queValem = (m) => m.cidade.armazens.filter((a) => pecaDo(m, a));
export const queCuidam = (m, qual) => queValem(m).filter((a) => a.cuida === qual);
// de onde sai a ceia: os de comida ou, sem nenhum, os de coisas gerais, que é onde ela vai parar
export function despensasDe(m) {
  const certas = queCuidam(m, 'comida');
  return certas.length ? certas : queCuidam(m, 'geral');
}
