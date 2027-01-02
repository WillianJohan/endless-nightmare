// A esquiva certeira: quem dá o dash com o golpe já caindo ganha fôlego, Linha e um revide mais forte. Aqui só se olha o que os bichos
// e viajantes estão fazendo; quem ataca não sabe disto. Os números são `ESQUIVA`, em ./dados/combate.js.
import { ESQUIVA, ESTAMINA, LINHA } from './dados/combate.js';
import { BICHOS } from './dados/bichos.js';
import { aSalvo, fichaDe } from './golpes.js';
import { viajantesNoMundo } from './viajantes.js';

// fome, frio, poça e raio não são golpe de que se desvia
const GOLPES = new Set(['bicho', 'bandido', 'viajante', 'vila', 'vampiro', 'golem']);
export const causaDeGolpe = (causa) => GOLPES.has(causa);
const TIROS = new Set(['cuspe', 'farpa', 'teia']);
const ALCANCE_DE_GENTE = 2.6;
const longe = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);

export function esquivar(m, j, causa) {
  // só o dash: a travessia da adaga também livra, mas não é desvio
  if (!GOLPES.has(causa) || j.esquivou || !(j.rola > 0)) return;
  j.esquivou = true;
  j.estamina = Math.min(j.estaminaMax, j.estamina + ESTAMINA.dash);
  j.linha = Math.min(LINHA.max, j.linha + ESQUIVA.linha);
  j.esfria = Math.max(0, j.esfria - ESQUIVA.adianta);
  j.revide = ESQUIVA.dura;
  m.evento('esquivou', j.x, j.z, { j: j.id, s: ESQUIVA.dura });
}

// o golpe armado contra esta pessoa cai em instantes, e ela está ao alcance dele
function caindo(m, b, j) {
  const g = b.golpe;
  if (!g || b.sumido || b.morreu || aSalvo(m, b, j)) return false;
  if (g.corre) return longe(b, j) < ESQUIVA.perto + ESQUIVA.folga; // a investida vem correndo
  if (g.alvo !== j.id || !(g.t > 0 && g.t <= ESQUIVA.antes) || g.uiva || g.peca || g.nuvem) return false;
  const f = BICHOS[b.tipo] ? fichaDe(b) : null;
  // quem vai cuspir ou correr ainda não acertou ninguém: desses, conta o tiro e a corrida
  if (f && !g.especial && ['cuspe', 'investida', 'nuvem'].includes(f.golpe)) return false;
  return longe(b, j) <= (g.raio ?? f?.alcance ?? ALCANCE_DE_GENTE) + ESQUIVA.folga;
}
const passando = (t, j) => TIROS.has(t.tipo) && longe(t, j) < ESQUIVA.perto;

// a cada passo do instante invencível do dash. O golpe que cai nele também avisa, por `ferir`
export function vigiarEsquiva(m, j) {
  if (!(j.invencivel > 0) || !(j.rola > 0) || j.esquivou) return;
  if (m.tiros.some((t) => passando(t, j)) || [...m.bichos.values(), ...viajantesNoMundo(m)].some((b) => caindo(m, b, j))) esquivar(m, j, 'bicho');
}

// quanto vale o golpe de agora; o revide sai uma vez só
export function revidar(m, j, a) {
  if (!(j.revide > 0)) return 1;
  j.revide = 0;
  m.evento('revidou', j.x, j.z, { j: j.id, a });
  return ESQUIVA.dano;
}
