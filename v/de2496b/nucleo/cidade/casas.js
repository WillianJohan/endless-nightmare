// As casas da cidade de quem joga. Ninguém as registra: é casa toda área fechada por paredes com uma cama dentro, com ou sem telhado, o
// cômodo fechado e coberto com baú, e a casa pronta ou barraca, dentro do alcance; os baús ao ar livre formam uma só, o Quintal. A cidade guarda de cada uma um quadrado de dentro e o nome
// (`m.cidade.casas`); o que se vê agora (camas, baús, porta, se está aberta) fica em `m.casas`, e quem dorme onde, em `m.leitos`.
import { CIDADE_SUA as C } from '../dados/cidade.js';
import { PECAS } from '../dados/itens.js';
import { ANDAR, ANDARES, camadaDe, noTerreo } from '../andares.js';
import { beirasDe, chaveBeira, comodo } from '../casa.js';
import { pecasPerto } from '../comandos/comum.js';
import { soDela } from '../maquinas.js';
import { medidas } from '../terreno.js';
import { carreteisDe, marcaDaArea, tetoDe } from './area.js';
import { armazemDe, contarArmazens, ehArmazem } from './armazens.js';
import { acharVaos } from './vaos.js';

// tudo o que está construído no alcance dos Carretéis da cidade `c`, em todos os andares, uma vez cada
export function pecasDaCidade(terreno, c) {
  const todos = carreteisDe(c);
  const l = Array.from({ length: ANDARES + 1 }, (_, n) => todos.flatMap((o) => pecasPerto(terreno, { x: o.x + 0.5, z: o.z + 0.5 + n * ANDAR }, C.raio))).flat();
  return todos.length > 1 ? [...new Set(l)] : l;
}
// o baú, privado ou da vila: os dois contam para achar a casa. Minerador, galinheiro, cocho, costuradeira, torre e armazém também guardam coisa, mas não são baú
export const ehBau = (p) => {
  const d = PECAS[p.tipo];
  return !!p.itens && !!d.guarda && !p.vila && !ehArmazem(p) && !soDela(p.tipo) && !d.ninho && !d.minera;
};
// só os privados, em que morador não mexe: o que é da vila conta como armazém (./armazens.js)
export const bausDe = (m, casa) => (m.casas?.get(casa.id)?.baus ?? []).filter((p) => !armazemDe(m, p));

const temCama = (t, celas) => celas.some(([x, z]) => {
  const p = t.celas.get(`${x},${z}`);
  return !!p && !p.vila && !!PECAS[p.tipo].camas && !!PECAS[p.tipo].dentro;
});
function achar(t, c) {
  const achadas = [];
  const porCela = new Map(); // quadrado -> a casa em que ele está, ou null se é ao ar livre
  let quintal = null;
  for (const p of pecasDaCidade(t, c)) {
    const { camas, dentro } = PECAS[p.tipo];
    const bau = ehBau(p);
    if (p.vila || (!camas && !bau)) continue;
    if (camas && !dentro) {
      const { w, h } = medidas(p);
      achadas.push({ tipo: 'pronta', x: p.x, z: p.z, tem: (o) => o.x >= p.x && o.x < p.x + w && o.z >= p.z && o.z < p.z + h, camas: [p], baus: bau ? [p] : [], porta: { x: p.x + w / 2, z: p.z + h } });
      continue;
    }
    const k = `${p.x},${p.z}`;
    if (!porCela.has(k)) {
      const celas = comodo(t, p.x, p.z);
      // a cama faz da área fechada uma casa; só com baú, ela precisa de telhado para não ser quintal
      if (!celas || !(celas.every(([x, z]) => t.coberto(x, z)) || temCama(t, celas))) porCela.set(k, null);
      else {
        const [x, z] = celas.find((q) => !t.celas.has(String(q))) ?? [p.x, p.z];
        const nova = { tipo: 'comodo', x, z, celas, camas: [], baus: [], tem: (o) => porCela.get(`${o.x},${o.z}`) === nova, porta: portaDe(t, celas) ?? { x: x + 0.5, z: z + 0.5 } };
        for (const q of celas) porCela.set(String(q), nova);
        achadas.push(nova);
      }
    }
    let casa = porCela.get(k);
    if (!casa) {
      if (!bau) continue; // cama ao relento não é casa
      if (!quintal) achadas.push((quintal = { tipo: 'quintal', x: p.x, z: p.z, tem: () => false, camas: [], baus: [], porta: { x: p.x + 0.5, z: p.z + 0.5 } }));
      casa = quintal;
    }
    if (camas) casa.camas.push(p);
    if (bau) casa.baus.push(p);
  }
  return achadas;
}
// o meio da porta que dá para fora
function portaDe(t, celas) {
  const dentro = new Set(celas.map(String));
  for (const [a, b] of celas)
    for (const [x, z, g, fora] of beirasDe(a, b)) {
      const p = t.beiras.get(chaveBeira(x, z, g));
      if (p && PECAS[p.tipo].porta && !dentro.has(String(fora))) return g ? { x, z: z + 0.5 } : { x: x + 0.5, z };
    }
  return null;
}

// as camas marcadas por gente da sala: peça -> quantos
function camasDaSala(m) {
  const conta = new Map();
  for (const { cama } of Object.values(m.jogadores)) if (cama) conta.set(cama.id, (conta.get(cama.id) ?? 0) + 1);
  return conta;
}
// quantos moradores cabem nestas camas, fora as que são de alguém da sala
export function lugaresDe(m, camas) {
  const nossas = camasDaSala(m);
  return camas.reduce((s, p) => s + Math.max(0, PECAS[p.tipo].camas - (nossas.get(p.id) ?? 0)), 0);
}
const numero = (casa) => Number(casa.id.slice(1));
const distancia = (c, o) => Math.hypot(o.x - c.x, noTerreo(o.z) - c.z) + camadaDe(o.z) * 4;

