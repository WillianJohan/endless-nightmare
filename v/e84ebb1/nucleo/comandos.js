// O que uma pessoa pode pedir. Tudo é conferido aqui e em comandos/, porque o pedido pode vir de outro navegador.
import { COMANDOS } from './comandos/indice.js';

export { temBancada, oficinasPerto, tudoDe, bausPerto, pecasPerto, semVaga, oficinaDe, obraLivre } from './comandos/comum.js';

export function executar(m, j, c) {
  if (j.morto || typeof c.t !== 'string' || !Object.hasOwn(COMANDOS, c.t)) return false;
  return COMANDOS[c.t](m, j, c) === true;
}
