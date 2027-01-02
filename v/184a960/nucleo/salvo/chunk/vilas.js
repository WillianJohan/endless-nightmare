// Das vilas só se guarda o que mudou nas peças delas, e que o chunk foi visitado já com elas no jogo.
import { LETRAS } from '../../dados/regras.js';
import { ITENS } from '../../dados/itens.js';
import { NO_FOGO } from '../../forno.js';
import { LONGE, num, texto, limparItem } from '../comum.js';
import { VERSAO_VILAS } from '../../dados/vilas/indice.js';

const MAIOR = 48; // o maior baú
const forno = (l) =>
  l && typeof l.i === 'string'
    ? { i: texto(l.i, 30), n: Math.floor(num(l.n, 0, NO_FOGO, 0)), feito: Math.floor(num(l.feito, 0, 999, 0)), em: null }
    : null;

export const vilas = { campo: 'vilas', limpar: (v) => (Number.isInteger(v) && v > 0 && v <= VERSAO_VILAS ? v : 0) };
export const daVila = {
  campo: 'daVila',
  limpar(valor, chave) {
    const limpo = {};
    for (const [id, p] of Object.entries(valor)) {
      if (!id.startsWith(`${chave}|v`) || !/\|v\d{1,5}$/.test(id) || !p) continue;
      const n = {};
      if (typeof p.aberto === 'boolean') n.aberto = p.aberto;
      if (Array.isArray(p.itens)) n.itens = p.itens.slice(0, MAIOR).map(limparItem);
      if (Array.isArray(p.forno)) n.forno = p.forno.slice(0, 4).map(forno);
      if (p.desde !== undefined) n.desde = num(p.desde, -LONGE, LONGE, 0);
      if (typeof p.texto === 'string') n.texto = texto(p.texto, LETRAS);
      if (p.deixado && typeof p.deixado === 'object') {
        const meus = Object.entries(p.deixado).filter(([i, q]) => Object.hasOwn(ITENS, i) && Number.isInteger(q) && q > 0);
        if (meus.length) n.deixado = Object.fromEntries(meus.slice(0, MAIOR).map(([i, q]) => [i, Math.min(q, 9999)]));
      }
      limpo[id] = n;
    }
    return limpo;
  },
};
