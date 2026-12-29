// Das vilas habitadas: quando vem outro no lugar de quem morreu (`povo`), e o estrago que cada pessoa deve a cada uma (`culpas`).
import { ESTRAGO } from '../../dados/vilas/povo.js';
import { LONGE, num } from '../comum.js';

const MAX = 500;
const VILA = /^[a-zA-Z]{1,20}:[\w,-]{1,30}$/;
const pares = (valor) => (valor && typeof valor === 'object' ? Object.entries(valor).slice(0, MAX) : []);

export const limparPovo = (valor) =>
  Object.fromEntries(pares(valor).filter(([id]) => /^[a-zA-Z]{1,20}:[\w,-]{1,30}\/\d{1,3}$/.test(id)).map(([id, volta]) => [id, num(volta, 0, LONGE, 0)]));
export const limparCulpas = (valor) => {
  const limpo = {};
  for (const [vila, lista] of pares(valor)) {
    if (!VILA.test(vila)) continue;
    const devem = pares(lista).flatMap(([id, n]) => (/^p\d{1,15}$/.test(id) && Number.isInteger(n) && n > 0 ? [[id, Math.min(ESTRAGO.max, n)]] : []));
    if (devem.length) limpo[vila] = Object.fromEntries(devem);
  }
  return limpo;
};
export const povo = { campo: 'povo', limpar: limparPovo };
export const culpas = { campo: 'culpas', limpar: limparCulpas };
