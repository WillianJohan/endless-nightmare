// O que se aceita de um arquivo: só entra o que tiver um limpador registrado aqui; o resto é descartado.
//   DO_MUNDO    { campo, limpar(valor, maisCamposDoPersonagem) }   campo do cabeçalho
//   DO_JOGADOR  { campo, limpar(valor, personagem) }               campo a mais de cada personagem
//   DO_CHUNK    { campo, limpar(valor, chave) }                    campo do registro de cada chunk
// Assunto novo: um arquivo nesta pasta e uma linha na lista.
import { jogadores } from './mundo/jogadores.js';
import { skin } from './mundo/skin.js';
import { viajantes } from './mundo/viajantes.js';
import { bolinhas } from './mundo/bolinhas.js';
import { roubos } from './mundo/roubos.js';
import { golens } from './mundo/golens.js';
import { treguas } from './mundo/treguas.js';
import { feiras } from './mundo/feiras.js';
import { dificuldade } from './mundo/dificuldade.js';
import { povo, culpas } from './mundo/povo.js';
import { cidade } from './mundo/cidade.js';
import { faccoes } from './mundo/faccoes.js';
import { missoes } from './mundo/missoes.js';
import { tirados } from './chunk/tirados.js';
import { plantadas } from './chunk/plantadas.js';
import { pecas } from './chunk/pecas.js';
import { soltos } from './chunk/soltos.js';
import { bichos } from './chunk/bichos.js';
import { fauna } from './chunk/fauna.js';
import { vilas, daVila } from './chunk/vilas.js';
import { cavado } from './chunk/cavado.js';
import { rebanho } from './chunk/rebanho.js';
import { fio, evolui } from './jogador/nivel.js';
import { linha, estaminaMax, magias, avisouFome } from './jogador/combate.js';
import { oficinas } from './jogador/oficinas.js';
import { quarto } from './jogador/cidade.js';
import { fama, famaDia } from './jogador/fama.js';

export const DO_MUNDO = [jogadores, viajantes, roubos, bolinhas, golens, povo, culpas, treguas, feiras, dificuldade, cidade, faccoes, missoes];
export const DO_JOGADOR = [skin, linha, estaminaMax, magias, avisouFome, fio, evolui, quarto, oficinas, fama, famaDia];
export const DO_CHUNK = [tirados, plantadas, pecas, soltos, bichos, fauna, vilas, daVila, cavado, rebanho];
