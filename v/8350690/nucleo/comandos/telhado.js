// O telhado: cobre o cômodo inteiro de uma vez, e cai quando perde as paredes.
import { PECAS } from '../dados/itens.js';
import { ALCANCE_OBRA } from '../dados/regras.js';
import { chaveDe, distPeca } from '../terreno.js';
import { comodo, custoDe, firme, telhadoDe, tetosDa } from '../casa.js';
import { novo, temTudo } from '../bolsa.js';
import { ANDAR, cairDoAndar, descerSoltos, emCimaDo, gentePresaPor, seguraAndar } from '../andares.js';
import { bausPerto, temOficina, tudoDe } from './comum.js';

// a direção escolhida; sem ela, a peça se ajeita. Na beirada só há duas
export const normal = (tipo, g) => {
  const vale = Number.isInteger(g) && g >= 0 && g < 4 ? g : undefined;
  return PECAS[tipo].beira ? (vale ?? 0) & 1 : vale;
};

export function cobrir(m, j, c, gastar) {
  if (m.terreno.empecilho(c.p, c.x, c.z, m.tempo)) return false;
  const p = { tipo: c.p, ...telhadoDe(comodo(m.terreno, c.x, c.z)) };
  if (distPeca(p, j.x, j.z) > ALCANCE_OBRA) return false;
  const baus = bausPerto(m.terreno, j);
  const custo = custoDe(p);
  if (!temOficina(m, j, PECAS[c.p]) || !temTudo(tudoDe(j, baus), custo)) return false;
  gastar(m, j, custo, baus);
  m.terreno.por({ id: `${chaveDe(p.x, p.z)}|c${m.prox++}`, ...p, vida: PECAS[c.p].vida });
  m.evento('construiu', c.x + 0.5, c.z + 0.5, { j: j.id, tipo: c.p });
  j.v++;
  return true;
}

// tirar `p` derrubaria algo ou alguém do andar de cima? Então devolve o motivo da recusa
export function porqueFica(m, p) {
  const d = PECAS[p.tipo];
  if (d.sobe) return gentePresaPor(m, p).some((j) => j.on) ? 'genteEmCima' : null;
  const caem = d.teto ? [p] : d.beira ? [...tetosDa(m.terreno, p)].filter((t) => !firme(m.terreno, t, p)) : [];
  return caem.some((t) => seguraAndar(m, t)) ? 'seguraAndar' : null;
}
// saiu a parede `p`: o telhado que ficou sem apoio cai, e metade do material fica no chão. `desce`: de quanto a queda é
export function soltarTetos(m, p, desce = 0) {
  if (!PECAS[p.tipo].beira) return;
  for (const teto of tetosDa(m.terreno, p)) if (!firme(m.terreno, teto)) derrubarTeto(m, teto, desce);
}
export function derrubarTeto(m, teto, desce = 0) {
  const { pecas, gente, soltos } = emCimaDo(m, teto);
  const mais = desce + ANDAR;
  m.terreno.tirarPeca(teto);
  sobras(m, teto, teto.x + teto.celas[0][0], teto.z + teto.celas[0][1] - desce);
  m.evento('caiu', teto.x + teto.w / 2, teto.z + teto.h / 2, { tipo: teto.tipo });
  cairDoAndar(m, gente, mais);
  descerSoltos(m, soltos, mais);
  // o que estava em cima vem junto: o que havia dentro inteiro, e metade do material
  for (const q of pecas.filter((o) => PECAS[o.tipo].teto)) derrubarTeto(m, q, mais);
  for (const q of pecas) {
    if (PECAS[q.tipo].teto) continue;
    m.derrubar(q, mais);
    sobras(m, q, q.x, q.z - mais);
  }
}
function sobras(m, p, x, z) {
  for (const [i, n] of Object.entries(custoDe(p))) if (n > 1) m.largar(novo(i, Math.floor(n / 2)), x + 0.5, z + 0.5, 0.6);
}
