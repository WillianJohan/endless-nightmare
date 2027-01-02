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
import { ARMAS_COMANDOS } from './armas.js';
import { VIAJANTE_COMANDOS } from './viajante.js';
import { NIVEL_COMANDOS } from './nivel.js';
import { GOLEM_COMANDOS } from './golem.js';
import { VILA_COMANDOS } from './vila.js';
import { FEIRA_COMANDOS } from './feira.js';
import { CIDADE_COMANDOS } from './cidade.js';
import { PONTINHO_COMANDOS } from './pontinhos.js';
import { OFICINA_COMANDOS } from './oficina.js';
import { MORADA } from './morada.js';
import { LIDA_COMANDOS } from './lida.js';
import { DEFESA_COMANDOS } from './defesa.js';
import { ENCOMENDA_COMANDOS } from './encomenda.js';
import { ATITUDE_COMANDOS } from './atitude.js';
import { QUADRO_COMANDOS } from './quadro.js';

export const COMANDOS = juntar('comando', ANDAR, LUTAR, USAR, BOLSA, OBRA, LUZ, BAU, DORMIR, IMBUIR, ARMAS_COMANDOS, VIAJANTE_COMANDOS, NIVEL_COMANDOS, GOLEM_COMANDOS, VILA_COMANDOS, FEIRA_COMANDOS, CIDADE_COMANDOS, PONTINHO_COMANDOS, MORADA, OFICINA_COMANDOS, ATITUDE_COMANDOS, LIDA_COMANDOS, ENCOMENDA_COMANDOS, DEFESA_COMANDOS, QUADRO_COMANDOS);
