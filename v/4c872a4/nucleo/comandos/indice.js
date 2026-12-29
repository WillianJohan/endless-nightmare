// Todos os pedidos que o jogo aceita. Assunto novo: um arquivo nesta pasta e uma linha em cada lista abaixo.
import { juntar } from '../juntar.js';
import { ANDAR } from './andar.js';
import { LUTAR } from './lutar.js';
import { USAR } from './usar.js';
import { BOLSA } from './bolsa.js';
import { OBRA } from './obra.js';
import { LUZ } from './luz.js';
import { BAU } from './bau.js';
import { DORMIR } from './dormir.js';
import { IMBUIR } from './imbuir.js';
import { VIAJANTE_COMANDOS } from './viajante.js';
import { NIVEL_COMANDOS } from './nivel.js';

export const COMANDOS = juntar('comando', ANDAR, LUTAR, USAR, BOLSA, OBRA, LUZ, BAU, DORMIR, IMBUIR, VIAJANTE_COMANDOS, NIVEL_COMANDOS);
