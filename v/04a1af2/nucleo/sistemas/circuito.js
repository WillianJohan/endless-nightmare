// O circuito só faz conta quando algo dele muda: `terreno.fiacao` junta os quadrados que mudaram. Parado, só se olha quem pisa nas
// placas e se há sol.
import { PECAS } from '../dados/itens.js';
import { BICHOS } from '../dados/bichos.js';
import { ehNoite } from '../dados/regras.js';
import { PLACA_SOLTA } from '../dados/pecas/circuito.js';
import { naCaverna } from '../cavernas.js';
import { ligar, obedecer, refazer } from '../circuito.js';

// quem tem peso no chão: gente, viajante, golem e bicho que não voa
function* quemPisa(m) {
  yield* m.vivos;
  yield* m.viajantes.values();
  yield* m.golens.values();
  for (const b of m.bichos.values()) if (!b.sumido && !b.morreu && !BICHOS[b.tipo].voa && !(b.alt > 0)) yield b;
}
function sentir(m) {
  const placas = new Map();
  const sol = !ehNoite(m.tempo);
  for (const p of m.terreno.sensores.values()) {
    if (PECAS[p.tipo].aciona === 'pisa') placas.set(`${p.x},${p.z}`, p);
    else ligar(m.terreno, p, sol && !naCaverna(p.z));
  }
  if (!placas.size) return;
  for (const o of quemPisa(m)) {
    const p = placas.get(`${Math.floor(o.x)},${Math.floor(o.z)}`);
    if (p) m.pisadas.set(p.id, m.tempo + PLACA_SOLTA);
  }
  for (const p of placas.values()) {
    const on = m.pisadas.get(p.id) > m.tempo;
    if (!on) m.pisadas.delete(p.id);
    if (ligar(m.terreno, p, on) && on) m.evento('pisou', p.x + 0.5, p.z + 0.5, { p: p.id });
  }
}

export const circuito = {
  nome: 'circuito',
  iniciar(m) {
    const t = m.terreno;
    t.fiacao = new Set(t.fios.keys()); // confere tudo uma vez ao abrir o mundo
    for (const p of t.luzes.values()) t.fiar(p);
    m.pisadas = new Map(); // placa -> até quando continua ligada
    m.seguindo = new Set(); // o que ainda vai obedecer ao fio: a porta espera quem está no vão
  },
  passo(m) {
    if (m.terreno.sensores.size && m.passos % 2 === 0) sentir(m);
    if (m.terreno.fiacao.size) for (const p of refazer(m.terreno)) m.seguindo.add(p);
    else if (m.passos % 5) return;
    for (const p of m.seguindo) if (obedecer(m, p)) m.seguindo.delete(p);
  },
};
