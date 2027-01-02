// Quem chega depois de escurecer: o vampiro disfarçado e, às vezes, só alguém perdido. Também é aqui que a luz e o amanhecer o alcançam.
// Nada disto é salvo: ao abrir o mundo de noite, a visita é sorteada de novo.
import { DIA, diaDe, ehNoite } from '../dados/regras.js';
import { VAMPIRO, TONS, TOM_DE_PERDIDO } from '../dados/vampiro.js';
import { VIAJANTE } from '../dados/viajantes.js';
import { camadaDe } from '../andares.js';
import { criarViajante, entre, longe, lugar, um } from '../viajantes.js';
import { claridade, criarVampiro } from '../vampiro.js';

const daNoite = (v) => !!(v.vampiro || v.perdido);
export function chegarDeNoite(m, onde) {
  const tipo = um(m, VAMPIRO.disfarces);
  if (m.sorte() < VAMPIRO.ele) return criarVampiro(m, tipo, onde.x, onde.z, onde.destino);
  const v = criarViajante(m, tipo, onde.x, onde.z, onde.destino, null);
  v.perdido = true;
  if (m.sorte() < TOM_DE_PERDIDO) v.tom = um(m, TONS);
  return v;
}
// uma visita no máximo por grupo e por noite
function surgir(m) {
  const dia = diaDe(m.tempo);
  if (dia < VAMPIRO.dia) return;
  const cedo = DIA.total - (m.tempo % DIA.total) >= VAMPIRO.sobra;
  for (const j of m.vivos) {
    if (camadaDe(j.z) !== 0) continue;
    const grupo = m.vivos.filter((o) => longe(o, j) < VIAJANTE.grupo);
    const marcar = (em, quem = grupo) => quem.forEach((o) => m.noturnoEm.set(o.id, { dia, em }));
    if (m.noturnoEm.get(j.id)?.dia !== dia)
      marcar(m.sorte() < VAMPIRO.chance ? m.tempo + entre(m, VAMPIRO.chega) : Infinity, grupo.filter((o) => m.noturnoEm.get(o.id)?.dia !== dia));
    if (m.noturnoEm.get(j.id).em > m.tempo || j.dorme || j.paz > 0) continue;
    if (!cedo || [...m.viajantes.values()].some((v) => daNoite(v) && longe(v, j) < VIAJANTE.grupo)) {
      marcar(Infinity);
      continue;
    }
    const onde = lugar(m, j);
    if (!onde || m.terreno.luzForte(onde.x, onde.z, m.tempo, 2)) continue;
    chegarDeNoite(m, onde);
    marcar(Infinity);
  }
}

export const noturnos = {
  nome: 'noturnos',
  iniciar(m) {
    m.noturnoEm = new Map(); // por pessoa, a noite e a hora da visita
  },
  passo(m) {
    if (m.comViajantes && m.passos % 20 === 0 && ehNoite(m.tempo)) surgir(m);
    if (!m.viajantes.size) return;
    for (const v of [...m.viajantes.values()]) if (v.vampiro) claridade(m, v);
  },
};
