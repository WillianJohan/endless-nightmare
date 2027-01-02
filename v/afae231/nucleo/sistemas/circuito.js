// O circuito só faz conta quando algo dele muda: `terreno.fiacao` junta os quadrados que mudaram. Parado, só se olha quem pisa nas
// placas, quem o olho vê, se há sol e o que chega aos nós e às ampulhetas.
import { PECAS } from '../dados/itens.js';
import { BICHOS } from '../dados/bichos.js';
import { hostis } from '../hostil.js';
import { ehNoite } from '../dados/regras.js';
import { NO, OLHO_VE, PLACA_SOLTA, SEGURA } from '../dados/pecas/circuito.js';
import { naCaverna } from '../cavernas.js';
import { ligar, obedecer, recebe, refazer, sensorDeBau } from '../circuito.js';

// quem tem peso no chão: gente, viajante, golem e bicho que não voa
function* quemPisa(m) {
  yield* m.vivos;
  yield* m.viajantes.values();
  yield* m.golens.values();
  for (const b of m.bichos.values()) if (!b.sumido && !b.morreu && !BICHOS[b.tipo].voa && !(b.alt > 0)) yield b;
}
// quem o olho enxerga: gente (com os viajantes e o povo das vilas), ou os inimigos: os mesmos em que a Torre atira (../hostil.js)
const aVista = (m, monstro) => (monstro ? hostis(m) : [...m.vivos, ...m.viajantes.values()]);
function sentir(m) {
  const placas = new Map();
  const vistos = [null, null];
  const sol = !ehNoite(m.tempo);
  for (const p of m.terreno.sensores.values()) {
    if (PECAS[p.tipo].aciona === 'pisa') placas.set(`${p.x},${p.z}`, p);
    else if (PECAS[p.tipo].aciona === 'olho') {
      const quem = (vistos[p.k ?? 0] ??= aVista(m, !!p.k));
      if (quem.some((o) => Math.hypot(o.x - p.x - 0.5, o.z - p.z - 0.5) <= OLHO_VE)) m.pisadas.set(p.id, m.tempo + PLACA_SOLTA);
      const on = m.pisadas.get(p.id) > m.tempo;
      if (!on) m.pisadas.delete(p.id);
      ligar(m.terreno, p, on);
    } else if (PECAS[p.tipo].aciona === 'raio') {
      const on = m.pisadas.get(p.id) > m.tempo;
      if (!on) m.pisadas.delete(p.id);
      ligar(m.terreno, p, on);
    } else if (PECAS[p.tipo].aciona === 'bau') sensorDeBau(m.terreno, p);
    else ligar(m.terreno, p, (sol && !naCaverna(p.z)) !== !!p.k); // no outro modo é o contrário: na caverna, sempre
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

// o nó dá o contrário do que recebe, com atraso; a ampulheta segura o que recebeu
function pensar(m) {
  const { logicos } = m.terreno;
  for (const id of m.nos.keys()) if (!logicos.has(id)) m.nos.delete(id);
  for (const p of logicos.values()) {
    let s = m.nos.get(p.id);
    // ao abrir o mundo, a ampulheta que estava segurando começa a contagem de novo
    if (!s) m.nos.set(p.id, (s = { em: null, trocas: [], sinal: p.on ? m.tempo : -Infinity }));
    const sinal = recebe(m.terreno, p);
    if (PECAS[p.tipo].logica === 'ampulheta') {
      if (sinal) s.sinal = m.tempo;
      ligar(m.terreno, p, sinal || m.tempo - s.sinal < SEGURA[p.k ?? 0]);
      continue;
    }
    if (p.queimou) continue;
    if (sinal !== !!p.on) {
      s.em = null; // já está certo
      continue;
    }
    s.em ??= Math.max(m.tempo + NO.atraso, (s.trocas.at(-1) ?? -Infinity) + NO.cada);
    if (m.tempo < s.em) continue;
    s.em = null;
    s.trocas = [...s.trocas.filter((t) => m.tempo - t < NO.janela), m.tempo];
    ligar(m.terreno, p, !sinal);
    if (s.trocas.length < NO.trocas) continue;
    // o fio dá a volta nele: queima, para não piscar para sempre
    ligar(m.terreno, p, false);
    p.queimou = 1;
    m.terreno.pecaMudou(p);
    m.evento('queimouNo', p.x + 0.5, p.z + 0.5, { p: p.id });
  }
}

export const circuito = {
  nome: 'circuito',
  iniciar(m) {
    const t = m.terreno;
    t.fiacao = new Set(t.fios.keys()); // confere tudo uma vez ao abrir o mundo
    for (const p of t.luzes.values()) t.fiar(p);
    m.pisadas = new Map(); // placa, olho ou para-raios -> até quando continua ligado
    m.nos = new Map(); // nó ou ampulheta -> { em, trocas, sinal }: quando vai trocar, quando trocou e a última vez que teve sinal
    m.sinos = new Map(); // sino -> até quando não toca de novo
    m.seguindo = new Set(); // o que ainda vai obedecer ao fio: a porta espera quem está no vão
  },
  passo(m) {
    if (m.terreno.sensores.size && m.passos % 2 === 0) sentir(m);
    if (m.terreno.logicos.size && m.passos % 2 === 0) pensar(m);
    if (m.terreno.fiacao.size) for (const p of refazer(m.terreno)) m.seguindo.add(p);
    else if (m.passos % 5) return;
    for (const p of m.seguindo) if (obedecer(m, p)) m.seguindo.delete(p);
  },
};
