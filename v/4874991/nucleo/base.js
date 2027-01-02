// A base de quem joga: o que está na cidade, ou perto de cama, baú ou bancada. Quem está longe precisa saber que o fogo dela apagou ou que
// estão quebrando tudo; fogueira de acampamento no meio do mato não avisa ninguém.
import { camadaDe, noTerreo } from './andares.js';
import { pecasPerto } from './comandos/comum.js';
import { AVISO_DA_BASE as A } from './dados/base.js';
import { CIDADE_SUA } from './dados/cidade.js';
import { PECAS } from './dados/itens.js';

const daCasa = (p) => !p.vila && (!!PECAS[p.tipo].camas || !!PECAS[p.tipo].guarda || p.tipo === 'bancada');
export function daBase(m, p) {
  if (p.vila) return false;
  if (daCasa(p)) return true;
  const c = m.cidade;
  if (c && camadaDe(p.z) !== 'caverna' && Math.hypot(p.x - c.x, noTerreo(p.z) - c.z) <= CIDADE_SUA.raio) return true;
  return pecasPerto(m.terreno, { x: p.x + 0.5, z: p.z + 0.5 }, A.perto).some(daCasa);
}

// uma luz da base acabou. `resta`: quantas outras fortes continuam acesas ali em volta
export function apagouNaBase(m, p) {
  if (!daBase(m, p)) return;
  const resta = [...m.terreno.luzes.values()].filter((o) => o !== p && Math.hypot(o.x - p.x, o.z - p.z) <= A.luz && m.terreno.acesa(o, m.tempo)).length;
  m.evento('fogoApagou', p.x + 0.5, p.z + 0.5, { p: p.id, tipo: p.tipo, resta, todos: true });
}
// um bicho acabou de bater nesta peça. Perder cama, baú ou bancada avisa sempre; o resto, uma vez a cada `calma`
export function bateramNaBase(m, p) {
  const perdeu = p.vida <= 0 && daCasa(p);
  if (p.vila || PECAS[p.tipo].desce || (!perdeu && m.tempo - (m.baseAvisada ?? -Infinity) < A.calma) || !daBase(m, p)) return;
  m.baseAvisada = m.tempo;
  m.evento(perdeu ? 'basePerdeu' : 'baseAtacada', p.x + 0.5, p.z + 0.5, { tipo: p.tipo, todos: true });
}
