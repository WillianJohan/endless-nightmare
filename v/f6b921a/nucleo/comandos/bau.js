// Guardar numa construção e pegar de volta, e o nome e a cor dela.
import { por, porNaBolsa } from '../bolsa.js';
import { ETIQUETA } from '../dados/etiqueta.js';
import { batizarArmazem } from '../cidade/armazens.js';
import { ITENS, PECAS } from '../dados/itens.js';
import { cabeNela } from '../maquinas.js';
import { texto } from '../salvo/comum.js';
import { medidas } from '../terreno.js';
import { guardouNoBau, pegouDoBau } from '../vilas/furto.js';
import { alcanca, vaga } from './comum.js';

const ORDEM = new Map(Object.keys(ITENS).map((i, k) => [i, k]));

export const BAU = {
  guardar(m, j, c) {
    return mover(m, j, c, true);
  },
  pegar(m, j, c) {
    return mover(m, j, c, false);
  },
  // junta as pilhas e põe em ordem de tipo: a mesma em que os itens estão escritos em dados/itens (materiais, armas, comida…)
  organizar(m, j, c) {
    const p = m.terreno.peca(c.id);
    if (!p?.itens || !alcanca(j, p, m.terreno)) return false;
    const coisas = p.itens.filter(Boolean).sort((a, b) => ORDEM.get(a.i) - ORDEM.get(b.i) || (b.u ?? 0) - (a.u ?? 0) || b.n - a.n);
    const nova = p.itens.map(() => null);
    for (const e of coisas) por(nova, e);
    p.itens.splice(0, p.itens.length, ...nova);
    m.terreno.pecaMudou(p);
    return true;
  },
  // `nome` vazio e `cor` null voltam ao normal; o que não vier fica como está
  etiquetar(m, j, c) {
    const p = m.terreno.peca(c.id);
    if (!p || !PECAS[p.tipo].etiqueta || !alcanca(j, p, m.terreno)) return false;
    const [comNome, comCor] = [c.nome !== undefined, c.cor !== undefined];
    if (!comNome && !comCor) return false;
    if (comNome && typeof c.nome !== 'string') return false;
    if (comCor && c.cor !== null && !(typeof c.cor === 'string' && Object.hasOwn(ETIQUETA.cores, c.cor))) return false;
    if (p.vila) {
      m.evento('recusou', j.x, j.z, { j: j.id, motivo: 'daVila' });
      return false;
    }
    const nome = comNome ? texto(c.nome, ETIQUETA.letras).trim() : p.nome;
    const cor = comCor ? c.cor : p.cor;
    if (nome) p.nome = nome;
    else delete p.nome;
    if (cor) p.cor = cor;
    else delete p.cor;
    batizarArmazem(m, p);
    m.terreno.pecaMudou(p);
    const { w, h } = medidas(p);
    m.evento('etiquetou', p.x + w / 2, p.z + h / 2, { j: j.id });
    return true;
  },
};

function mover(m, j, c, guarda) {
  const p = m.terreno.peca(c.id);
  if (!p?.itens || !alcanca(j, p, m.terreno)) return false;
  const de = guarda ? j.bolsa : p.itens;
  const poe = (e) => (guarda ? por(p.itens, e) : porNaBolsa(j, e)); // no baú vale a pilha comum: o que não couber continua na bolsa
  if (!vaga(de, c.k) || !de[c.k]) return false;
  const { i, n: antes } = de[c.k];
  const pode = guarda ? cabeNela(p, i, antes) : antes; // a máquina só aceita o que usa
  const foi = pode - (pode ? (poe({ ...de[c.k], n: pode })?.n ?? 0) : 0);
  if (!foi) return false;
  if (foi === antes) de[c.k] = null;
  else de[c.k].n -= foi;
  if (guarda) guardouNoBau(p, i, foi);
  else pegouDoBau(m, j, p, i, foi);
  j.v++;
  m.terreno.pecaMudou(p);
  return true;
}