// refaz a lista. Casa lembrada continua a mesma enquanto o quadrado dela estiver dentro de uma
function contar(m, c, nossas) {
  const achadas = achar(m.terreno, c);
  const usadas = new Map(); // casa achada -> a que ficou com ela
  const casas = new Map();
  const juntou = new Map(); // casa que virou parte de outra -> a mais antiga
  for (const casa of [...c.casas].sort((a, b) => numero(a) - numero(b))) {
    const a = achadas.find((q) => (casa.fora ? q.tipo === 'quintal' : q.tem(casa)));
    if (a && usadas.has(a)) juntou.set(casa.id, usadas.get(a));
    else if (a) {
      usadas.set(a, casa.id);
      casas.set(casa.id, a);
    } else casas.set(casa.id, { tipo: casa.fora ? 'quintal' : 'comodo', x: casa.x, z: casa.z, camas: [], baus: [], aberta: true, porta: { x: casa.x + 0.5, z: casa.z + 0.5 } });
  }
  for (const g of c.gente) g.casa = juntou.get(g.casa) ?? g.casa;
  // some da lista só a que se perdeu e não tinha nome nem morador
  const fica = (o) => !juntou.has(o.id) && (!casas.get(o.id).aberta || o.nome || c.gente.some((g) => g.casa === o.id));
  c.casas = c.casas.filter(fica);
  c.prox = Math.max(c.prox, ...c.casas.map((o) => numero(o) + 1));
  for (const a of achadas) {
    if (usadas.has(a) || c.casas.length >= tetoDe(c, 'casas')) continue;
    const casa = { id: `c${c.prox++}`, x: a.x, z: a.z, nome: '', nossa: a.camas.some((p) => nossas.has(p.id)), fora: a.tipo === 'quintal' };
    c.casas.push(casa);
    casas.set(casa.id, a);
  }
  m.casas = new Map(c.casas.map((o) => [o.id, casas.get(o.id)]));
}
// cada um na sua cama: quem foi posto por alguém primeiro, depois quem já tem casa, e o resto na mais perto do Carretel que tenha vaga
function deitar(m, c, nossas) {
  const vagas = new Map();
  for (const casa of c.casas) {
    const { camas, aberta } = m.casas.get(casa.id);
    vagas.set(casa.id, casa.nossa || aberta ? [] : camas.flatMap((p) => Array(Math.max(0, PECAS[p.tipo].camas - (nossas.get(p.id) ?? 0))).fill(p)));
  }
  m.leitos = new Map();
  const ocupar = (g, id) => {
    const p = vagas.get(id)?.shift();
    if (!p) return false;
    g.casa = id;
    m.leitos.set(g.id, p);
    return true;
  };
  const sem = (g) => !m.leitos.has(g.id);
  for (const g of c.gente) if (g.fixa) ocupar(g, g.casa);
  for (const g of c.gente) if (sem(g) && g.casa) ocupar(g, g.casa);
  const ordem = [...c.casas].sort((a, b) => distancia(c, a) - distancia(c, b));
  for (const g of c.gente) {
    if (!sem(g) || ordem.some((o) => ocupar(g, o.id))) continue;
    // sem vaga em lugar nenhum: continua onde está, dormindo no chão, a não ser que a casa seja só de quem joga
    if (c.casas.find((o) => o.id === g.casa)?.nossa !== false) g.casa = null;
  }
  m.vagas = [...vagas.values()].reduce((n, l) => n + l.length, 0);
}
// de onde se procura a parede que falta: as casas abertas e as camas de morador que não estão em cômodo nenhum
const quaseCasas = (m, c) => [
  ...c.casas.filter((o) => !o.fora && m.casas.get(o.id).aberta),
  ...pecasDaCidade(m.terreno, c).filter((p) => !p.vila && PECAS[p.tipo].camas && PECAS[p.tipo].dentro && lugaresDe(m, [p]) > 0),
];
export function conferirCasas(m) {
  const c = m.cidade;
  if (!c) return;
  const nossas = camasDaSala(m);
  contar(m, c, nossas);
  deitar(m, c, nossas);
  contarArmazens(m, pecasDaCidade(m.terreno, c));
  m.vaos = acharVaos(m.terreno, quaseCasas(m, c));
  m.casasEm = marca(m);
}
// o que, mudando, pede outra contagem
const marca = (m) => `${m.terreno.obras}|${marcaDaArea(m.cidade)}|${m.cidade.gente.map((g) => g.id)}|${[...camasDaSala(m)]}`;
// a cada passo do mundo: só refaz se algo mudou, e no máximo a cada 2 segundos
export function cuidarDasCasas(m) {
  if (!m.cidade || (m.casas && m.passos % C.confere)) return;
  if (!m.casas || m.casasEm !== marca(m)) conferirCasas(m);
}
// uma peça mudou de lugar: a casa que ela é vai junto
export function moveuCasa(m, de, para) {
  const { camas, dentro } = PECAS[de.tipo];
  if (!camas || dentro) return;
  const { w, h } = medidas(de);
  const casa = m.cidade.casas.find((o) => o.x >= de.x && o.x < de.x + w && o.z >= de.z && o.z < de.z + h);
  if (casa) Object.assign(casa, { x: para.x, z: para.z });
}
