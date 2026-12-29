// As fichas de vila que o jogo conhece. Vila nova: um arquivo nesta pasta e uma linha aqui. A ordem importa: cada uma desvia das
// que vêm antes dela.
import { TRIBAL } from './tribal.js';
import { CIDADE } from './cidade.js';
import { DUENDES } from './duendes.js';

export const VILAS = { [TRIBAL.id]: TRIBAL, [CIDADE.id]: CIDADE, [DUENDES.id]: DUENDES };
// a marca `vilas` de um chunk visitado: até qual ficha (`desde`) o jogo já conhecia quando se passou ali
export const VERSAO_VILAS = Math.max(...Object.values(VILAS).map((f) => f.desde));
