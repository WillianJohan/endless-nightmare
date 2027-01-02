// Os geradores que o jogo conhece. Cada mundo guarda o número do seu e volta sempre a ele.
// Fora daqui e de geradores/, só o Terreno usa isto: o resto do jogo pergunta ao terreno.
import { GERADOR } from './dados/regras.js';
import * as g1 from './geradores/g1.js';
import * as g2 from './geradores/g2.js';
import * as g3 from './geradores/g3.js';

export const GERADORES = { [g1.VERSAO]: g1, [g2.VERSAO]: g2, [g3.VERSAO]: g3 };
export const temGerador = (versao) => Object.hasOwn(GERADORES, versao);
export const { sementeDe } = g1;

export function criarGerador(semente, versao = GERADOR) {
  if (!temGerador(versao)) throw new Error(`gerador desconhecido: ${versao}`);
  return GERADORES[versao].criar(semente);
}
