// Em quanto tempo volta o que se tirou do mundo: a árvore, a planta, a pedra e o que estava solto no chão têm cada um a sua espera.
import { VOLTA } from './dados/regras.js';
import { COISAS } from './dados/biomas.js';

export function voltaDe(tipo) {
  const d = COISAS[tipo];
  if (!d) return VOLTA.arvore; // não se sabe o que era: a maior espera
  return d.corta ? VOLTA.arvore : d.mina ? VOLTA.pedra : d.planta ? VOLTA.catar : VOLTA.solto;
}
