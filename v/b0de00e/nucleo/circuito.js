// O fio que liga a alavanca à porta e à luz. Uma regra só: vale o que está em cima do fio ou, na casa montada, na beirada do quadrado
// dele. O fio tem camada própria (`terreno.fios`) e passa por baixo de tudo. Fios encostados formam um caminho, ligado ou desligado
// inteiro, sem demora nem distância. O que ele move sai sempre de quem o aciona: não há estado escondido para salvar.
// Peça de vila não entra: o circuito de quem joga não abre nem tranca a porta dela.
import { PECAS } from './dados/itens.js';
import { GENTE } from './dados/regras.js';
import { FIO_MAX } from './dados/pecas/circuito.js';
import { distPeca, medidas } from './terreno.js';
import { beirasDe, chaveBeira, ladosDa, parDaPorta } from './casa.js';

const VIZINHOS = [[1, 0], [-1, 0], [0, 1], [0, -1]];

// os quadrados em que um fio alcança esta peça
function quadradosDe(p) {
  if (PECAS[p.tipo].beira) return ladosDa(p.x, p.z, p.g ?? 0);
  const { w, h } = medidas(p);
  return Array.from({ length: w * h }, (_, k) => [p.x + (k % w), p.z + Math.floor(k / w)]);
}
const obedece = (p) => !p.vila && !!(PECAS[p.tipo].porta || PECAS[p.tipo].luz?.fio);
// os quadrados do circuito que esta peça muda ao chegar, sair ou ser acionada
export const quadradosNoCircuito = (p) => (!p.vila && (PECAS[p.tipo].fio || PECAS[p.tipo].aciona || obedece(p)) ? quadradosDe(p).map(String) : []);

const folhasDe = (terreno, p) => [p, parDaPorta(terreno, p).par].filter(Boolean);
const fiosDe = (terreno, p) =>
  terreno.fios.size ? folhasDe(terreno, p).flatMap(quadradosDe).map((c) => terreno.fios.get(String(c))).filter(Boolean) : [];
// a porta com fio obedece só a ele
export const temFio = (terreno, p) => !p.vila && fiosDe(terreno, p).length > 0;

// o que, neste quadrado, obedece ao fio
function* seguidoresEm(terreno, x, z) {
  const p = terreno.celas.get(`${x},${z}`);
  if (p && obedece(p)) yield p;
  for (const [i, j, g] of beirasDe(x, z)) {
    const q = terreno.beiras.get(chaveBeira(i, j, g));
    if (q && obedece(q)) yield q;
  }
}
// o caminho que passa por este quadrado: { fios, seguem, on }, ou null se não há fio
export function caminho(terreno, x, z) {
  if (!terreno.fios.has(`${x},${z}`)) return null;
  const vistos = new Set([`${x},${z}`]);
  const fila = [[x, z]];
  const seguem = new Set();
  let on = false;
  for (const [a, b] of fila) {
    const p = terreno.celas.get(`${a},${b}`);
    if (p?.on && PECAS[p.tipo].aciona) on = true;
    for (const q of seguidoresEm(terreno, a, b)) seguem.add(q);
    for (const [dx, dz] of VIZINHOS) {
      const k = `${a + dx},${b + dz}`;
      if (vistos.has(k) || !terreno.fios.has(k)) continue;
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
  if (PECAS[p.tipo].aciona) terreno.fiar(p);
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
