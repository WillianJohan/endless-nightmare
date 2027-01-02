// Os armazéns da cidade de quem joga: o único lugar em que morador põe e tira. Vale como um deles o baú que alguém pôs para a vila; o baú privado,
// que é como todo baú começa, nenhuma conta da cidade olha. A cidade lembra de cada um o lugar e a regra (`m.cidade.armazens`: o que guarda,
// quanto juntar e quanto deixar; `bau`, se é um baú). Estar nessa lista é o que faz o baú ser da vila. A peça de cada um, que tem as coisas
// dentro, fica em `m.armazens`, refeita com as casas (./casas.js).
import { CIDADE_SUA as C } from '../dados/cidade.js';
import { PECAS } from '../dados/itens.js';
import { CUIDA, ORDEM_DOS_ARMAZENS } from '../dados/trabalhos.js';
import { camadaDe, noTerreo } from '../andares.js';
import { distPeca } from '../terreno.js';
import { carreteisDe } from './area.js';

export const ehArmazem = (p) => !!PECAS[p.tipo].armazem && !p.vila;
const numero = (a) => Number(a.id.slice(1));
// a peça `p` é a deste registro? No lugar de um baú da vila pode haver agora um armazém, e o contrário
const dele = (a) => (p) => p.x === a.x && p.z === a.z && !p.vila && !!PECAS[p.tipo][a.bau ? 'podeSerDaVila' : 'armazem'];
// o baú que pode ser da vila; o das vilas do mapa não muda de dono
export const podeSerDaVila = (p) => !!PECAS[p.tipo].podeSerDaVila && !p.vila;
// o registro de um armazém ou baú da vila; null no baú privado
export const armazemDe = (m, p) => m.cidade?.armazens.find((a) => dele(a)(p)) ?? null;
// a construção está na área da cidade? A mesma conta de `pecasDaCidade` (./casas.js), para uma só. `c` pode ser o retrato
export const pecaNaCidade = (c, p) => camadaDe(p.z) !== 'caverna' && carreteisDe(c).some((o) => distPeca({ ...p, z: noTerreo(p.z) }, o.x + 0.5, o.z + 0.5) <= C.raio);

// muda o que ele guarda. A lista do artesão de um mundo salvo antes dos armazéns vai para a primeira oficina
export function cuidar(m, a, qual) {
  if (a.cuida !== qual) a.deixe = CUIDA[qual].deixe;
  a.cuida = qual;
  if (qual !== 'oficina' || a.manter.length || !m.cidade.listaVelha.length) return;
  a.manter = m.cidade.listaVelha;
  m.cidade.listaVelha = [];
}
function anotar(m, p, bau) {
  const c = m.cidade;
  const a = { id: `a${c.prox++}`, x: p.x, z: p.z, nome: p.nome ?? '', bau, cuida: null, meta: null, deixe: 0, manter: [] };
  cuidar(m, a, ORDEM_DOS_ARMAZENS.find((k) => !c.armazens.some((o) => o.cuida === k)) ?? 'geral');
  c.armazens.push(a);
  c.tinhaRegra = false; // quem tinha baú com regra já sabe como é agora
  return a;
}
const quantos = (c, bau) => c.armazens.filter((a) => a.bau === bau).length;
// refaz a lista. `pecas`: tudo o que está na área da cidade
export function contarArmazens(m, pecas) {
  const c = m.cidade;
  const achados = pecas.filter((p) => ehArmazem(p) || podeSerDaVila(p));
  // continua lembrado o que só ficou fora da área e o que o construtor ainda vai refazer
  const fica = (a) => achados.some(dele(a)) || c.quebradas.some(dele(a)) || [m.terreno.celas.get(`${a.x},${a.z}`)].some((p) => p && dele(a)(p));
  c.armazens = c.armazens.filter(fica);
  c.prox = Math.max(c.prox, ...c.armazens.map((a) => numero(a) + 1));
  for (const p of achados) {
    // o armazém entra sozinho; o baú, só quando alguém o põe para a vila (`porNaVila`)
    if (!ehArmazem(p) || armazemDe(m, p) || quantos(c, false) >= C.max.armazens) continue;
    const a = anotar(m, p, false);
    m.evento('armazemPronto', p.x + 1, p.z + 1, { cuida: a.cuida, todos: true });
  }
  m.armazens = new Map(c.armazens.map((a) => [a.id, achados.find(dele(a))]).filter(([, p]) => p));
  for (const a of c.armazens) if (a.nome) nomearArmazem(m, a, a.nome); // o refeito pelo construtor, e o de antes de o nome aparecer no mundo
}
// põe um baú para a vila, ou o faz voltar a ser privado. O que está dentro fica dentro. Devolve o que impede, ou null
export function porNaVila(m, p, sim) {
  const c = m.cidade;
  const a = armazemDe(m, p);
  if (sim === !!a) return null;
  if (!sim) esquecerBau(m, p);
  else if (!pecaNaCidade(c, p)) return 'foraDaCidade';
  else if (quantos(c, true) >= C.max.bausDaVila) return 'bausDemais';
  else anotar(m, p, true);
  return null;
}
// este baú deixou de ser da vila, ou um novo ficou no lugar de um que era: baú novo é privado
export function esquecerBau(m, p) {
  const a = podeSerDaVila(p) && armazemDe(m, p);
  if (!a) return;
  m.cidade.armazens = m.cidade.armazens.filter((o) => o !== a);
  m.armazens?.delete(a.id);
}
// o nome dele é um só: o que se escreve na janela (`p.nome`, que aparece em cima dele) e o da folha Armazéns (`a.nome`)
export function batizarArmazem(m, p) {
  const a = armazemDe(m, p);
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
// um armazém ou baú mudou de lugar: a regra vai junto, e a de um que quebrou ali não passa para ele
export function moveuArmazem(m, de, para) {
  if (!ehArmazem(de) && !podeSerDaVila(de)) return;
  const a = armazemDe(m, de);
  const c = m.cidade;
  c.armazens = c.armazens.filter((o) => o === a || !dele(o)(para));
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
