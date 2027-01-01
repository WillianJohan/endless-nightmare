// Armas de mão e de tiro, e a munição. Cada arma de mão tem um estilo, que dá o ritmo; há uma de cada estilo por fase do jogo:
// a primeira (sílex), a do meio (reforçada com pedra, couro, resina) e a do avesso (o que os mutantes largam).
import { ESTILOS } from '../combate.js';

const arma = (estilo, dano, mais) => {
  const e = ESTILOS[estilo];
  return { estilo, dano, ritmo: e.ritmo, alcance: e.alcance, arco: e.arco, empurra: e.empurra, ...mais };
};
const de = (nome, mao, usos, receita, mais) => ({ nome, pilha: 1, mao, usos, banca: true, receita, ...mais });
const arco = (dano, longe) => arma('arco', dano, { tiro: 'flecha', longe });
const bumerangue = (dano, longe) => arma('bumerangue', dano, { tiro: 'bumerangue', longe });
// o que se joga: sai da pilha que está na mão. O que cada um deixa no chão está em ARREMESSOS (../combate.js)
const jogar = (nome, mao, receita, diz, mais) => ({ nome, pilha: 10, mao: { longe: 7, ritmo: 1, ...mao, joga: true }, banca: true, receita, diz, ...mais });

export const ARMAS = {
  adagaPedregulho: de('Faca de pedregulho', arma('adaga', 8), 40, { graveto: 1, pedra: 2 }, { banca: false, diz: 'Gasta logo.' }),
  adagaSilex: de('Adaga de sílex', arma('adaga', 11), 110, { graveto: 1, silex: 3, capim: 1 }, {
    banca: false,
    diz: 'Rápida e de perto.',
  }),
  adagaPedra: de('Adaga reforçada', arma('adaga', 16), 140, { graveto: 1, pedra: 3, silex: 3, couro: 1 }, { jeito: 'reforcada' }),
  adagaNavalha: de('Adaga navalha', arma('adaga', 24), 200, { adagaPedra: 1, navalha: 3, resina: 1 }, { jeito: 'navalha' }),
  espadaPedregulho: de('Espada de pedregulho', arma('espada', 14), 45, { graveto: 3, pedra: 4 }, { banca: false, diz: 'Gasta logo.' }),
  espadaMadeira: de('Espada de madeira', arma('espada', 18), 80, { tora: 1, graveto: 2, capim: 2 }),
  espadaSilex: de('Espada de sílex', arma('espada', 21), 110, { graveto: 3, silex: 4, capim: 2 }),
  espadaPedra: de('Espada reforçada', arma('espada', 30), 140, { tora: 2, pedra: 6, silex: 2 }, { jeito: 'reforcada' }),
  espadaNavalha: de('Espada navalha', arma('espada', 38), 160, { espadaPedra: 1, navalha: 4, resina: 2 }, { jeito: 'navalha' }),
  machadoSilex: de('Machado de guerra', arma('machado', 30), 100, { tora: 1, silex: 4, capim: 2 }, { diz: 'Lento e forte.' }),
  machadoPedra: de('Marreta reforçada', arma('machado', 44), 130, { tora: 3, pedra: 8, couro: 2 }, { jeito: 'reforcada' }),
  machadoChifre: de('Machado de chifre', arma('machado', 60), 160, { machadoPedra: 1, chifre: 3, resina: 2 }, { jeito: 'chifre' }),
  lancaPedregulho: de('Lança de pedregulho', arma('lanca', 14), 40, { graveto: 4, pedra: 3 }, { banca: false, diz: 'Alcança mais longe. Gasta logo.' }),
  lanca: de('Lança de sílex', arma('lanca', 23), 110, { graveto: 4, silex: 2, capim: 2 }, { diz: 'Alcança mais longe.' }),
  lancaPedra: de('Lança reforçada', arma('lanca', 32), 130, { tora: 1, pedra: 4, silex: 3, couro: 1 }, { jeito: 'reforcada' }),
  lancaChifre: de('Lança de chifre', arma('lanca', 44), 180, { lancaPedra: 1, chifre: 2, glandula: 2 }, { jeito: 'chifre' }),
  manoplaPedregulho: de('Manopla de pedregulho', arma('manopla', 6), 60, { capim: 4, pedra: 3 }, { banca: false, diz: 'Socos bem rápidos. Gasta logo.' }),
  manoplaSilex: de('Manopla de sílex', arma('manopla', 10), 170, { capim: 6, silex: 4, graveto: 1 }, { diz: 'Socos bem rápidos.' }),
  manoplaPedra: de('Manopla reforçada', arma('manopla', 15), 220, { couro: 2, pedra: 5, silex: 2 }, { jeito: 'reforcada' }),
  manoplaChifre: de('Manopla de chifre', arma('manopla', 19), 300, { manoplaPedra: 1, chifre: 2, resina: 2 }, { jeito: 'chifre' }),
  foicePedregulho: de('Foice de pedregulho', arma('foice', 17), 40, { graveto: 4, pedra: 4 }, { banca: false, diz: 'Corta quem está em volta. Gasta logo.' }),
  foiceSilex: de('Foice de sílex', arma('foice', 27), 105, { tora: 1, silex: 4, capim: 3 }, { diz: 'Corta quem está em volta.' }),
  foicePedra: de('Foice reforçada', arma('foice', 38), 135, { tora: 2, pedra: 5, silex: 3, couro: 1 }, { jeito: 'reforcada' }),
  foiceNavalha: de('Foice navalha', arma('foice', 48), 165, { foicePedra: 1, navalha: 4, resina: 2 }, { jeito: 'navalha' }),
  bumeranguePedregulho: de('Bumerangue de pedregulho', bumerangue(9, 5), 45, { graveto: 4, pedra: 2 }, { banca: false, diz: 'Vai e volta. Gasta logo.' }),
  bumerangueSilex: de('Bumerangue de sílex', bumerangue(19, 6), 110, { tora: 1, silex: 3, capim: 2 }, { diz: 'Vai e volta, e fere nos dois caminhos.' }),
  bumeranguePedra: de('Bumerangue reforçado', bumerangue(26, 6.5), 140, { tora: 1, pedra: 4, silex: 2, couro: 1 }, { jeito: 'reforcada' }),
  bumerangueChifre: de('Bumerangue de chifre', bumerangue(38, 7), 190, { bumeranguePedra: 1, chifre: 2, glandula: 1 }, { jeito: 'chifre' }),
  arcoPedregulho: de('Arco de pedregulho', arco(13, 7), 40, { graveto: 4, capim: 4, pedra: 1 }, { banca: false, diz: 'Gasta uma flecha por tiro. Gasta logo.' }),
  arco: de('Arco', arco(22, 9), 100, { graveto: 4, capim: 6, resina: 1 }, { diz: 'Gasta uma flecha por tiro.' }),
  arcoCouro: de('Arco reforçado', arco(31, 10), 160, { arco: 1, couro: 2, resina: 2 }, { jeito: 'reforcada' }),
  arcoNavalha: de('Arco navalha', arco(38, 11), 220, { arcoCouro: 1, navalha: 2, glandula: 2 }, { jeito: 'navalha' }),
  flecha: { nome: 'Flecha', pilha: 40, rende: 4, receita: { graveto: 2, silex: 1 }, outras: [{ graveto: 1, pena: 1 }] },
  frasco: jogar('Frasco corrosivo', { dano: 40, tiro: 'frasco', area: 1.8 }, { glandula: 1, resina: 1 }, 'Arremessa: 40 de dano em volta.'),
  poteFogo: jogar('Pote de fogo', { dano: 15, tiro: 'poteFogo', area: 1.7 }, { argila: 1, resina: 2, carvao: 1 }, 'Arremessa: o chão queima por 5 segundos.', { rende: 2 }),
  bombaEsporo: jogar('Bomba de esporo', { dano: 5, tiro: 'bombaEsporo', area: 2.5 }, { esporoAzul: 2, argila: 1 }, 'Arremessa: a nuvem deixa os bichos lentos.', { rende: 2 }),
  rede: jogar('Rede', { dano: 2, tiro: 'rede', area: 1 }, { corda: 3, pedra: 2 }, 'Arremessa: prende por 3 segundos. Bicho grande se solta antes.'),
  corneta: {
    nome: 'Corneta de concha',
    pilha: 1,
    mao: { toca: true, ritmo: 1.2 },
    usos: 15,
    banca: true,
    receita: { concha: 3, corda: 1 },
    diz: 'Golpear toca: espanta os bichos em volta. Os grandes não ligam.',
  },
  tonico: {
    nome: 'Tônico de mel',
    pilha: 5,
    forca: { dano: 1.25, dura: 30 },
    banca: 'caldeirao',
    receita: { mel: 2, esporoAzul: 1, fruta: 1 },
    diz: 'Bate 25% mais forte por 30 segundos.',
  },
};
// o que se faz só com graveto e pedra solta, sem bancada: gasta logo
export const ARMAS_DE_PEDREGULHO = ['adagaPedregulho', 'manoplaPedregulho', 'espadaPedregulho', 'foicePedregulho', 'lancaPedregulho', 'arcoPedregulho', 'bumeranguePedregulho'];
// para a tela de fabricar: o que há de cada estilo em cada fase
export const ARMAS_POR_FASE = [
  ['adagaSilex', 'manoplaSilex', 'espadaSilex', 'foiceSilex', 'machadoSilex', 'lanca', 'arco', 'bumerangueSilex'],
  ['adagaPedra', 'manoplaPedra', 'espadaPedra', 'foicePedra', 'machadoPedra', 'lancaPedra', 'arcoCouro', 'bumeranguePedra'],
  ['adagaNavalha', 'manoplaChifre', 'espadaNavalha', 'foiceNavalha', 'machadoChifre', 'lancaChifre', 'arcoNavalha', 'bumerangueChifre'],
];
// da mais fraca à mais forte, em cada estilo: a ordem do livro
export const ARMAS_POR_ESTILO = {
  adaga: ['adagaPedregulho', 'adagaSilex', 'adagaPedra', 'adagaFerro', 'adagaNavalha', 'adagaPrata', 'adagaCristal'],
  manopla: ['manoplaPedregulho', 'manoplaSilex', 'manoplaPedra', 'manoplaFerro', 'manoplaChifre', 'manoplaPrata', 'manoplaCristal'],
  espada: ['espadaPedregulho', 'espadaMadeira', 'espadaSilex', 'espadaPedra', 'espadaFerro', 'espadaNavalha', 'laminaPrata', 'laminaCristal'],
  foice: ['foicePedregulho', 'foiceSilex', 'foicePedra', 'foiceFerro', 'foiceNavalha', 'foicePrata', 'foiceCristal'],
  machado: ['machadoPedregulho', 'clavaOsso', 'machadoSilex', 'machadoPedra', 'marretaFerro', 'machadoChifre', 'marretaPrata', 'marretaCristal'],
  lanca: ['lancaPedregulho', 'lanca', 'lancaPedra', 'lancaFerro', 'lancaChifre', 'lancaPrata', 'lancaCristal'],
  arco: ['arcoPedregulho', 'arco', 'arcoCouro', 'arcoNavalha', 'arcoPrata', 'besta', 'arcoCristal'],
  bumerangue: ['bumeranguePedregulho', 'bumerangueSilex', 'bumeranguePedra', 'bumerangueFerro', 'bumerangueChifre', 'bumeranguePrata', 'bumerangueCristal'],
};
