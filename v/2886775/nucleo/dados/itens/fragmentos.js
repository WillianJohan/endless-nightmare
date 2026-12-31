// O que os monstros da noite largam para imbuir arma; o efeito de cada um está em ../encantos.js.
import { ENCANTOS } from '../encantos.js';

const NOMES = {
  pancada: 'Fragmento de pancada',
  espreita: 'Fragmento de sombra',
  esporo: 'Fragmento de esporo',
  farpa: 'Fragmento de farpa',
  tremor: 'Fragmento de tremor',
  sede: 'Fragmento de sede',
};
export const FRAGMENTOS = Object.fromEntries(
  Object.entries(ENCANTOS).map(([e, d]) => [d.fragmento, { nome: NOMES[e], pilha: 20, encanta: e, diz: `Na bancada de imbuir: ${d.diz[0].toLowerCase()}${d.diz.slice(1)}` }]),
);
