// O registro do que os duendes levaram: abre com o mundo e vai no cabeçalho salvo.
import { roubados } from '../roubos.js';
import { limparRoubos } from '../salvo/mundo/roubos.js';

export const roubos = {
  nome: 'roubos',
  iniciar(m, dados) {
    m.roubos = new Map(limparRoubos(dados.roubos).map((r) => [r.b, r]));
  },
  cabecalho: (m) => (m.roubos.size ? { roubos: roubados(m) } : {}),
};
