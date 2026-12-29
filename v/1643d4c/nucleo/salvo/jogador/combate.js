// O que o combate guarda no personagem: a barra Linha, o tamanho da estamina e as magias que sabe.
import { ESTAMINA, LINHA, MAGIAS } from '../../dados/combate.js';
import { num } from '../comum.js';

export const linha = {
  campo: 'linha',
  limpar: (v) => num(v, 0, LINHA.max, 0),
};
// quanto a estamina de cada um aguenta; ela mesma volta cheia
export const estaminaMax = {
  campo: 'estaminaMax',
  limpar: (v) => num(v, ESTAMINA.max, ESTAMINA.teto, ESTAMINA.max),
};
export const magias = {
  campo: 'magias',
  limpar: (v) => (Array.isArray(v) ? Object.keys(MAGIAS).filter((m) => v.includes(m)) : Object.keys(MAGIAS)),
};
// já leu o aviso de que comer faz a vida voltar
export const avisouFome = {
  campo: 'avisouFome',
  limpar: (v) => v === true,
};
