// O construtor da cidade: refaz o que quebraram e conserta o que está rachado, com o material das casas que têm regra. A cidade lembra as
// últimas peças quebradas (`m.cidade.quebradas`); o que alguém desmontou não entra. Telhado, escada, descida, golem e Carretel ficam de fora.
import { CIDADE_SUA as C } from '../dados/cidade.js';
import { PECAS } from '../dados/itens.js';
import { ANDARES, camadaDe, noTerreo } from '../andares.js';
import { chaveBeira } from '../casa.js';
import { assentar, erguer, ocupado } from '../comandos/obra.js';
import { medidas } from '../terreno.js';
import { pecasDaCidade } from './casas.js';
import { mexeuNo, temPara, trocar } from './estoque.js';

const PARTE = 0.25; // da vida, por conserto
const refaz = (tipo) => {
  const d = PECAS[tipo];
  return !!d.receita && !d.teto && !d.sobe && !d.desce && !d.golem && !d.funda && !d.desfaz && !d.cesto && !d.fio;
};
const alcance = (c, p) => typeof camadaDe(p.z) === 'number' && camadaDe(p.z) <= ANDARES && Math.hypot(p.x - c.x, noTerreo(p.z) - c.z) <= C.raio;

// uma peça caiu de tanto apanhar (../mundo.js)
export function lembrarQuebrada(m, p) {
  const c = m.cidade;
  if (!c || p.vila || !refaz(p.tipo) || !alcance(c, p)) return;
  c.quebradas.push({ tipo: p.tipo, x: p.x, z: p.z, g: p.g ?? 0, ...(p.v && { v: 1 }) });
  c.quebradas.splice(0, c.quebradas.length - C.max.quebradas);
}
// o lugar ainda serve? 'sim', 'nao' (já tem outra coisa ali) ou 'depois' (gente ou bicho em cima). Vale também longe, onde a natureza não
// está na memória: aí só se olha o que foi construído
function olhar(m, q) {
  const t = m.terreno;
  const d = PECAS[q.tipo];
  const nao = t.empecilho(q.tipo, q.x, q.z, m.tempo, q.g);
  if (nao && nao !== 'longe') return 'nao';
  if (d.beira) return t.beiras.has(chaveBeira(q.x, q.z, q.g)) ? 'nao' : 'sim';
  const { w, h } = medidas(q);
  for (let k = 0; k < w * h; k++) if ((d.piso ? t.pisos : t.celas).has(`${q.x + (k % w)},${q.z + Math.floor(k / w)}`)) return 'nao';
  if (d.passa) return 'sim';
  const emCima = [...m.viajantes.values()].some((v) => v.x > q.x - 0.4 && v.x < q.x + w + 0.4 && v.z > q.z - 0.4 && v.z < q.z + h + 0.4);
  return emCima || ocupado(m, { w, h }, q.x, q.z) ? 'depois' : 'sim';
}
// o conserto custa do que a peça mais leva
const principal = (tipo) => Object.entries(PECAS[tipo].receita).sort((a, b) => b[1] - a[1])[0][0];
const rachadas = (m) => pecasDaCidade(m.terreno, m.cidade).filter((p) => !p.vila && refaz(p.tipo) && p.vida < PECAS[p.tipo].vida);

// há o que fazer agora, com o material que existe?
export function haObra(m) {
  const { quebradas } = m.cidade;
  return quebradas.some((q) => temPara(m, PECAS[q.tipo].receita)) || rachadas(m).some((p) => temPara(m, { [principal(p.tipo)]: 1 }));
}

// uma tarefa do construtor. Devolve a peça em que mexeu, ou null se não há nada que dê para fazer
export function trabalharNaObra(m) {
  const c = m.cidade;
  for (const q of [...c.quebradas]) {
    const pode = olhar(m, q);
    if (pode === 'nao') c.quebradas.splice(c.quebradas.indexOf(q), 1);
    if (pode !== 'sim' || !trocar(m, PECAS[q.tipo].receita)) continue;
    c.quebradas.splice(c.quebradas.indexOf(q), 1);
    const p = erguer(m, q.tipo, q.x, q.z, q.g, q.v);
    assentar(m, p);
    m.evento('construiu', p.x + 0.5, p.z + 0.5, { tipo: p.tipo });
    return p;
  }
  const p = rachadas(m).find((o) => trocar(m, { [principal(o.tipo)]: 1 }));
  if (!p) return null;
  const { vida } = PECAS[p.tipo];
  p.vida = Math.min(vida, p.vida + vida * PARTE);
  mexeuNo(m, p);
  return p;
}
