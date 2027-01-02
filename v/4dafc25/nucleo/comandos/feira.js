// Nas bancas da vila de duendes: ver o que há, fechar negócio e pagar para fazer as pazes. O que a pessoa vê vai em `j.feira`, só
// dela: { id, tema, dia, deve, fala: [grupo, n], ofertas: [{ id, tipo, recebe, paga, roubo?, resta }] }. O estoque é o de ../feira.js.
import { diaDe } from '../dados/regras.js';
import { FEIRA } from '../dados/aldeias.js';
import { NIVEL } from '../dados/nivel.js';
import { atender } from '../aldeoes.js';
import { contar, novo, tirar } from '../bolsa.js';
import { bancasDe, estoque, generoDe } from '../feira.js';
import { cobrar, podePagar, receber } from '../nivel.js';
import { resgatar } from '../roubos.js';
import { aldeiaEm, devendo, fazerPazes } from '../tregua.js';
import { alcanca } from './comum.js';

// a banca ao alcance da mão: { id, p, vila, banca }
function achar(m, j, c) {
  const p = typeof c.id === 'string' ? m.terreno.peca(c.id) : null;
  if (!p?.vila || !alcanca(j, p, m.terreno)) return null;
  const onde = aldeiaEm(m, j);
  if (onde?.id !== p.vila) return null;
  const vila = m.terreno.vilas.dados(onde);
  const banca = bancasDe(vila).findIndex((t) => t.peca === c.id);
  return banca < 0 ? null : { id: c.id, p, vila, banca };
}
// o que já se fechou hoje nesta vila
function feitasDe(m, vila) {
  const dia = diaDe(m.tempo);
  if (m.feiras.get(vila.id)?.dia !== dia) m.feiras.set(vila.id, { dia, feitas: {} });
  return m.feiras.get(vila.id).feitas;
}
// o roubado não entra na conta: sai do registro quando é resgatado
const ofertasDe = (m, q, j) =>
  estoque(m, q.vila, q.banca, j).map((o) => ({ ...o, resta: o.roubo ? 1 : Math.max(0, FEIRA.vezes[o.tipo] - (feitasDe(m, q.vila)[o.id] ?? 0)) }));

// sem `grupo`, a fala fica a que estava
function mostrar(m, j, q, grupo) {
  const ofertas = ofertasDe(m, q, j);
  const deve = devendo(m, q.vila.id, j);
  let { fala } = j.feira ?? {};
  if (grupo || !fala) {
    const qual = deve ? 'devendo' : (grupo ?? 'chega');
    const quantas = FEIRA.falas[qual].length;
    fala = [qual, fala?.[0] === qual ? (fala[1] + 1) % quantas : Math.floor(m.sorte() * quantas)];
  }
  j.feira = { id: q.id, tema: generoDe(m, q.vila, q.banca).tema, dia: diaDe(m.tempo), deve, fala, ofertas };
  j.v++;
}
const tem = (j, { i, n, nivel }) => (nivel ? podePagar(j, nivel) : contar(j.bolsa, i) >= n);
function pagar(j, { i, n, nivel }) {
  if (nivel) cobrar(j, nivel);
  else tirar(j.bolsa, i, n);
}

export const FEIRA_COMANDOS = {
  verBanca(m, j, c) {
    const q = achar(m, j, c);
    if (!q) return false;
    const seu = estoque(m, q.vila, q.banca, j).some((o) => o.roubo);
    mostrar(m, j, q, seu ? 'seu' : 'chega');
    if (!j.feira.deve) atender(m, q.vila, bancasDe(q.vila)[q.banca], j);
    return true;
  },
  // `o`: o id da oferta
  negociarBanca(m, j, c) {
    const q = achar(m, j, c);
    if (!q) return false;
    const o = !devendo(m, q.vila.id, j) && ofertasDe(m, q, j).find((x) => x.id === c.o);
    if (!o || o.resta < 1) {
      mostrar(m, j, q, 'acabou'); // o que ela via já não vale
      return false;
    }
    if (!tem(j, o.paga) || (o.recebe.nivel && j.nivel + o.recebe.nivel > NIVEL.max)) return false;
    const { i, n, nivel } = o.recebe;
    const coisa = o.roubo ? resgatar(m, o.roubo) : i && novo(i, n);
    if (!nivel && !coisa) return false;
    pagar(j, o.paga);
    if (nivel) receber(m, j, nivel);
    else m.dar(j, coisa);
    if (!o.roubo) {
      const feitas = feitasDe(m, q.vila);
      feitas[o.id] = (feitas[o.id] ?? 0) + 1;
    }
    m.evento('negociou', j.x, j.z, { j: j.id, v: q.vila.id, tipo: o.tipo, ...(coisa && { i: coisa.i, n: coisa.n }), ...(o.roubo && { roubo: 1 }) });
    mostrar(m, j, q, o.roubo ? 'resgate' : o.tipo);
    // quem está na mesma banca vê o que sobrou
    for (const outro of m.presentes) if (outro !== j && outro.feira?.id === q.id && alcanca(outro, q.p, m.terreno)) mostrar(m, outro, q);
    return true;
  },
  // `com`: 'nivel' ou o item, dos de FEIRA.pazes
  pagarPazes(m, j, c) {
    const q = achar(m, j, c);
    if (!q || !devendo(m, q.vila.id, j)) return false;
    const preco = FEIRA.pazes.find((x) => (x.nivel ? 'nivel' : x.i) === c.com);
    if (!preco || !tem(j, preco)) return false;
    pagar(j, preco);
    fazerPazes(m, q.vila.id, j);
    mostrar(m, j, q, 'pazes');
    return true;
  },
};
