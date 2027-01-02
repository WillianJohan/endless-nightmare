// O que os duendes levaram e ninguém recuperou. Vem de arquivo: registro torto fica de fora.
import { LONGE, limparItem, num } from '../comum.js';

const MAX = 1000;
const texto = (v, forma) => typeof v === 'string' && forma.test(v);

function limpar(r) {
  if (!r || !texto(r.b, /^-?\d{1,9}_-?\d{1,9}_\d{1,9}$/) || !texto(r.casa, /^-?\d{1,9},-?\d{1,9}$/)) return [];
  const coisa = limparItem(r.coisa);
  if (!coisa) return [];
  return { b: r.b, casa: r.casa, de: texto(r.de, /^p\d{1,15}$/) ? r.de : null, em: num(r.em, 0, LONGE, 0), coisa };
}
export const limparRoubos = (valor) => (Array.isArray(valor) ? valor.slice(-MAX).flatMap(limpar) : []);
export const roubos = { campo: 'roubos', limpar: limparRoubos };
