// A cama paga na taverna: em que cidade e até quando.
import { LONGE } from '../comum.js';

export const quarto = {
  campo: 'quarto',
  limpar: (v) =>
    v && typeof v.vila === 'string' && /^[a-zA-Z]{1,20}:[\w,-]{1,30}$/.test(v.vila) && Number.isFinite(v.ate) && v.ate > 0 && v.ate < LONGE
      ? { vila: v.vila, ate: v.ate }
      : null,
};
