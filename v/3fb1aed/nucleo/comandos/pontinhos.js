// Conquistar um Pontinho, dar ordem, nome e comida, mandar descansar e refazer o que o Avesso descosturou.
import { ITENS, PECAS } from '../dados/itens.js';
import { PONTINHO, PONTINHOS } from '../dados/pontinhos.js';
import { contar, novo, temTudo, tirar } from '../bolsa.js';
import { distPeca } from '../terreno.js';
import { texto } from '../salvo/comum.js';
import { cabeNoCesto, oficioDe, porNoCesto } from '../pontinhos/oficios.js';
import { ondeSolto, sumirSolto, temOQueQuer } from '../pontinhos/soltos.js';
import { acharPontinho, cestos, levarParaCasa, pararViagem, porqueNao, posicao, quantos } from '../pontinhos/vida.js';
import { alcanca, bausPerto, pagar, perto, tudoDe } from './comum.js';

const vagasDe = (p) => PECAS[p.tipo].cesto ?? 0;
const recusar = (m, j, motivo) => {
  m.evento('recusou', j.x, j.z, { j: j.id, motivo });
  return false;
};
// o Pontinho ao alcance da mão: ele, ou a casa dele
function meu(m, j, id) {
  const q = typeof id === 'string' ? acharPontinho(m, id) : null;
  if (!q) return null;
  const { x, z } = posicao(m, q.casa, q.po, m.tempo);
  return alcanca(j, q.casa, m.terreno) || perto(j, x, z, 3.2) ? q : null;
}
// a carga de quem recebe outra ordem volta para a mão de quem mandou
function devolver(m, j, po) {
  for (const e of po.carga) m.dar(j, e);
  po.carga = [];
}
function nomeLivre(m, tipo) {
  const usados = new Set([...m.terreno.maquinas.values()].flatMap((p) => (p.pontinhos ?? []).map((o) => o.nome)));
  const { nomes } = PONTINHOS[tipo];
  const livres = nomes.filter((n) => !usados.has(n));
  const lista = livres.length ? livres : nomes;
  return lista[Math.floor(m.sorte() * lista.length)];
}

