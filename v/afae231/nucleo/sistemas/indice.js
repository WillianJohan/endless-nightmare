// Os sistemas da simulação, na ordem em que rodam a cada passo de 1/20 s. Um sistema é um objeto com `nome` e, se precisar:
//   iniciar(m, dados)       ao abrir o mundo; `dados` é o cabeçalho salvo (ou o pedido de mundo novo)
//   passo(m)                a cada passo
//   aoCarregarChunk(m, c)   um chunk entrou na memória
//   aoSoltarChunk(m, c)     o chunk vai sair da memória
//   aoMoverPeca(m, de, para)   uma peça mudou de lugar; mudando de chunk, muda também de id
//   aoQuebrarPeca(m, p)      uma peça caiu de tanto apanhar, e ainda está no lugar (desmontar não conta)
//   aoDerrotar(m, caso)     alguém caiu: { quem, por, ajudaram, causa, morreu } (../derrotas.js)
//   guardar(m)              antes de salvar, sem tirar nada da memória
//   cabecalho(m)            campos a mais no cabeçalho salvo (cada um pede um limpador em ../salvo/indice.js)
// Sistema novo: um arquivo nesta pasta e uma linha na lista, no fim, a não ser que a ordem importe.
// `combate` vem logo depois de `gente`: o golpe guardado sai assim que a espera acaba, antes de os bichos pensarem.
// `pontinhos` vem antes de `forno`, `minerador` e `oficina`: a linha que volta de longe se põe em dia antes de alguém mexer nela.
import { relogio } from './relogio.js';
import { memoria } from './memoria.js';
import { gente } from './gente.js';
import { combate } from './combate.js';
import { bichos } from './bichos.js';
import { tiros, pocas, sangria, brilhos } from './golpes.js';
import { veneno } from './veneno.js';
import { elementos } from './elementos.js';
import { estacas } from './estacas.js';
import { ronda } from './ronda.js';
import { pontinhos } from './pontinhos.js';
import { fogo } from './fogo.js';
import { forno } from './forno.js';
import { minerador } from './minerador.js';
import { oficina } from './oficina.js';
import { clima } from './clima.js';
import { viajantes } from './viajantes.js';
import { roubos } from './roubos.js';
import { bolinhas } from './bolinhas.js';
import { golens } from './golens.js';
import { aldeias } from './aldeias.js';
import { noturnos } from './noturnos.js';
import { circuito } from './circuito.js';
import { moradores } from './moradores.js';
import { cidade } from './cidade.js';
import { fama } from './fama.js';
import { missoes } from './missoes.js';

export const SISTEMAS = [relogio, memoria, gente, combate, bichos, tiros, pocas, veneno, sangria, elementos, brilhos, estacas, ronda, pontinhos, fogo, forno, minerador, oficina, viajantes, clima, roubos, bolinhas, golens, moradores, cidade, aldeias, noturnos, circuito, fama, missoes];
