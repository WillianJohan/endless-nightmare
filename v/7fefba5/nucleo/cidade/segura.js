// A segurança da cidade, de 0 a 100, em quatro partes: a luz nas camas, a cerca, quem guarda e as noites de paz. A nota é dada ao
// amanhecer; no dia da fundação, ela acompanha o que se constrói. Tocha colocada é luz fraca e não conta (`terreno.luzes` já a deixa fora).
import { CIDADE_SUA as C } from '../dados/cidade.js';
import { DIA } from '../dados/regras.js';
import { PECAS } from '../dados/itens.js';
import { medidas } from '../terreno.js';
import { carreteisDe, marcaDaArea } from './area.js';
import { pecasDaCidade } from './casas.js';
import { PAREDE, PORTA, gradePronta } from './grade.js';

const { segura: S } = C;
const camasDe = (m) => [...m.casas.values()].flatMap((o) => o.camas);

// ---- a luz
// um dos momentos da noite: quantas camas estão na luz, e quem dorme no escuro
export function medirLuz(m, tempo) {
  const c = m.cidade;
  const camas = camasDe(m);
  if (camas.length) c.noite = [c.noite[0] + camas.filter((p) => m.terreno.protegida(p, tempo)).length / camas.length, c.noite[1] + 1];
  for (const g of c.gente) {
    const p = m.leitos.get(g.id);
    if (p && !m.terreno.protegida(p, tempo)) g.breu++;
  }
}
// antes da primeira noite: a parte das camas ao alcance de uma luz forte que ainda tem o que queimar
function estimarLuz(m) {
  const t = m.terreno;
  const luzes = [...t.luzes.values()].filter((p) => (PECAS[p.tipo].luz.fio ? p.on : t.resta(p, m.tempo) > 0));
  const camas = camasDe(m);
  const clara = (p) => {
    const { w, h } = medidas(p);
    return luzes.some((l) => {
      const dx = Math.max(p.x + 0.5 - (l.x + 0.5), 0, l.x + 0.5 - (p.x + w - 0.5));
      const dz = Math.max(p.z + 0.5 - (l.z + 0.5), 0, l.z + 0.5 - (p.z + h - 0.5));
      return Math.hypot(dx, dz) <= PECAS[l.tipo].luz.raio;
    });
  };
  return camas.length ? camas.filter(clara).length / camas.length : 0;
}

// ---- a cerca
// anda de todos os Carretéis para fora sem passar por porta nem portão. Devolve null se não dá para saber, { fechada: true }, ou por onde se entra:
// o quadrado mais apertado do caminho, o mais longe do meio
export function olharCerca(m) {
  const c = m.cidade;
  const g = gradePronta(m);
  if (!g || g.area !== marcaDaArea(c)) return null;
  const { L, H } = g;
  const meios = carreteisDe(c).map((o) => (o.z - g.z0) * L + o.x - g.x0);
  const portao = (k) => {
    const p = m.terreno.celas.get(`${g.x0 + (k % L)},${g.z0 + Math.floor(k / L)}`);
    return !!p && !!PECAS[p.tipo].porta;
  };
  const passa = (k) => g.livre[k] && !portao(k);
  const muro = (k, a, b) => (a ? g.beiras[a > 0 ? k + 1 : k] >> 1 : g.beiras[b > 0 ? k + L : k]) & (PAREDE | PORTA);
  const de = new Int32Array(L * H).fill(-1);
  for (const k of meios) de[k] = k;
  const fila = [...meios];
  let fim = -1;
  for (const k of fila) {
    const [i, j] = [k % L, Math.floor(k / L)];
    if (!i || !j || i === L - 1 || j === H - 1) {
      fim = k;
      break;
    }
    for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const q = k + a + b * L;
      if (de[q] >= 0 || !passa(q) || muro(k, a, b)) continue;
      de[q] = k;
      fila.push(q);
    }
  }
  if (fim < 0) return { fechada: true, entrada: null };
  // quanto há de construção em volta do quadrado: o vão da cerca é onde há mais
  const aperto = (k) => {
    const [x, z] = [g.x0 + (k % L), g.z0 + Math.floor(k / L)];
    const cerca = ([a, b]) => {
      const p = m.terreno.celas.get(`${a},${b}`);
      return !!p && !PECAS[p.tipo].passa && !PECAS[p.tipo].baixa;
    };
    return [[x + 1, z], [x - 1, z], [x, z + 1], [x, z - 1]].filter(cerca).length + g.beiras[k];
  };
  let vao = null;
  let mais = 0;
  for (let k = fim; k !== de[k]; k = de[k]) {
    const n = aperto(k);
    if (n > mais) [mais, vao] = [n, k];
  }
  return { fechada: false, entrada: vao === null ? null : [g.x0 + (vao % L), g.z0 + Math.floor(vao / L)] };
}
export function conferirCerca(m) {
  const o = olharCerca(m);
  if (o) Object.assign(m.cidade, { cerca: o.fechada, entrada: o.entrada });
}

// ---- a nota
const guarda = (m) => {
  const golem = pecasDaCidade(m.terreno, m.cidade).some((p) => PECAS[p.tipo].golem);
  const soldados = m.cidade.gente.filter((g) => g.trabalho === 'soldado' && !(g.cai > m.tempo)).length;
  return Math.min(S.guarda, (golem ? S.golem : 0) + soldados * S.soldado);
};
export function darNota(m) {
  const c = m.cidade;
  const luz = c.noite[1] ? c.noite[0] / c.noite[1] : estimarLuz(m);
  c.partes = [Math.round(S.luz * luz), c.cerca ? S.cerca : 0, guarda(m), Math.min(S.paz, S.porNoite * c.paz)];
  c.segura = c.partes.reduce((a, b) => a + b, 0);
}
// a nota do dia da fundação ainda é um palpite, e muda com a obra
export const primeiroDia = (c, tempo) => Math.floor(c.desde / DIA.total) === Math.floor(tempo / DIA.total);