export const PONTINHO_COMANDOS = {
  conquistar(m, j, c) {
    const s = typeof c.id === 'string' ? m.soltinhos.get(c.id) : null;
    if (!s) return false;
    const o = ondeSolto(s, m.tempo);
    if (!perto(j, o.x, o.z, 3)) return false;
    if (!temOQueQuer(j, s.tipo)) return recusar(m, j, 'faltaPresente');
    if (quantos(m) >= PONTINHO.porMundo) return recusar(m, j, 'pontinhosDemais');
    const casa = [...m.terreno.maquinas.values()]
      .filter((p) => !p.vila && (p.pontinhos?.length ?? 0) < vagasDe(p))
      .sort((a, b) => distPeca(a, j.x, j.z) - distPeca(b, j.x, j.z))[0];
    if (!casa) return recusar(m, j, 'semCestinho');
    for (const [i, n] of Object.entries(PONTINHOS[s.tipo].quer)) {
      const naMao = j.mao?.i === i ? Math.min(n, j.mao.n) : 0;
      if (naMao && !(j.mao.n -= naMao)) j.mao = null;
      if (n > naMao) tirar(j.bolsa, i, n - naMao);
    }
    j.v++;
    sumirSolto(m, s, null);
    const po = { id: `t${m.prox++}`, tipo: s.tipo, nome: nomeLivre(m, s.tipo), carga: [], farto: PONTINHO.come, onde: casa.id };
    (casa.pontinhos ??= []).push(po);
    m.terreno.pecaMudou(casa);
    m.evento('conquistou', o.x, o.z, { j: j.id, p: po.id, tipo: po.tipo, nome: po.nome });
    return true;
  },
  // `de` e `para` são peças: a origem e o destino
  ordenar(m, j, c) {
    const q = typeof c.id === 'string' ? acharPontinho(m, c.id) : null;
    if (!q) return false;
    const { casa, po } = q;
    const [de, para] = [m.terreno.peca(c.de), m.terreno.peca(c.para)];
    const motivo = po.desc ? 'descosturado' : { peca: 'ordemPeca', longe: 'ordemLonge', longeDoCesto: 'ordemCesto' }[porqueNao(casa, po, de, para)];
    if (motivo) return recusar(m, j, motivo);
    const jaTem = (o) => o !== po && o.de === de.id && PONTINHOS[o.tipo].jeito === PONTINHOS[po.tipo].jeito;
    if (oficioDe(po).umSo && cestos(m).some((p) => p.pontinhos.some(jaTem))) return recusar(m, j, 'ordemRepetida');
    if (distPeca(para, j.x, j.z) > PONTINHO.alcance) return false;
    if (po.de === de.id && po.para === para.id) return true;
    pararViagem(m, casa, po);
    devolver(m, j, po);
    Object.assign(po, { de: de.id, para: para.id, prox: m.tempo });
    for (const k of ['quer', 'espera', 'anda']) delete po[k];
    m.linhasVelhas = true;
    m.terreno.pecaMudou(casa);
    m.evento('ordenou', j.x, j.z, { j: j.id, p: po.id, nome: po.nome });
    return true;
  },
  descansar(m, j, c) {
    const q = meu(m, j, c.id);
    if (!q || (!q.po.de && !q.po.carga.length)) return false;
    const { casa, po } = q;
    pararViagem(m, casa, po);
    devolver(m, j, po);
    for (const k of ['de', 'para', 'quer', 'espera', 'anda']) delete po[k];
    po.prox = m.tempo;
    m.linhasVelhas = true;
    m.terreno.pecaMudou(casa);
    return true;
  },
  batizar(m, j, c) {
    const q = meu(m, j, c.id);
    const nome = typeof c.nome === 'string' ? texto(c.nome, PONTINHO.nome).trim() : '';
    if (!q || !nome) return false;
    q.po.nome = nome;
    m.terreno.pecaMudou(q.casa);
    return true;
  },
  // o novelo que voltou ao cestinho vira ele de novo, com o mesmo nome e a mesma ordem
  refazer(m, j, c) {
    const q = meu(m, j, c.id);
    if (!q?.po.desc) return false;
    const baus = bausPerto(m.terreno, j);
    if (!temTudo(tudoDe(j, baus), PONTINHO.refaz)) return recusar(m, j, 'faltaLa');
    for (const p of pagar(j, PONTINHO.refaz, baus)) m.terreno.pecaMudou(p);
    j.v++;
    delete q.po.desc;
    levarParaCasa(m, q.casa, q.po);
    m.terreno.pecaMudou(q.casa);
    m.evento('costurou', q.casa.x + 0.5, q.casa.z + 0.5, { j: j.id, p: q.po.id, nome: q.po.nome });
    return true;
  },
  // guarda no cestinho o que a pessoa tem daquela comida e couber; com `tira`, pega de volta
  comidaDoCesto(m, j, c) {
    const p = m.terreno.peca(c.id);
    if (!p || p.vila || !vagasDe(p) || !alcanca(j, p, m.terreno) || typeof c.i !== 'string' || !Object.hasOwn(ITENS, c.i)) return false;
    if (c.tira) {
      const n = p.comida?.[c.i];
      if (!n) return false;
      delete p.comida[c.i];
      m.dar(j, novo(c.i, n));
    } else {
      const n = cabeNoCesto(p, c.i, contar(j.bolsa, c.i));
      if (!n) return recusar(m, j, contar(j.bolsa, c.i) ? 'cestoCheio' : 'cestoComida');
      tirar(j.bolsa, c.i, n);
      porNoCesto(p, c.i, n);
      j.v++;
      m.evento('noCesto', p.x + 0.5, p.z + 0.5, { j: j.id });
      // quem estava com fome olha logo
      for (const po of p.pontinhos ?? []) po.prox = Math.min(po.prox ?? 0, m.tempo);
    }
    m.terreno.pecaMudou(p);
    return true;
  },
};
