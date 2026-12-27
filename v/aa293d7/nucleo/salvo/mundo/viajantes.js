// Os aliados que o mundo guarda. Vêm de arquivo: cada campo é conferido, e o que não presta fica de fora.
import { ARMAS_VIAJANTE, ESTOQUE, FALAS, HUMORES, OFERTAS, TROCAS, VIAJANTE } from '../../dados/viajantes.js';
import { LONGE, num } from '../comum.js';

const ARMAS = new Set([...ARMAS_VIAJANTE.amigo, ...ARMAS_VIAJANTE.desconfiado, ...ARMAS_VIAJANTE.bandido, ...ARMAS_VIAJANTE.forte.lista]);
const texto = (v, forma) => typeof v === 'string' && forma.test(v);

function limpar(v) {
  if (!v || !texto(v.id, /^v\d{1,15}$/) || !texto(v.dono, /^p\d{1,15}$/)) return [];
  const humor = 'amigo'; // só quem é amigo vem junto
  const vida = VIAJANTE.vida[humor];
  const lista = Array.isArray(v.ofertas) ? v.ofertas.slice(0, OFERTAS) : [];
  return {
    id: v.id,
    dono: v.dono,
    humor,
    skin: HUMORES.map((h) => `viajante_${h}`).includes(v.skin) ? v.skin : 'viajante_amigo',
    arma: ARMAS.has(v.arma) ? v.arma : ARMAS_VIAJANTE.amigo[0],
    x: num(v.x, -LONGE, LONGE, 0),
    z: num(v.z, -LONGE, LONGE, 0),
    vida: num(v.vida, 1, vida, vida),
    ate: num(v.ate, 0, LONGE, 0),
    fala: Math.floor(num(v.fala, 0, FALAS.amigo.length - 1, 0)),
    confia: [v.dono],
    ofertas: lista
      .filter((o) => Array.isArray(o) && Number.isInteger(o[0]) && TROCAS[o[0]])
      .map(([t, n]) => [t, Math.floor(num(n, 0, ESTOQUE[1], 0))]),
  };
}
export const limparViajantes = (valor) => (Array.isArray(valor) ? valor.slice(0, 8).flatMap(limpar) : []);
export const viajantes = { campo: 'viajantes', limpar: limparViajantes };
