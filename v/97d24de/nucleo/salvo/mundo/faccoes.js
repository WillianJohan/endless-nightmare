// A relação da sala com cada facção, e o dia em que ela mexeu por último. Mundo de antes começa do começo.
import { FACCOES, RELACAO } from '../../dados/faccoes.js';
import { num } from '../comum.js';

export const faccoes = {
  campo: 'faccoes',
  limpar: (v) => ({
    ...Object.fromEntries(Object.entries(FACCOES).map(([f, d]) => [f, Math.round(num(v?.[f], RELACAO.min, RELACAO.max, d.comeca))])),
    ...(Number.isInteger(v?.dia) && v.dia > 0 && { dia: v.dia }),
  }),
};
