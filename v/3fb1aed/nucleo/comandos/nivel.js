// Subir de nível: gasta fio e escolhe o que melhora no próprio boneco.
import { EVOLUCOES } from '../dados/nivel.js';
import { evoluir } from '../nivel.js';

export const NIVEL_COMANDOS = {
  evoluir: (m, j, c) => typeof c.e === 'string' && Object.hasOwn(EVOLUCOES, c.e) && evoluir(m, j, c.e),
};
