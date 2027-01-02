// Mexer no baú de uma vila. O que as pessoas guardaram ali (`deixado`) continua sendo delas; pegar o resto com um morador vendo é roubo.
import { ESTRAGO, POVO } from '../dados/vilas/povo.js';
import { fezMal } from '../fama.js';
import { agrediu, dever } from '../lado.js';
import { fezSujeira } from '../missoes/missoes.js';
import { longe, maisPerto } from '../viajantes.js';
import { dizer } from './moradores.js';

// o morador que está vendo a pessoa, ou null
const testemunha = (m, vila, j) =>
  maisPerto(j, [...m.viajantes.values()].filter((v) => v.vila === vila && v.faz?.t !== 'descansar' && longe(v, j) < POVO.vigia && m.terreno.ve(v, j, m.tempo)), POVO.vigia);

const JUNTO = 3; // o que se pega de uma vez só (pegar tudo) é um roubo só
const ultimos = new WeakMap(); // pessoa -> a hora do último roubo visto
export function guardouNoBau(p, i, n) {
  if (p.vila) p.deixado = { ...p.deixado, [i]: (p.deixado?.[i] ?? 0) + n };
}
export function pegouDoBau(m, j, p, i, n) {
  if (!p.vila) return;
  const meu = Math.min(n, p.deixado?.[i] ?? 0);
  if (meu) {
    p.deixado = { ...p.deixado, [i]: p.deixado[i] - meu };
    if (!p.deixado[i]) delete p.deixado[i];
  }
  if (n > meu) fezSujeira(m, j, 'bau'); // há quem pague por isso (../missoes/)
  const viu = n > meu && testemunha(m, p.vila, j);
  if (!viu || m.tempo - (ultimos.get(j) ?? -Infinity) < JUNTO) return;
  ultimos.set(j, m.tempo);
  dizer(m, viu, 'ladrao', { j: j.id });
  dever(m, p.vila, j, ESTRAGO.roubo);
  fezMal(m, j, 'roubar', null, [viu]);
  agrediu(m, p.vila, j); // uma vez só fecha as portas; insistir vira briga
}
