// O telhado: cobre o cômodo fechado de uma vez ou, no aberto, um quadrado. Não precisa de parede nenhuma.
import { PECAS } from '../dados/itens.js';
import { ALCANCE_OBRA } from '../dados/regras.js';
import { chaveDe, distPeca } from '../terreno.js';
import { aCobrir, celasDo, custoDe, telhadoDe, telhadosJuntos } from '../casa.js';
import { temTudo } from '../bolsa.js';
import { gentePresaPor, naAltura } from '../andares.js';
import { bausPerto, podeConstruir, tudoDe } from './comum.js';

// a direção escolhida; sem ela, a peça se ajeita. Na beirada só há duas
export const normal = (tipo, g) => {
  const vale = Number.isInteger(g) && g >= 0 && g < 4 ? g : undefined;
  return PECAS[tipo].beira ? (vale ?? 0) & 1 : vale;
};

export function cobrir(m, j, c, gastar) {
  const t = m.terreno;
  if (t.empecilho(c.p, c.x, c.z, m.tempo)) return false;
  const celas = aCobrir(t, c.x, c.z);
  const novo = { tipo: c.p, ...telhadoDe(celas) };
  const de = naAltura(j, c.z);
  if (distPeca(novo, de.x, de.z) > ALCANCE_OBRA) return false;
  const baus = bausPerto(t, j);
  const custo = custoDe(novo);
  if (!podeConstruir(m, j, PECAS[c.p]) || !temTudo(tudoDe(j, baus), custo)) return false;
  gastar(m, j, custo, baus);
  const juntos = telhadosJuntos(t, c.p, celas);
  for (const q of juntos) t.tirarPeca(q);
  const p = { tipo: c.p, ...telhadoDe([...celas, ...juntos.flatMap(celasDo)]) };
  t.por({ id: `${chaveDe(p.x, p.z)}|c${m.prox++}`, ...p, vida: PECAS[c.p].vida });
  m.evento('construiu', c.x + 0.5, c.z + 0.5, { j: j.id, tipo: c.p });
  j.v++;
  return true;
}

// só a escada se recusa a sair, enquanto alguém lá em cima não tiver outra para descer
export const porqueFica = (m, p) => (PECAS[p.tipo].sobe && gentePresaPor(m, p).some((j) => j.on) ? 'genteEmCima' : null);
