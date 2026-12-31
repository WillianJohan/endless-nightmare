// O chão da cidade de quem joga, para andar a pé (../vilas/caminho.js): quadrados livres e o que há entre eles. A base muda a toda hora,
// então nada é refeito inteiro: a obra suja só os quadrados em volta dela, e cada passo do mundo confere alguns. Enquanto a fila não
// acaba vale a grade de antes; a primeira, até ficar pronta, não existe. Só o térreo.
import { CHUNK } from '../dados/regras.js';
import { CIDADE_SUA } from '../dados/cidade.js';
import { PECAS } from '../dados/itens.js';
import { chaveBeira } from '../casa.js';
import { temFio } from '../circuito.js';
import { chaveDe } from '../terreno.js';

export const PAREDE = 1;
export const PORTA = 4;
const FOLGA = 4; // quanto da grade passa da beira

// porta que obedece a um fio só conta como passagem enquanto está aberta: morador não mexe nela
const passagem = (t, p) => !!PECAS[p.tipo].porta && (p.aberto || !temFio(t, p));

function sujar(g, x0, z0, x1, z1) {
  for (let j = Math.max(0, z0 - g.z0); j <= Math.min(g.L - 1, z1 - g.z0); j++)
    for (let i = Math.max(0, x0 - g.x0); i <= Math.min(g.L - 1, x1 - g.x0); i++) {
      const k = j * g.L + i;
      if (g.suja[k]) continue;
      g.suja[k] = 1;
      g.fila.push(k);
    }
}
// começa a grade do lugar ({ x, z, raio }), se já não é a dele
export function abrirGrade(m, { x, z, raio }) {
  if (m.grade?.x === x && m.grade.z === z) return;
  fecharGrade(m);
  const r = raio + FOLGA;
  const L = 2 * r + 1;
  const g = { x, z, x0: x - r, z0: z - r, L, livre: new Uint8Array(L * L), beiras: new Uint8Array(L * L), suja: new Uint8Array(L * L), fila: [], campos: new Map(), vez: 0, mudou: true, pronta: false };
  sujar(g, g.x0, g.z0, g.x0 + L, g.z0 + L);
  g.vigia = (a, b, w, h) => sujar(g, a - 1, b - 1, a + w, b + h);
  m.terreno.vigias.add(g.vigia);
  m.grade = g;
}
export function fecharGrade(m) {
  if (m.grade) m.terreno.vigias.delete(m.grade.vigia);
  m.grade = null;
}
// a natureza deste pedaço acabou de chegar
export function chunkNaGrade(m, c) {
  const [x, z] = [c.cx * CHUNK, c.cz * CHUNK];
  if (m.grade) sujar(m.grade, x - 1, z - 1, x + CHUNK, z + CHUNK);
}

function conferir(m, g, k) {
  const t = m.terreno;
  const [x, z] = [g.x0 + (k % g.L), g.z0 + Math.floor(k / g.L)];
  const livre = t.chunks.has(chaveDe(x, z)) && !t.solido(x + 0.5, z + 0.5, 0.3, m.tempo) ? 1 : 0;
  let beiras = 0;
  for (const lado of [0, 1]) {
    const p = t.beiras.get(chaveBeira(x, z, lado));
    if (p) beiras |= (passagem(t, p) ? PORTA : PAREDE) << lado;
  }
  g.suja[k] = 0;
  if (g.livre[k] === livre && g.beiras[k] === beiras) return;
  g.livre[k] = livre;
  g.beiras[k] = beiras;
  g.mudou = true;
}
// a cada passo do mundo
export function cuidarDaGrade(m) {
  const g = m.grade;
  if (!g?.fila.length) return;
  for (const k of g.fila.splice(0, CIDADE_SUA.celas)) conferir(m, g, k);
  if (g.fila.length) return;
  if (g.mudou) {
    g.campos.clear();
    g.vez++;
  }
  g.mudou = false;
  g.pronta = true;
}
export const gradePronta = (m) => (m.grade?.pronta ? m.grade : null);
