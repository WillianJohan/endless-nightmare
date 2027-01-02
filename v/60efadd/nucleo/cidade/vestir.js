// A roupa que se dá a um morador. A coisa fica inteira com ele, em `g.veste` (lugar -> item, com o gasto que tem), por cima da roupa em que ele
// nasceu, que é o `skin` e não muda: tirou, ele volta a ser como era. Armadura corta dano só de quem está de soldado; o resto é aparência.
import { ITENS } from '../dados/itens.js';
import { ARMADURA } from '../dados/regras.js';
import { DE_VESTIR, PARTES } from '../dados/skins.js';
import { comRoupa } from '../pessoa.js';
import { guardar } from './estoque.js';
import { anotarNoDiario, mexeu } from './fundar.js';
import { lidaDe } from './trabalho.js';

// onde esta coisa se veste num morador, ou null. Só o que tem desenho no boneco (dados/skins.js)
export const lugarDe = (i) => DE_VESTIR.find((l) => ITENS[i]?.[l] && PARTES[l].includes(i)) ?? null;
// o código do boneco como se vê
export const skinDe = (g) => comRoupa(g.skin, g.veste);

export function vestir(m, g, lugar, coisa) {
  const antes = g.veste[lugar] ?? null;
  if (coisa) g.veste[lugar] = coisa;
  else delete g.veste[lugar];
  const v = m.viajantes.get(g.id);
  if (v) v.skin = skinDe(g);
  mexeu(m);
  return antes;
}
// foi embora: o que era de vocês fica, nos armazéns ou ao pé do Carretel
export function devolverRoupa(m, g) {
  for (const l of Object.keys(g.veste)) {
    const resta = guardar(m, vestir(m, g, l, null));
    if (resta) m.largar(resta, m.cidade.x + 0.5, m.cidade.z + 1.6, 0.6);
  }
}
// Quanto do dano passa pela armadura do soldado, que se gasta nisso, como a de quem joga. Quem chama é a conta do dano (../viajantes.js)
export function aparar(m, v, dano) {
  const g = v.mora && m.cidade?.gente.find((o) => o.id === v.id);
  if (!g || lidaDe(g) !== 'soldado') return dano;
  for (const l of ARMADURA) {
    const e = g.veste[l];
    if (!e) continue;
    const corta = ITENS[e.i][l];
    e.u -= dano * corta;
    dano *= 1 - corta;
    if (e.u > 0) continue;
    vestir(m, g, l, null);
    anotarNoDiario(m, 'gastou', g.nome, e.i);
  }
  return dano;
}
