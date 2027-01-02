// A Costuradeira e a Torre de agulhas em movimento. As contas estão em ../maquinas.js, e em quem a Torre atira, em ../hostil.js. A máquina
// que está numa linha de Pontinhos e ficou longe (`visto`) espera por ../pontinhos/linha.js; a Torre, sem ninguém perto, não gasta flecha.
import { tirar, contar } from '../bolsa.js';
import { trabalha } from '../circuito.js';
import { PECAS } from '../dados/itens.js';
import { hostis } from '../hostil.js';
import { costurar } from '../maquinas.js';

const PASSO_DO_OLHAR = 0.1;
// a agulha sai de cima: passa por cerca, muro e máquina, e para em árvore, rocha, parede e casa
export function agulhaPassa(terreno, a, b, tempo) {
  const d = Math.hypot(b.x - a.x, b.z - a.z);
  for (let k = PASSO_DO_OLHAR; k < d; k += PASSO_DO_OLHAR) {
    const o = terreno.alto(a.x + ((b.x - a.x) * k) / d, a.z + ((b.z - a.z) * k) / d, tempo);
    if (o && (typeof o === 'string' || PECAS[o.tipo].beira || PECAS[o.tipo].camas)) return false;
  }
  return true;
}
function vigiar(m, p, alvos) {
  const { alcance, gasta, cada, dano, vel } = PECAS[p.tipo].torre;
  if (!contar(p.itens, gasta) || !trabalha(m.terreno, p)) return;
  const de = { x: p.x + 0.5, z: p.z + 0.5 };
  const [alvo] = alvos()
    .map((b) => [b, Math.hypot(b.x - de.x, b.z - de.z)])
    .filter(([b, d]) => d <= alcance && agulhaPassa(m.terreno, de, b, m.tempo))
    .sort((a, b) => a[1] - b[1])[0] ?? [];
  if (!alvo) return;
  tirar(p.itens, gasta, 1);
  m.torres.set(p.id, m.tempo + cada);
  const a = Math.atan2(alvo.z - de.z, alvo.x - de.x);
  m.tiros.push({ id: m.prox++, tipo: 'agulhada', ...de, vx: Math.cos(a) * vel, vz: Math.sin(a) * vel, resta: alcance + 2, dano, alvo: alvo.id, nivel: 0, empurra: 0.3 });
  m.terreno.pecaMudou(p);
  m.evento('torreAtirou', de.x, de.z, { p: p.id, a });
}

export const oficina = {
  nome: 'oficina',
  iniciar(m) {
    m.torres = new Map(); // torre -> quando pode atirar de novo
  },
  passo(m) {
    if (m.passos % 5) return;
    let vistos = null;
    const alvos = () => (vistos ??= hostis(m)); // só se conta quem é inimigo se há torre pronta e com flecha
    for (const p of m.terreno.maquinas.values()) {
      if (p.vila || !m.terreno.chunks.has(p.id.split('|')[0])) continue;
      if (PECAS[p.tipo].costura && p.visto === undefined && m.passos % 20 === 0) costurar(m, p);
      else if (PECAS[p.tipo].torre && !(m.torres.get(p.id) > m.tempo)) vigiar(m, p, alvos);
    }
  },
};
