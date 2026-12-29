// As portas da vila: fecham para todos enquanto alguém que está no mundo deve a ela, e quem deve não as abre por fora. Quem ficou
// preso do lado de dentro pode sair. A dívida mora na culpa (../lado.js).
import { PECAS } from '../dados/itens.js';
import { POVO } from '../dados/vilas/povo.js';
import { devido, dividas } from '../lado.js';
import { longe } from '../viajantes.js';

const meio = (p) => ({ x: p.x + 0.5, z: p.z + 0.5 });

export function podeAbrir(m, j, p) {
  if (!p.vila || !devido(m, p.vila, j.id)) return true;
  if (PECAS[p.tipo].beira) return m.terreno.coberto(j.x, j.z); // da casa, só quem está dentro dela
  const vila = m.terreno.vilaEm(p.x + 0.5, p.z + 0.5);
  return !vila || longe(j, vila) < longe(meio(p), vila);
}

function mexer(m, p, aberto) {
  p.aberto = aberto;
  m.terreno.pecaMudou(p);
  m.evento('portao', p.x + 0.5, p.z + 0.5);
}
// uma vez por segundo, nas vilas que têm alguém por perto
export function cuidarDasPortas(m, vila) {
  const fecha = Object.keys(dividas(m, vila.id) ?? {}).some((id) => m.jogadores[id]?.on);
  const estava = m.fechadas.has(vila.id);
  if (!fecha && !estava) return;
  const portoes = vila.portoes.map((id) => m.terreno.peca(id)).filter(Boolean);
  if (!fecha) {
    m.fechadas.delete(vila.id);
    for (const p of portoes) {
      m.portoesAbertos.delete(p.id);
      if (!p.aberto) mexer(m, p, true);
    }
    return;
  }
  m.fechadas.add(vila.id);
  const todos = [...m.vivos, ...m.viajantes.values(), ...m.golens.values()];
  for (const p of portoes) {
    if (!p.aberto) {
      m.portoesAbertos.delete(p.id);
      continue;
    }
    // o que alguém abriu para passar espera um pouco; ao fechar a vila, fecham todos de uma vez
    if (!m.portoesAbertos.has(p.id)) m.portoesAbertos.set(p.id, estava ? m.tempo : -Infinity);
    if (m.tempo - m.portoesAbertos.get(p.id) < POVO.portao || todos.some((o) => longe(o, meio(p)) < 1.2)) continue;
    m.portoesAbertos.delete(p.id);
    mexer(m, p, false);
  }
}
