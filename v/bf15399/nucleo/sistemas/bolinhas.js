// As bolinhas de nível no chão. Vão no cabeçalho salvo: quem fecha o jogo antes de catar acha as mesmas na volta.
import { voarBolinhas } from '../nivel.js';
import { limparBolinhas } from '../salvo/mundo/bolinhas.js';

const cent = (v) => Math.round(v * 100) / 100;
export const bolinhas = {
  nome: 'bolinhas',
  iniciar(m, dados) {
    m.bolinhas = limparBolinhas(dados.bolinhas).map((o) => ({ ...o, id: `o${m.prox++}`, espera: 0, vel: 0 }));
  },
  passo: voarBolinhas,
  cabecalho: (m) => (m.bolinhas.length ? { bolinhas: m.bolinhas.map((o) => ({ n: o.n, x: cent(o.x), z: cent(o.z), t: cent(o.t) })) } : {}),
};
