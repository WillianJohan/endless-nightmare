// Armas de mão e de tiro, e a munição. Cada arma de mão tem um estilo, que dá o ritmo; há uma de cada estilo por fase do jogo:
// a primeira (madeira e sílex), a do meio (pedra, couro, resina) e a do avesso (o que os mutantes largam).
import { ESTILOS } from '../combate.js';

const arma = (estilo, dano, mais) => {
  const e = ESTILOS[estilo];
  return { estilo, dano, ritmo: e.ritmo, alcance: e.alcance, arco: e.arco, empurra: e.empurra, ...mais };
};
const de = (nome, mao, usos, receita, mais) => ({ nome, pilha: 1, mao, usos, banca: true, receita, ...mais });
const arco = (dano, longe) => arma('arco', dano, { tiro: 'flecha', longe });

export const ARMAS = {
  adagaSilex: de('Adaga de sílex', arma('adaga', 10), 90, { graveto: 1, silex: 3, capim: 1 }, {
    banca: false,
    diz: 'Rápida e de perto.',
  }),
  adagaPedra: de('Adaga de pedra', arma('adaga', 16), 140, { graveto: 1, pedra: 3, silex: 3, couro: 1 }),
  adagaNavalha: de('Adaga navalha', arma('adaga', 24), 200, { adagaPedra: 1, navalha: 3, resina: 1 }),
  espadaMadeira: de('Espada de madeira', arma('espada', 18), 80, { tora: 1, graveto: 2, capim: 2 }),
  espadaPedra: de('Espada de pedra', arma('espada', 26), 120, { tora: 2, pedra: 6, silex: 2 }),
  espadaNavalha: de('Espada navalha', arma('espada', 38), 160, { espadaPedra: 1, navalha: 4, resina: 2 }),
  machadoSilex: de('Machado de guerra', arma('machado', 30), 70, { tora: 1, silex: 4, capim: 2 }, { diz: 'Lento e forte.' }),
  machadoPedra: de('Marreta de pedra', arma('machado', 44), 110, { tora: 3, pedra: 8, couro: 2 }),
  machadoChifre: de('Machado de chifre', arma('machado', 64), 160, { machadoPedra: 1, chifre: 3, resina: 2 }),
  lanca: de('Lança', arma('lanca', 20), 80, { graveto: 4, silex: 2, capim: 2 }, { diz: 'Alcança mais longe.' }),
  lancaPedra: de('Lança de pedra', arma('lanca', 28), 130, { tora: 1, pedra: 4, silex: 3, couro: 1 }),
  lancaChifre: de('Lança de chifre', arma('lanca', 40), 180, { lancaPedra: 1, chifre: 2, glandula: 2 }),
  arco: de('Arco', arco(20, 9), 100, { graveto: 4, capim: 6, resina: 1 }, { diz: 'Gasta uma flecha por tiro.' }),
  arcoCouro: de('Arco reforçado', arco(27, 10), 160, { arco: 1, couro: 2, resina: 2 }),
  arcoNavalha: de('Arco navalha', arco(38, 11), 220, { arcoCouro: 1, navalha: 2, glandula: 2 }),
  flecha: { nome: 'Flecha', pilha: 40, banca: true, rende: 4, receita: { graveto: 2, silex: 1 } },
  frasco: {
    nome: 'Frasco corrosivo',
    pilha: 10,
    mao: { dano: 40, tiro: 'frasco', longe: 7, ritmo: 1, area: 1.8 },
    banca: true,
    receita: { glandula: 1, resina: 1 },
    diz: 'Arremessa: 40 de dano em volta.',
  },
};
// para a tela de fabricar: o que há de cada estilo em cada fase
export const ARMAS_POR_FASE = [
  ['adagaSilex', 'espadaMadeira', 'machadoSilex', 'lanca', 'arco'],
  ['adagaPedra', 'espadaPedra', 'machadoPedra', 'lancaPedra', 'arcoCouro'],
  ['adagaNavalha', 'espadaNavalha', 'machadoChifre', 'lancaChifre', 'arcoNavalha'],
];
