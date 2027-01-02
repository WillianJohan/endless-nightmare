// A fama e o que a pessoa já fez hoje com cada um. Mundo de antes da fama abre com zero.
import { FAMA } from '../../dados/fama.js';
import { num, texto } from '../comum.js';

const palavra = (v) => typeof v === 'string' && /^[a-zA-Z]{1,20}$/.test(v);
export const fama = { campo: 'fama', limpar: (v) => Math.round(num(v, FAMA.min, FAMA.max, 0)) };
export const famaDia = {
  campo: 'famaDia',
  limpar: (v) => ({
    dia: Math.floor(num(v?.dia, 0, 1e7, 0)),
    saudou: Math.floor(num(v?.saudou, 0, FAMA.saudacoes, 0)),
    mal: v?.mal === true,
    fez: Object.fromEntries(Object.entries(v?.fez && typeof v.fez === 'object' ? v.fez : {}).slice(0, 200)
      .map(([k, l]) => [texto(k, 60), (Array.isArray(l) ? l : []).filter(palavra).slice(0, 10)])),
  }),
};
