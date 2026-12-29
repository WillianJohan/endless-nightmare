// O que o combate guarda no personagem: a barra Linha e as magias que sabe.
import { LINHA, MAGIAS } from '../../dados/combate.js';
import { num } from '../comum.js';

export const linha = {
  campo: 'linha',
  limpar: (v) => num(v, 0, LINHA.max, 0),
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
