// Os bichos: moram no chunk que entra, saem com o que sai, pensam a cada passo e são guardados ao salvar.
import { morar, guardarMoradores, pensar } from '../bichos.js';

export const bichos = {
  nome: 'bichos',
  passo: pensar,
  aoCarregarChunk: morar,
  aoSoltarChunk: guardarMoradores,
  guardar(m) {
    for (const c of m.terreno.chunks.values()) guardarMoradores(m, c, true);
  },
};
