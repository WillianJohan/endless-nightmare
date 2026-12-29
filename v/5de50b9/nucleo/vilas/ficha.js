// Da vila (pelo id, `prefixo:lugar`) para a ficha dela, e o povo que a ficha pede.
import { VILAS } from '../dados/vilas/indice.js';

const porPrefixo = new Map(Object.values(VILAS).map((f) => [f.onde.prefixo, f]));
export const fichaDe = (id) => porPrefixo.get(String(id).split(':')[0]) ?? null;
export const povoDe = (id) => fichaDe(id)?.povo ?? null;
