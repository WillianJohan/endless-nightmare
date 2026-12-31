// De que lado cada um está, para o golem e para o povo das vilas: quem defendem e quem atacam. É a ÚNICA regra disso; quem passar a
// existir (vampiro) entra em `seres` e em `lado`, e o resto não muda. Aqui também mora a culpa: a briga, que passa, e o estrago, que se paga.
import { BICHOS, manso } from './dados/bichos.js';
import { GOLEM } from './dados/golem.js';
import { ESTRAGO } from './dados/vilas/povo.js';
import { povoDe } from './vilas/ficha.js';

const dist = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
export const golensNoMundo = (m) => (m.golens?.size ? [...m.golens.values()] : []);
const viajantes = (m) => (m.viajantes?.size ? [...m.viajantes.values()].filter((v) => !v.dono || m.jogadores[v.dono]?.on) : []);

// todos os que o golem leva em conta
export const seres = (m) => [...m.vivos, ...viajantes(m), ...golensNoMundo(m), ...m.bichos.values()];

// o lugar que ele guarda, com `folga` a mais. Embaixo da terra e nos andares de cima as coordenadas já caem longe
export const noTerritorio = (g, o, folga = 0) => dist(g.casa, o) <= g.territorio + folga;

// 'defende', 'ataca' ou null (não é com ele). `g` é o golem, ou o morador (também tem `vila`). Não olha distância: isso é de `noTerritorio`
export function lado(m, g, o) {
  if (o === g || o.morreu || o.sumido || o.morto || o.caido || o.vida <= 0) return null;
  if (o.golem) return 'defende';
  if (o.viajante) {
    // gente de vila está com a vila até quando briga; a briga dela com alguém de fora não é com o golem de outro lugar
    if (o.vila) return o.vila === g.vila || !o.hostil ? 'defende' : null;
    if (!o.hostil) return 'defende';
    // está só revidando quem bateu nele dentro da vila: o errado é o outro
    if (g.vila && o.vitima && o.vitima === o.alvo) return 'defende';
    // desavença entre amigos não é assunto do golem
    return o.briga ? null : 'ataca';
  }
  if (o.tipo && BICHOS[o.tipo]) {
    if (manso(o)) return null;
    if (o.virou) return 'ataca';
    // de dia, só o que está atacando alguém que ele defende
    if (!(o.bravo > 0) || !BICHOS[o.tipo].dia.dano) return null;
    const vitima = seres(m).find((q) => q.id === o.alvo);
    return vitima && (vitima === g || (!BICHOS[vitima.tipo] && lado(m, g, vitima) === 'defende')) ? 'ataca' : null;
  }
  return culpado(m, g.vila, o.id) ? 'ataca' : 'defende';
}

// ---- quem atacou a vila
export const culpado = (m, vila, id) => !!vila && (m.culpas?.get(vila)?.[id]?.ate ?? 0) > m.tempo;
const contaDe = (m, vila, j) => {
  if (!m.culpas.has(vila)) m.culpas.set(vila, {});
  return (m.culpas.get(vila)[j.id] ??= { n: 0, em: 0, ate: 0 });
};
// chame quando uma pessoa ataca alguém da vila: um tapa sem querer passa, insistir não. Devolve se agora ela é inimiga
export function agrediu(m, vila, j) {
  if (!vila) return false;
  const c = contaDe(m, vila, j);
  c.n = m.tempo - c.em > GOLEM.culpa.janela ? 1 : c.n + 1;
  c.em = m.tempo;
  const antes = c.ate > m.tempo;
  if (!antes && c.n < GOLEM.culpa.pancadas) return false;
  c.ate = m.tempo + GOLEM.culpa.dura;
  if (!antes) {
    m.evento('golemBravo', j.x, j.z, { j: j.id });
    dever(m, vila, j, ESTRAGO.briga);
  }
  return true;
}
// matou um morador: vira inimiga na hora, sem contar pancada
export function matou(m, vila, j, estrago) {
  const c = contaDe(m, vila, j);
  if (!culpado(m, vila, j.id)) m.evento('golemBravo', j.x, j.z, { j: j.id });
  Object.assign(c, { em: m.tempo, ate: m.tempo + GOLEM.culpa.dura });
  dever(m, vila, j, estrago);
}

// ---- o estrago: fica na conta até ser pago, e enquanto isso a vila fecha as portas (vilas/portas.js). Só onde mora gente
export const devido = (m, vila, id) => m.culpas?.get(vila)?.[id]?.deve ?? 0;
// { pessoa: estrago } de quem deve, ou null
export function dividas(m, vila) {
  const lista = Object.entries(m.culpas.get(vila) ?? {}).filter(([, c]) => c.deve > 0);
  return lista.length ? Object.fromEntries(lista.map(([id, c]) => [id, c.deve])) : null;
}
function avisarPovo(m, vila) {
  const deve = dividas(m, vila);
  for (const v of m.viajantes.values()) if (v.vila === vila) v.deve = deve;
}
export function dever(m, vila, j, estrago) {
  if (!m.comViajantes || !povoDe(vila)) return;
  const c = contaDe(m, vila, j);
  const antes = c.deve > 0;
  c.deve = Math.min(ESTRAGO.max, (c.deve ?? 0) + estrago);
  avisarPovo(m, vila);
  if (!antes) m.evento('fechouPortas', j.x, j.z, { j: j.id });
}
// pagou: acaba a dívida e a briga
export function quitar(m, vila, j) {
  const lista = m.culpas.get(vila);
  if (lista) delete lista[j.id];
  avisarPovo(m, vila);
}
// a morte encerra a briga, mas não a dívida; o que venceu sai da lista
export function perdoar(m) {
  for (const [vila, lista] of m.culpas) {
    for (const [id, c] of Object.entries(lista)) {
      if (m.jogadores[id]?.morto) Object.assign(c, { n: 0, em: -Infinity, ate: 0 });
      if (!(c.deve > 0) && c.ate <= m.tempo && m.tempo - c.em > GOLEM.culpa.janela) delete lista[id];
    }
    if (!Object.keys(lista).length) m.culpas.delete(vila);
  }
}
