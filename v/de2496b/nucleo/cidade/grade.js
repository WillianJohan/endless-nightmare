// O chão da cidade de quem joga, para andar a pé (../vilas/caminho.js): quadrados livres e o que há entre eles. A base muda a toda hora,
// então nada é refeito inteiro: a obra suja só os quadrados em volta dela, e cada passo do mundo confere alguns. Enquanto a fila não
// acaba vale a grade de antes; a primeira, até ficar pronta, não existe. Só o térreo.
import { CHUNK } from '../dados/regras.js';
import { CIDADE_SUA } from '../dados/cidade.js';
import { PECAS } from '../dados/itens.js';
import { chaveBeira } from '../casa.js';
import { temFio } from '../circuito.js';
import { chaveDe } from '../terreno.js';
import { caixaDe, carreteisDe, marcaDaArea } from './area.js';

// O portão fechado é parede para todos, menos para quem mora aqui: `portao` marca os que o morador abre e fecha (./portoes.js). O que ele abriu
// continua marcado como fechado, para a grade não mudar a cada passagem.
export const PAREDE = 1;
export const PORTA = 4;
const FOLGA = 4; // quanto da grade passa da beira

// porta que obedece a um fio só conta como passagem enquanto está aberta: morador não mexe nela
const passagem = (t, p) => !!PECAS[p.tipo].porta && (p.aberto || !temFio(t, p));

const doMorador = (m, p) => !!p && !p.vila && !!PECAS[p.tipo].porta && !PECAS[p.tipo].beira && (!p.aberto || m.portoesDaGente.has(p.id)) && !temFio(m.terreno, p);

function sujar(g, x0, z0, x1, z1) {
  for (let j = Math.max(0, z0 - g.z0); j <= Math.min(g.H - 1, z1 - g.z0); j++)
    for (let i = Math.max(0, x0 - g.x0); i <= Math.min(g.L - 1, x1 - g.x0); i++) {
      const k = j * g.L + i;
      if (g.suja[k]) continue;
      g.suja[k] = 1;
      g.fila.push(k);
    }
}
// começa a grade do lugar (./gente.js, `lugarDa`), se já não é a dele. É um retângulo de `L` por `H` com a cidade toda dentro
export function abrirGrade(m, lugar) {
  const area = marcaDaArea(lugar);
  if (m.grade?.area === area) return;
  fecharGrade(m);
  const { x0, z0, L, H } = caixaDe(lugar, FOLGA);
  const n = L * H;
  const g = { area, x0, z0, L, H, livre: new Uint8Array(n), beiras: new Uint8Array(n), portao: new Uint8Array(n), portoes: 0, suja: new Uint8Array(n), fila: [], campos: new Map(), vez: m.vezDaGrade ?? 0, mudou: true, pronta: false, porPasso: CIDADE_SUA.celas * carreteisDe(lugar).length };
  sujar(g, x0, z0, x0 + L, z0 + H);
  g.vigia = (a, b, w, h) => sujar(g, a - 1, b - 1, a + w, b + h);
  m.terreno.vigias.add(g.vigia);
  m.grade = g;
}
export function fecharGrade(m) {
  if (m.grade) {
    m.terreno.vigias.delete(m.grade.vigia);
    m.vezDaGrade = m.grade.vez; // a próxima continua a conta: quem guarda a vez percebe que o chão é outro
  }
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
  const portao = doMorador(m, t.celas.get(`${x},${z}`)) ? 1 : 0;
  const livre = !portao && t.chunks.has(chaveDe(x, z)) && !t.solido(x + 0.5, z + 0.5, 0.3, m.tempo) ? 1 : 0;
  let beiras = 0;
  for (const lado of [0, 1]) {
    const p = t.beiras.get(chaveBeira(x, z, lado));
    if (p) beiras |= (passagem(t, p) ? PORTA : PAREDE) << lado;
  }
  g.suja[k] = 0;
  if (g.livre[k] === livre && g.beiras[k] === beiras && g.portao[k] === portao) return;
  g.portoes += portao - g.portao[k];
  g.portao[k] = portao;
  g.livre[k] = livre;
  g.beiras[k] = beiras;
  g.mudou = true;
}
// a cada passo do mundo
export function cuidarDaGrade(m) {
  const g = m.grade;
  if (!g?.fila.length) return;
  for (const k of g.fila.splice(0, g.porPasso)) conferir(m, g, k);
  if (g.fila.length) return;
  if (g.mudou) {
    g.campos.clear();
    g.vez++;
  }
  g.mudou = false;
  g.pronta = true;
}
export const gradePronta = (m) => (m.grade?.pronta ? m.grade : null);
// este ponto está no chão que a grade conhece?
export const naGrade = (m, p) => !!m.grade && p.x >= m.grade.x0 && p.z >= m.grade.z0 && p.x < m.grade.x0 + m.grade.L && p.z < m.grade.z0 + m.grade.H;
