// Quem derrubou quem. Todo dano com autor passa por `marcarAutor`; quando alguém cai, `mundo.derrotou(quem, causa)` avisa os sistemas que
// têm `aoDerrotar(m, caso)`. É por aqui que missões, fama e facções ficam sabendo: `m.eventos` é da tela, e a sala o esvazia.
//   caso = { quem, por, ajudaram, causa, morreu }
// `quem`, `por` e os de `ajudaram` são os próprios seres (pessoa, viajante, golem ou bicho). `por` é quem bateu por último, ou null sem
// culpado; `ajudaram` são os outros que bateram há pouco. `morreu` é falso para quem só vai se tratar e volta (o amigo e o morador).
const LEMBRA = 20; // segundos: sangrando, envenenado ou queimado na luz, quem bateu por último ainda leva o crédito
const golpes = new WeakMap(); // quem apanhou -> Map(quem bateu -> quando)

export function marcarAutor(m, alvo, quem) {
  if (!quem || quem === alvo) return;
  if (!golpes.has(alvo)) golpes.set(alvo, new Map());
  const l = golpes.get(alvo);
  l.delete(quem); // o último fica no fim
  l.set(quem, m.tempo);
}
// quem bateu há pouco, do último para o primeiro. Pergunta uma vez só: depois disto, esquece
export function culpados(m, alvo) {
  const l = [...(golpes.get(alvo) ?? [])].filter(([, em]) => m.tempo - em <= LEMBRA).map(([o]) => o);
  golpes.delete(alvo);
  return l.reverse();
}
// 'pessoa', 'viajante', 'golem' ou 'bicho'
export const especieDe = (o) => (o.golem ? 'golem' : o.viajante ? 'viajante' : o.tipo ? 'bicho' : 'pessoa');
