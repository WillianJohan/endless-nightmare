// As oficinas que a pessoa já construiu, e que por isso não precisam mais estar por perto para construir.
import { LIBERA_OBRA } from '../../dados/regras.js';

export const oficinas = {
  campo: 'oficinas',
  // sem o campo é mundo de antes da regra: fica sem, e o mundo o preenche ao abrir (nucleo/mundo.js)
  limpar: (v) => (Array.isArray(v) ? LIBERA_OBRA.filter((o) => v.includes(o)) : undefined),
};
