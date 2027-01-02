// O portão que um morador abriu para passar: fecha-se sozinho assim que ninguém está nele. O que alguém da sala deixou aberto fica aberto.
import { PECAS } from '../dados/itens.js';
import { distPeca } from '../terreno.js';

const FOLGA = 0.75; // a menos disto do portão alguém ainda está passando
function mexer(m, p, aberto) {
  p.aberto = aberto;
  m.terreno.pecaMudou(p);
  m.evento('portao', p.x + 0.5, p.z + 0.5);
}
export function abrirPortao(m, p) {
  if (p.aberto) return;
  m.portoesDaGente.add(p.id); // antes de abrir: a grade lê daqui que é de passagem
  mexer(m, p, true);
}
// duas vezes por segundo
export function fecharPortoes(m) {
  if (!m.portoesDaGente.size) return;
  const todos = [...m.vivos, ...m.viajantes.values(), ...m.golens.values()];
  for (const id of m.portoesDaGente) {
    const p = m.terreno.peca(id);
    if (p?.aberto && PECAS[p.tipo].porta && todos.some((o) => distPeca(p, o.x, o.z) < FOLGA)) continue;
    m.portoesDaGente.delete(id);
    if (p?.aberto) mexer(m, p, false);
  }
}
