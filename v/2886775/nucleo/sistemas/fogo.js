// Avisa antes de o fogo apagar: uma vez quando faltam 30 s e outra quando faltam 10 s. A tocha colocada não avisa: acaba e some.
import { FOGO } from '../dados/regras.js';
import { PECAS } from '../dados/itens.js';

export const fogo = {
  nome: 'fogo',
  passo(m) {
    if (m.passos % 10) return;
    for (const p of m.terreno.fracas.values()) {
      if (m.terreno.resta(p, m.tempo) > 0) continue;
      m.terreno.tirarPeca(p);
      m.evento('tochaAcabou', p.x + 0.5, p.z + 0.5, { p: p.id });
    }
    m.chamas ??= new Map(); // peça -> quanto restava na última olhada
    for (const p of m.terreno.luzes.values()) {
      if (PECAS[p.tipo].luz.sempre) continue;
      const resta = m.terreno.acesa(p, m.tempo) ? m.terreno.resta(p, m.tempo) : 0;
      const antes = m.chamas.get(p.id);
      m.chamas.set(p.id, resta);
      const falta = [FOGO.fim, FOGO.fraco].find((s) => antes > s && resta <= s && resta > 0);
      if (falta) m.evento('fogoFraco', p.x + 0.5, p.z + 0.5, { p: p.id, falta });
    }
  },
};
