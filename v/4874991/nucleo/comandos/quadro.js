// O quadro de avisos: abrir, pegar e largar missão, entregar e trocar. O que a pessoa vê vai em `j.quadro`, só dela: { id, lugar, nome, dia,
// pede?, ofertas, trocas, raras }. `pede` é o pedágio da Liga; enquanto não se paga, nada mais vem. As regras estão em ../missoes/.
import { QUADRO as Q, RARAS, TROCAS_DO_QUADRO } from '../dados/missoes.js';
import { PECAS } from '../dados/itens.js';
import { diaDe } from '../dados/regras.js';
import { contar, novo, tirar } from '../bolsa.js';
import { cobrar } from '../nivel.js';
import { quadroDe } from '../missoes/ofertas.js';
import { cobraPedagio, concluir, doDia, falhar, faltaPara, impede, pegar } from '../missoes/missoes.js';
import { alcanca, vaga } from './comum.js';

const nega = (m, j, motivo) => {
  m.evento('recusou', j.x, j.z, { j: j.id, motivo });
  return false;
};
// o quadro ao alcance da mão: { p, q }, `q` null se a peça está fora da cidade
function achar(m, j, c) {
  const p = typeof c.id === 'string' ? m.terreno.peca(c.id) : null;
  return p && PECAS[p.tipo].quadro && alcanca(j, p, m.terreno) ? { p, q: quadroDe(m, p) } : null;
}
function mostrar(m, j, { p, q }) {
  const base = { id: p.id, lugar: q.id, nome: q.nome, dia: diaDe(m.tempo) };
  if (cobraPedagio(m, j, q)) j.quadro = { ...base, pede: Q.pedagio, ofertas: [], trocas: [], raras: [] };
  else {
    const hoje = doDia(m, q);
    j.quadro = {
      ...base,
      ofertas: hoje.ofertas.map(({ gente, ...o }) => ({ ...structuredClone(o), ...(gente && { gente: { nome: gente.nome, humor: gente.humor, skin: gente.skin } }) })),
      trocas: hoje.trocas.map((t) => [...t]),
      raras: hoje.raras.map((t) => [...t]),
    };
  }
  j.v++;
}
// quem está lendo o mesmo quadro vê o que mudou
function refazer(m, lugar) {
  for (const j of m.presentes) {
    if (j.quadro?.lugar !== lugar) continue;
    const a = achar(m, j, j.quadro);
    if (a?.q) mostrar(m, j, a);
  }
}
// o quadro aberto, com o pedágio pago
const aberto = (m, j, c) => {
  const a = achar(m, j, c);
  return a?.q && !cobraPedagio(m, j, a.q) ? a : null;
};

export const QUADRO_COMANDOS = {
  verQuadro(m, j, c) {
    const a = achar(m, j, c);
    if (!a) return false;
    if (!a.q) return nega(m, j, 'quadroSemCidade');
    mostrar(m, j, a);
    return true;
  },
  pagarPedagio(m, j, c) {
    const a = achar(m, j, c);
    if (!a?.q || !cobraPedagio(m, j, a.q)) return false;
    if (!cobrar(j, Q.pedagio)) return nega(m, j, 'semNivel');
    m.missoes.pagou[j.id] = diaDe(m.tempo);
    mostrar(m, j, a);
    return true;
  },
  // `o`: o id da oferta, que leva o dia: papel de ontem não vale
  pegarMissao(m, j, c) {
    const a = aberto(m, j, c);
    const o = a && doDia(m, a.q).ofertas.find((x) => x.id === c.o);
    if (!o || o.pega) {
      if (a) mostrar(m, j, a);
      return false;
    }
    const porque = impede(m, j, o);
    if (porque) return nega(m, j, porque);
    pegar(m, j, a.q, o);
    refazer(m, a.q.id);
    return true;
  },
  // `qual`: o id da missão. Tirar da lista, receber e pagar é tudo aqui, num pedido só
  entregarMissao(m, j, c) {
    const a = aberto(m, j, c);
    const mi = a && m.missoes.ativas.find((x) => x.id === c.qual);
    if (!mi) return false;
    const falta = faltaPara(m, j, a.q, mi);
    if (falta) return nega(m, j, falta);
    concluir(m, mi, j);
    refazer(m, a.q.id);
    return true;
  },
  // de qualquer lugar, pelo quadro ou não; só quem pegou
  largarMissao(m, j, c) {
    const mi = m.missoes.ativas.find((x) => x.id === c.qual && x.por === j.id);
    return !!mi && falhar(m, mi, 'largou');
  },
  // `k`: qual da lista; `rara`: da banca do Bolso Furado
  trocarNoQuadro(m, j, c) {
    const a = aberto(m, j, c);
    if (!a) return false;
    const hoje = doDia(m, a.q);
    const lista = c.rara ? hoje.raras : hoje.trocas;
    if (!vaga(lista, c.k) || lista[c.k][1] < 1) return false;
    const { da, leva } = (c.rara ? RARAS : TROCAS_DO_QUADRO)[lista[c.k][0]];
    if (contar(j.bolsa, da[0]) < da[1]) return nega(m, j, 'faltaTrazer');
    lista[c.k][1]--;
    tirar(j.bolsa, ...da);
    m.dar(j, novo(...leva));
    m.evento('trocouNoQuadro', j.x, j.z, { j: j.id, i: leva[0], n: leva[1] });
    refazer(m, a.q.id);
    return true;
  },
};
