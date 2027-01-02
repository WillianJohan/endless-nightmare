// O que há na natureza em volta da cidade para quem trabalha fora: a árvore do lenhador, a pedra do mineiro, a moita do catador. Só o que está
// no chão que a grade do caminho conhece, e nunca no quintal: a menos de `QUINTAL` blocos de qualquer construção, é de quem joga.
import { COISAS } from '../dados/biomas.js';
import { CHUNK } from '../dados/regras.js';
import { TRABALHOS } from '../dados/trabalhos.js';
import { distPeca } from '../terreno.js';
import { longe } from '../viajantes.js';
import { aoLadoDe } from '../vilas/caminho.js';
import { carreteisDe, naCidade } from './area.js';
import { pecasDaCidade } from './casas.js';

const QUINTAL = 8;
const VALE = 400; // passos do mundo até olhar a natureza de novo
const TENTA = 8; // quantas das mais perto ele confere se dá para chegar
const QUAIS = {
  lenhador: (d) => d.solido && d.corta?.tora,
  mineiro: (d) => d.solido && d.mina && !d.rocha && !d.raro && !d.duro,
  catador: (d) => !d.solido && d.da && !d.abre && Object.keys(d.da).some((i) => i in TRABALHOS.catador.da),
};
// uma lista por ofício, do que os pedaços carregados têm; olhar coisa por coisa sai bem mais barato que quadrado por quadrado
function daqui(m, lugar) {
  const g = m.grade;
  const ja = m.recursos;
  if (ja?.area === g.area && m.passos - ja.em < VALE) return ja;
  const r = { area: g.area, em: m.passos, obras: -1, lenhador: [], mineiro: [], catador: [] };
  for (let cz = Math.floor(g.z0 / CHUNK); cz * CHUNK < g.z0 + g.H; cz++)
    for (let cx = Math.floor(g.x0 / CHUNK); cx * CHUNK < g.x0 + g.L; cx++)
      for (const [k, tipo] of m.terreno.chunks.get(`${cx},${cz}`)?.coisas ?? []) {
        const qual = COISAS[tipo] && Object.keys(QUAIS).find((q) => QUAIS[q](COISAS[tipo]));
        if (!qual) continue;
        const [x, z] = [cx * CHUNK + (k % CHUNK), cz * CHUNK + Math.floor(k / CHUNK)];
        if (x < g.x0 || z < g.z0 || x >= g.x0 + g.L || z >= g.z0 + g.H) continue;
        r[qual].push({ x, z, tipo });
      }
  return (m.recursos = r);
}
// perto de construção? A resposta fica guardada até a próxima obra
function noQuintal(m, r, lugar, o) {
  if (r.obras !== m.grade.vez) Object.assign(r, { obras: m.grade.vez, pecas: pecasDaCidade(m.terreno, lugar), quintal: new Map() });
  let sim = r.quintal.get(o);
  if (sim === undefined) {
    const meio = { x: o.x + 0.5, z: o.z + 0.5 };
    sim = naCidade(lugar, o) && (carreteisDe(lugar).some((c) => longe(c, meio) < QUINTAL) || r.pecas.some((p) => distPeca(p, meio.x, meio.z) < QUINTAL));
    r.quintal.set(o, sim);
  }
  return sim;
}
// o mais perto dele a que se chega e em que ninguém mais está trabalhando: { x, z, olha, coisa: [x, z], tipo }, ou null
export function acharRecurso(m, v, lugar, qual) {
  if (!QUAIS[qual] || !m.grade?.pronta) return null;
  const r = daqui(m, lugar);
  const deOutro = new Set([...m.viajantes.values()].filter((o) => o !== v && o.faz?.coisa).map((o) => String(o.faz.coisa)));
  const perto = r[qual].map((o) => ({ o, d: longe(v, o) })).sort((a, b) => a.d - b.d);
  let n = 0;
  for (const { o } of perto) {
    if (n >= TENTA) break;
    const agora = m.terreno.coisaEm(o.x, o.z);
    if (!agora || agora.tirado || deOutro.has(`${o.x},${o.z}`) || noQuintal(m, r, lugar, o)) continue;
    n++;
    const la = aoLadoDe(m, v, lugar, o);
    if (la) return { ...la, olha: { x: o.x + 0.5, z: o.z + 0.5 }, coisa: [o.x, o.z], tipo: o.tipo };
  }
  return null;
}
