// Escolher o que a Costuradeira faz, evoluir o que já está construído e pôr a ponta de diamante numa arma.
import { ITENS, PECAS } from '../dados/itens.js';
import { LIBERA_OBRA } from '../dados/regras.js';
import { PONTA } from '../dados/diamante.js';
import { temTudo, usosMax } from '../bolsa.js';
import { aceitaPonta } from '../encantos.js';
import { custoDaEvolucao, evoluir } from '../evoluir.js';
import { COSTURAVEIS } from '../maquinas.js';
import { medidas } from '../terreno.js';
import { alcanca, bausPerto, pagar, podeConstruir, temBancada, tudoDe, armaEm } from './comum.js';

function cobrar(m, j, custo) {
  const baus = bausPerto(m.terreno, j);
  if (!temTudo(tudoDe(j, baus), custo)) {
    m.evento('recusou', j.x, j.z, { j: j.id, motivo: 'faltaMaterial' });
    return false;
  }
  for (const b of pagar(j, custo, baus)) m.terreno.pecaMudou(b);
  j.v++;
  return true;
}

export const OFICINA_COMANDOS = {
  // o que sobrou da receita de antes fica lá dentro, e o Novelo leva como se fosse pronto
  escolherReceita(m, j, c) {
    const p = m.terreno.peca(c.id);
    if (!p || p.vila || !PECAS[p.tipo].costura || !alcanca(j, p, m.terreno) || !COSTURAVEIS.includes(c.i)) return false;
    if (p.faz === c.i) return true;
    p.faz = c.i;
    p.desde = m.tempo;
    delete p.parou;
    m.terreno.pecaMudou(p);
    m.evento('escolheuReceita', p.x + 1, p.z + 0.5, { j: j.id, i: c.i });
    return true;
  },
  evoluirPeca(m, j, c) {
    const p = m.terreno.peca(c.id);
    const vai = p && PECAS[p.tipo].evolui;
    if (!vai || !alcanca(j, p, m.terreno)) return false;
    const motivo = p.vila ? 'daVila' : podeConstruir(m, j, PECAS[vai]) ? null : 'semOficina';
    if (motivo) {
      m.evento('recusou', j.x, j.z, { j: j.id, motivo });
      return false;
    }
    if (!cobrar(m, j, custoDaEvolucao(p.tipo))) return false;
    evoluir(m, p);
    if (LIBERA_OBRA.includes(vai) && !j.oficinas.includes(vai)) j.oficinas = [...j.oficinas, vai];
    const { w, h } = medidas(p);
    m.evento('evoluiuPeca', p.x + w / 2, p.z + h / 2, { j: j.id, tipo: vai });
    return true;
  },
  // `k` é o espaço da bolsa, ou o nome de uma das mãos ou campos; `i` confere que a arma ainda é a que a pessoa viu
  porPonta(m, j, c) {
    const arma = armaEm(j, c.k);
    if (!arma || arma.i !== c.i || !aceitaPonta(arma) || arma.ponta || !temBancada(m.terreno, j, 'bigorna', m.tempo)) return false;
    if (!cobrar(m, j, PONTA.custo)) return false;
    arma.ponta = 1;
    arma.u = Math.min(usosMax(arma), arma.u + usosMax(arma) - ITENS[arma.i].usos);
    j.v++;
    m.evento('ponta', j.x, j.z, { j: j.id, i: arma.i });
    return true;
  },
};
