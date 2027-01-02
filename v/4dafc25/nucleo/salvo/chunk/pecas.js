// As construções do chunk.
import { ETIQUETA } from '../../dados/etiqueta.js';
import { PECAS } from '../../dados/itens.js';
import { LETRAS } from '../../dados/regras.js';
import { NO_FOGO, receitaDoFogo } from '../../forno.js';
import { COMODO } from '../../dados/pecas/casa.js';
import { telhadoDe } from '../../casa.js';
import { nivelDe } from '../../cavernas.js';
import { limparCesto } from './cesto.js';
import { COSTURAVEIS } from '../../maquinas.js';
import { LONGE, num, texto, lista } from '../comum.js';

export const pecas = {
  campo: 'pecas',
  limpar(valor, chave) {
    const limpo = {};
    for (const p of Object.values(valor)) {
      if (!p || !Object.hasOwn(PECAS, p.tipo)) continue;
      const d = PECAS[p.tipo];
      const n = {
        id: texto(p.id, 60),
        tipo: p.tipo,
        x: Math.floor(num(p.x, -LONGE, LONGE)),
        z: Math.floor(num(p.z, -LONGE, LONGE)),
        vida: num(p.vida, 0.01, d.vida, d.vida),
      };
      if (!n.id.startsWith(`${chave}|`)) continue;
      if (p.v) n.v = 1;
      if ([0, 1, 2, 3].includes(p.g)) n.g = p.g;
      if (d.beira) n.g = (n.g ?? 0) & 1;
      if (d.teto) {
        const celas = (Array.isArray(p.celas) ? p.celas : []).filter((c) => Array.isArray(c) && c.length === 2 && c.every((q) => Number.isInteger(q) && q >= 0 && q < COMODO));
        if (!celas.length || celas.length > COMODO) continue;
        Object.assign(n, telhadoDe(celas), { x: n.x, z: n.z });
      }
      if (d.desce) {
        // a outra ponta fica sempre um nível acima ou abaixo; sem ela, a peça não levaria a lugar nenhum
        if (!Array.isArray(p.la) || p.la.length !== 2 || !p.la.every((q) => Number.isInteger(q) && Math.abs(q) <= LONGE)) continue;
        if (Math.abs(nivelDe(p.la[1]) - nivelDe(n.z)) !== 1) continue;
        n.la = [...p.la];
      }
      if (p.aberto) n.aberto = true;
      if (p.on && (d.fio || d.aciona || d.logica || d.sino || d.luz?.fio)) n.on = true;
      if (d.modos && Number.isInteger(p.k) && p.k > 0 && p.k < d.modos.length) n.k = p.k;
      if (d.logica === 'no' && p.queimou) n.queimou = 1;
      if (d.luz && !d.luz.sempre) n.fogo = { r: num(p.fogo?.r, 0, d.luz.max, 0), em: num(p.fogo?.em, 0, LONGE, 0) };
      if (d.guarda) n.itens = lista(p.itens, d.guarda);
      if (d.usos) n.usos = num(p.usos, 1, d.usos, 1);
      if (d.colhe || d.minera || d.costura) n.desde = num(p.desde, 0, LONGE, 0);
      if ((d.minera || d.costura) && p.parou !== undefined) n.parou = num(p.parou, 0, d.minera ?? d.costura, 0);
      if (d.costura && COSTURAVEIS.includes(p.faz)) n.faz = p.faz;
      // parada desde que ninguém estava perto: o tempo de lá para cá é refeito na volta
      if ((d.minera || d.costura || d.forno || d.cesto) && p.visto !== undefined) n.visto = num(p.visto, 0, LONGE, 0);
      if (d.cesto) Object.assign(n, limparCesto(p, n.id));
      if (d.forno && Array.isArray(p.forno)) {
        const lugar = (l) =>
          l && receitaDoFogo(p.tipo, l.i)
            ? { i: l.i, n: Math.floor(num(l.n, 0, NO_FOGO, 0)), feito: Math.floor(num(l.feito, 0, 999, 0)), em: null }
            : null;
        n.forno = Array.from({ length: d.forno }, (_, k) => lugar(p.forno[k])).map((l) => (l && (l.n || l.feito) ? l : null));
      }
      if (d.escreve && p.texto) n.texto = texto(p.texto, LETRAS);
      if (d.etiqueta) {
        const nome = typeof p.nome === 'string' && texto(p.nome, ETIQUETA.letras).trim();
        if (nome) n.nome = nome;
        if (typeof p.cor === 'string' && Object.hasOwn(ETIQUETA.cores, p.cor)) n.cor = p.cor;
      }
      if (d.golem && p.golem) n.golem = { v: num(p.golem.v, 0.01, 1, 1), x: num(p.golem.x, -LONGE, LONGE, n.x), z: num(p.golem.z, -LONGE, LONGE, n.z) };
      if (p.pegou) n.pegou = { carne: 1 };
      limpo[n.id] = n;
    }
    return limpo;
  },
};
