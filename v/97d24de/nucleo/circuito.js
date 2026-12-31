// O fio que liga a alavanca à porta e à luz. Uma regra só: vale o que está em cima do fio ou, na casa montada, na beirada do quadrado
// dele. O fio tem camada própria (`terreno.fios`) e passa por baixo de tudo. Fios encostados formam um caminho, ligado ou desligado
// inteiro, sem demora nem distância. O que ele move sai sempre de quem o aciona: não há estado escondido para salvar.
// O nó e a ampulheta (`logica`) dividem o fio em dois caminhos: leem o do quadrado de trás e ligam o da frente. O fio embaixo deles é só deles.
// Peça de vila não entra: o circuito de quem joga não abre nem tranca a porta dela.
import { PECAS } from './dados/itens.js';
import { GENTE } from './dados/regras.js';
import { FIO_MAX, SINO_FOLGA } from './dados/pecas/circuito.js';
import { distPeca, medidas } from './terreno.js';
import { RUMOS, beirasDe, chaveBeira, ladosDa, parDaPorta } from './casa.js';

const VIZINHOS = [[1, 0], [-1, 0], [0, 1], [0, -1]];

// os quadrados em que um fio alcança esta peça
function quadradosDe(p) {
  if (PECAS[p.tipo].beira) return ladosDa(p.x, p.z, p.g ?? 0);
  const { w, h } = medidas(p);
  return Array.from({ length: w * h }, (_, k) => [p.x + (k % w), p.z + Math.floor(k / w)]);
}
const obedece = (p) => !p.vila && !!(PECAS[p.tipo].porta || PECAS[p.tipo].luz?.fio || PECAS[p.tipo].sino);
// os quadrados do circuito que esta peça muda ao chegar, sair ou ser acionada
export const quadradosNoCircuito = (p) => (!p.vila && (PECAS[p.tipo].fio || PECAS[p.tipo].aciona || PECAS[p.tipo].logica || obedece(p)) ? quadradosDe(p).map(String) : []);

const folhasDe = (terreno, p) => [p, parDaPorta(terreno, p).par].filter(Boolean);
const fiosDe = (terreno, p) =>
  terreno.fios.size ? folhasDe(terreno, p).flatMap(quadradosDe).map((c) => terreno.fios.get(String(c))).filter(Boolean) : [];
// a porta com fio obedece só a ele
export const temFio = (terreno, p) => !p.vila && fiosDe(terreno, p).length > 0;

// a máquina (minerador, fornalha) trabalha sozinha; com fio embaixo, só com ele ligado
export const trabalha = (terreno, p) => {
  const fios = p.vila ? [] : fiosDe(terreno, p);
  return !fios.length || fios.some((f) => f.on);
};
// o que o sensor de baú lê: a primeira peça com espaços encostada nele. 'cheio', 'vazio', 'meio', ou null se não há nenhuma
export function lotacao(terreno, p) {
  for (const [dx, dz] of VIZINHOS) {
    const q = terreno.celas.get(`${p.x + dx},${p.z + dz}`);
    if (!q?.itens || q.vila) continue;
    return q.itens.every(Boolean) ? 'cheio' : q.itens.some(Boolean) ? 'meio' : 'vazio';
  }
  return null;
}
export const sensorDeBau = (terreno, p) => ligar(terreno, p, lotacao(terreno, p) === (p.k ? 'vazio' : 'cheio'));

