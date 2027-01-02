// O que acontece com a base de quem joga e a pessoa precisa saber, perto ou longe (../nucleo/base.js).
import { ladoDeCa } from '../nucleo/andares.js';
import { PECAS } from '../nucleo/dados/itens.js';
import { faseDe } from '../nucleo/dados/regras.js';
import { ondeFica } from './interface/cidadeTextos.js';

const nome = (e) => PECAS[e.tipo].nome.toLowerCase();
export const DA_BASE = {
  // de dia é só notícia; do entardecer em diante, é perigo
  fogoApagou: (e, onde, dia) => [`Apagou na base: ${nome(e)}, ${onde}.${e.resta || dia ? '' : ' Não sobrou luz acesa ali!'}`, dia ? '' : 'forte', 'fogo-da-base'],
  baseAtacada: (e, onde) => [`Estão quebrando a base: ${nome(e)}, ${onde}!`, 'forte', 'base'],
  basePerdeu: (e, onde) => [`Quebraram na base: ${nome(e)}, ${onde}!`, 'forte', 'base'],
};
export function aoBase(e, de, partida, painel) {
  if (!Object.hasOwn(DA_BASE, e.t)) return;
  const onde = ondeFica(de, ladoDeCa(partida.terreno, de, { x: e.x, z: e.z }));
  painel.aviso(...DA_BASE[e.t](e, onde, faseDe(partida.tempo) === 'dia'));
}
