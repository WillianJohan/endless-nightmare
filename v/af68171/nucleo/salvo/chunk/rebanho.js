// Os animais que as pessoas criam, no chunk em que estavam.
import { CRIACAO, REBANHO } from '../../dados/criacao.js';
import { CHUNK } from '../../dados/regras.js';
import { LONGE, num } from '../comum.js';

export const rebanho = {
  campo: 'rebanho',
  limpar(valor, chave) {
    const [cx, cz] = chave.split(',').map(Number);
    // fora do chunk dele, dois registros brigariam pelo mesmo lugar
    const dentro = (v, c) => num(v, c * CHUNK, (c + 1) * CHUNK, (c + 0.5) * CHUNK);
    const limpo = {};
    for (const [id, b] of Object.entries(valor).slice(0, REBANHO.guarda)) {
      if (!/^f\d{1,12}$/.test(id) || !b || !Object.hasOwn(CRIACAO, b.tipo)) continue;
      limpo[id] = { tipo: b.tipo, x: dentro(b.x, cx), z: dentro(b.z, cz), v: num(b.v, 0.01, 1, 1) };
      for (const k of ['n', 'p', 'c']) if (b[k] !== undefined) limpo[id][k] = num(b[k], -LONGE, LONGE, 0);
    }
    return limpo;
  },
};