// o que, neste quadrado, obedece ao fio
function* seguidoresEm(terreno, x, z) {
  const p = terreno.celas.get(`${x},${z}`);
  if (p && obedece(p)) yield p;
  for (const [i, j, g] of beirasDe(x, z)) {
    const q = terreno.beiras.get(chaveBeira(i, j, g));
    if (q && obedece(q)) yield q;
  }
}
// o nó ou a ampulheta deste quadrado, ou null
const logicaEm = (terreno, k) => {
  const p = terreno.celas.get(k);
  return p && PECAS[p.tipo].logica ? p : null;
};
const aoLado = (p, vezes) => {
  const [dx, dz] = RUMOS[p.g ?? 0];
  return `${p.x + dx * vezes},${p.z + dz * vezes}`;
};
export const saidaDe = (p) => aoLado(p, 1);
export const entradaDe = (p) => aoLado(p, -1);
// chega sinal por trás dele? Do fio, de outro nó que aponta para ele ou do que aciona, encostado sem fio
export function recebe(terreno, p) {
  const k = entradaDe(p);
  const antes = logicaEm(terreno, k);
  if (antes) return !!antes.on && saidaDe(antes) === `${p.x},${p.z}`;
  if (terreno.fios.get(k)?.on) return true;
  const q = terreno.celas.get(k);
  return !!q?.on && !!PECAS[q.tipo].aciona;
}
// o caminho que passa por este quadrado: { fios, seguem, on }, ou null se não há fio
export function caminho(terreno, x, z) {
  if (!terreno.fios.has(`${x},${z}`)) return null;
  const vistos = new Set([`${x},${z}`]);
  const fila = [[x, z]];
  const seguem = new Set();
  const dele = logicaEm(terreno, `${x},${z}`);
  if (dele) return { fios: [terreno.fios.get(`${x},${z}`)], seguem: new Set(seguidoresEm(terreno, x, z)), on: !!dele.on };
  let on = false;
  for (const [a, b] of fila) {
    const p = terreno.celas.get(`${a},${b}`);
    if (p?.on && PECAS[p.tipo].aciona) on = true;
    for (const q of seguidoresEm(terreno, a, b)) seguem.add(q);
    for (const [dx, dz] of VIZINHOS) {
      const k = `${a + dx},${b + dz}`;
      const no = logicaEm(terreno, k);
      if (no?.on && saidaDe(no) === `${a},${b}`) on = true;
      if (no || vistos.has(k) || !terreno.fios.has(k)) continue;
      vistos.add(k);
      fila.push([a + dx, b + dz]);
    }
  }
  return { fios: [...vistos].map((k) => terreno.fios.get(k)), seguem, on };
}
// um fio posto aqui juntaria fios demais? `menos`: o que está sendo mudado de lugar não conta
export function fioDemais(terreno, x, z, menos = null) {
  const vistos = new Set([`${x},${z}`]);
  const fila = [[x, z]];
  for (const [a, b] of fila)
    for (const [dx, dz] of VIZINHOS) {
      const k = `${a + dx},${b + dz}`;
      const f = terreno.fios.get(k);
      if (!f || f === menos || vistos.has(k)) continue;
      vistos.add(k);
      if (vistos.size > FIO_MAX) return true;
      fila.push([a + dx, b + dz]);
    }
  return false;
}

// liga ou desliga uma peça do circuito. Devolve se mudou
export function ligar(terreno, p, on) {
  if (!!p.on === on) return false;
  if (on) p.on = true;
  else delete p.on;
  terreno.acendeu(p);
  if (PECAS[p.tipo].aciona || PECAS[p.tipo].logica) terreno.fiar(p);
  return true;
}
// refaz só os caminhos que encostam no que mudou; devolve o que obedece a eles, para conferir
export function refazer(terreno) {
  const seguem = new Set();
  const feitos = new Set();
  for (const k of terreno.fiacao) {
    const [x, z] = k.split(',').map(Number);
    // o que perdeu o fio também se confere
    for (const p of seguidoresEm(terreno, x, z)) seguem.add(p);
    for (const [dx, dz] of [[0, 0], ...VIZINHOS]) {
      const fio = terreno.fios.get(`${x + dx},${z + dz}`);
      if (!fio || feitos.has(fio)) continue;
      const c = caminho(terreno, x + dx, z + dz);
      for (const f of c.fios) {
        feitos.add(f);
        ligar(terreno, f, c.on);
      }
      for (const p of c.seguem) seguem.add(p);
    }
  }
  terreno.fiacao.clear();
  return seguem;
}

// a peça faz o que o fio manda. Devolve false se a porta tem gente no vão e é preciso tentar de novo
export function obedecer(m, p) {
  const t = m.terreno;
  if (t.peca(p.id) !== p) return true; // saiu do lugar
  const fios = fiosDe(t, p);
  const on = fios.some((f) => f.on);
  if (PECAS[p.tipo].luz) {
    ligar(t, p, on);
    return true;
  }
  if (PECAS[p.tipo].sino) {
    if (ligar(t, p, on) && on && !(m.sinos.get(p.id) > m.tempo)) {
      m.sinos.set(p.id, m.tempo + SINO_FOLGA);
      m.evento('sino', p.x + 0.5, p.z + 0.5, { p: p.id, todos: true });
    }
    return true;
  }
  if (!fios.length) return true; // sem fio, a porta fica como está e volta para a mão
  const mudam = folhasDe(t, p).filter((f) => !!f.aberto !== on);
  if (!mudam.length) return true;
  if (!on && mudam.some((f) => m.vivos.some((o) => distPeca(f, o.x, o.z) < GENTE.raio))) return false;
  for (const f of mudam) {
    f.aberto = on;
    t.pecaMudou(f);
  }
  m.evento('portao', p.x + 0.5, p.z + 0.5);
  return true;
}
