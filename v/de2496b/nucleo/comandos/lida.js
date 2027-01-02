// O trabalho na cidade de quem joga: a lista do artesão, o prefeito e a festa. Qualquer um da sala cuida do dia a dia; escolher prefeito e o
// que ele aceita são de quem `manda`. O trabalho de cada morador vai em `lidar` (./morada.js), que também diz onde ele dorme.
import { CIDADE_SUA as C } from '../dados/cidade.js';
import { PREFEITO, fabricavel } from '../dados/trabalhos.js';
import { distribuir } from '../cidade/distribuir.js';
import { anotarNoDiario, manda, mexeu } from '../cidade/fundar.js';
import { moradorDe } from '../cidade/gente.js';
import { festejar, semPrefeitura } from '../cidade/prefeito.js';

const nega = (m, j, motivo) => {
  m.evento('recusou', j.x, j.z, { j: j.id, motivo });
  return false;
};
export const LIDA_COMANDOS = {
  // o artesão mantém `n` deste item nos armazéns; `id` é o da oficina; 0 tira da lista
  manter(m, j, c) {
    const oficina = m.cidade?.armazens.find((o) => o.id === c.id);
    if (oficina?.cuida !== 'oficina' || typeof c.i !== 'string' || !fabricavel(c.i) || !Number.isInteger(c.n) || c.n < 0 || c.n > 999) return false;
    const linha = oficina.manter.find(([i]) => i === c.i);
    if (!c.n) oficina.manter = oficina.manter.filter((o) => o !== linha);
    else if (linha) linha[1] = c.n;
    else if (oficina.manter.length >= C.max.manter) return nega(m, j, 'listaCheia');
    else oficina.manter.push([c.i, c.n]);
    distribuir(m);
    mexeu(m);
    return true;
  },
  // `id: null` tira o prefeito
  prefeito(m, j, c) {
    if (!m.cidade) return false;
    if (c.id === null) {
      if (!manda(m, j)) return nega(m, j, 'naoEscolhe');
      m.cidade.prefeito = null;
    } else {
      const g = moradorDe(m, c.id);
      if (!g) return false;
      const falta = semPrefeitura(m, g, j);
      if (falta) return nega(m, j, falta);
      m.cidade.prefeito = g.id;
      anotarNoDiario(m, 'prefeito', g.nome);
      m.evento('prefeito', m.cidade.x + 0.5, m.cidade.z + 0.5, { v: g.id, nome: g.nome, todos: true });
    }
    mexeu(m);
    return true;
  },
  // quem o prefeito deixa morar sem perguntar
  aceita(m, j, c) {
    if (!m.cidade || !manda(m, j) || typeof c.modo !== 'string' || !Object.hasOwn(PREFEITO.aceita, c.modo)) return false;
    m.cidade.aceita = c.modo;
    mexeu(m);
    return true;
  },
  festa(m, j) {
    if (!m.cidade || !m.casas) return false;
    const falta = festejar(m);
    return falta ? nega(m, j, falta) : true;
  },
};
