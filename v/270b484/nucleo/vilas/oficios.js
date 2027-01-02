// Os serviços da cidade: o que cada um faz, quanto custa e se dá para pagar. As mesmas contas no núcleo e na tela; quem cobra e entrega
// é ../comandos/cidade.js. Números em dados/vilas/oficios.js.
import { ARMADURA, CAMPOS, DIA } from '../dados/regras.js';
import { ITENS } from '../dados/itens.js';
import { ARMAS_POR_ESTILO } from '../dados/itens/armas.js';
import { ATENDE, FERRARIA, OFICIOS, QUARTO } from '../dados/vilas/oficios.js';
import { temTudo, usosMax } from '../bolsa.js';

const longe = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
// está no ponto dele, pronto para o serviço
export const atende = (v) => !!v.oficio && !!v.trabalho && longe(v, v.trabalho) < ATENDE;

// ---- preço: { nivel, ou: [{ item: quantos }] }. `com` é 'nivel' ou o índice em `ou`
export const podeCom = (j, preco, com) => (com === 'nivel' ? j.nivel >= preco.nivel : !!preco.ou[com] && temTudo(j.bolsa, preco.ou[com]));

// ---- a ferraria
export const LUGARES_DE_FERRO = [...CAMPOS, ...ARMADURA];
// a coisa que está no lugar `k`: uma das mãos, um campo de ferramenta, uma parte da roupa ou um espaço da bolsa
export const noLugar = (j, k) => (LUGARES_DE_FERRO.includes(k) ? j[k] : Number.isInteger(k) ? j.bolsa[k] : null) ?? null;
const gasto = (e) => !!e && !!ITENS[e.i].usos && ITENS[e.i].pilha === 1 && e.u < usosMax(e);
// [item, quantos]: o material mais nobre da receita dela, que serve também no conserto de fora da cidade (../armas.js)
export const materialDoConserto = (e) => FERRARIA.conserto.itens.find(([q]) => ITENS[e.i].receita?.[q]) ?? FERRARIA.conserto.resto;
export function precoDoConserto(e) {
  if (!gasto(e)) return null;
  const [i, n] = materialDoConserto(e);
  return { nivel: FERRARIA.conserto.nivel, ou: [{ [i]: n }] };
}
// a arma em que esta vira, ou null. Machado e picareta de trabalho não: virariam arma e deixariam de cortar
export function proximaDe(e) {
  const d = e && ITENS[e.i];
  if (!d?.mao?.estilo || d.corta || d.mina) return null;
  const escada = ARMAS_POR_ESTILO[d.mao.estilo] ?? [];
  const k = escada.indexOf(e.i);
  const nova = k >= 0 ? escada.slice(k + 1).find((i) => ITENS[i].mao.dano > d.mao.dano) : null;
  return nova && !FERRARIA.melhora.naoFaz.includes(ITENS[nova].jeito) ? nova : null;
}
export function precoDaMelhora(e) {
  const nova = proximaDe(e);
  if (!nova) return null;
  const { nivel } = FERRARIA.melhora;
  // a arma velha é a que se entrega: da receita ficam só os materiais
  const materiais = Object.fromEntries(Object.entries(ITENS[nova].receita).filter(([i]) => !ITENS[i].mao));
  return { nivel: nivel[ITENS[nova].jeito] ?? nivel.comum, ou: [materiais] };
}
// o que esta pessoa pode deixar na ferraria: [[lugar, coisa]]
export const paraOFerreiro = (j) =>
  [...LUGARES_DE_FERRO.map((l) => [l, j[l]]), ...j.bolsa.map((e, k) => [k, e])].filter(([, e]) => e && (gasto(e) || proximaDe(e)));

// ---- a taverna
export const PRECO_DO_QUARTO = { nivel: QUARTO.nivel, ou: QUARTO.ou };
export const ateAmanhecer = (tempo) => (Math.floor((tempo + QUARTO.folga) / DIA.total) + 1) * DIA.total;
export const temQuarto = (j, vila, tempo) => j.quarto?.vila === vila && j.quarto.ate > tempo;
// a cidade de que esta peça é cama de taverna, ou null
export function camaDaTaverna(terreno, p) {
  if (!p?.vila) return null;
  const vila = terreno.vilaEm(p.x + 0.5, p.z + 0.5);
  return vila?.predios?.some((q) => q.papel === OFICIOS.taverneiro.ponto && q.camas.includes(p.id)) ? vila.id : null;
}
// falta pagar? Sem taverneiro de pé a cama é de quem chega: ninguém fica na rua por falta de quem cobre
export function faltaPagarCama(m, j, p) {
  const vila = camaDaTaverna(m.terreno, p);
  return !!vila && !temQuarto(j, vila, m.tempo) && [...m.viajantes.values()].some((v) => v.vila === vila && v.oficio === 'taverneiro');
}
