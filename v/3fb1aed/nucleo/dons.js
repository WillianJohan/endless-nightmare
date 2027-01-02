// O dom de três estilos, que vale sem apertar nada: o bastão fica mais forte a cada acerto seguido, o cajado fortalece as magias e o cetro,
// os aliados. Os números são `DONS`, em ./dados/habilidades.js. Toda função daqui recebe a arma (ou o nome do item), e nenhuma lê a mão.
// Na pessoa: `j.sequencia` ({ i, n, ate }) e `j.eco` ({ i, ate }); em quem foi fortalecido, `bencao` ({ dano, ate }); no marcado, `marca`
// ({ mais, ate }). Nada disso é salvo nem vai pela rede: a tela sabe pelos eventos.
import { ITENS } from './dados/itens.js';
import { DONS } from './dados/habilidades.js';
import { gasta } from './armas.js';
import { aliadosDe } from './viajantes.js';

const longe = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
const estiloDe = (i) => ITENS[i]?.mao?.estilo;

// ---- bastão: a sequência
const contaDe = (m, j, i) => (j.sequencia?.i === i && m.tempo <= j.sequencia.ate ? j.sequencia.n : 0);
// por quanto a sequência multiplica o golpe da arma `i`
export const maisDaSequencia = (m, j, i) => (estiloDe(i) === 'bastao' ? 1 + DONS.bastao.soma * contaDe(m, j, i) : 1);
function somar(m, j, i) {
  const { teto, dura } = DONS.bastao;
  const era = contaDe(m, j, i);
  const n = Math.min(teto, era + 1);
  j.sequencia = { i, n, ate: m.tempo + dura };
  if (n > era) m.evento('sequencia', j.x, j.z, { j: j.id, n, ...(n === teto && { cheia: 1 }) });
}
// zera a conta e devolve quantos acertos havia
export function gastarSequencia(m, j, i) {
  const n = contaDe(m, j, i);
  j.sequencia = null;
  return n;
}

// ---- cajado: por quanto se multiplicam as magias de quem está com `arma`
export const forcaDaMagia = (arma) => (estiloDe(arma?.i) === 'cajado' && !gasta(arma) ? DONS.cajado.magia : 1);

// ---- cetro: os aliados
export const bencaoDe = (m, o) => (o.bencao?.ate > m.tempo ? o.bencao.dano : 1);
// fortalece os viajantes que seguem `j` e as outras pessoas por perto; não soma com a que já houver
export function abencoar(m, j, dura = DONS.cetro.dura) {
  const { raio, soma, total } = DONS.cetro;
  const quem = [...aliadosDe(m, j.id).filter((v) => !v.caido), ...m.vivos.filter((o) => o !== j && !o.dorme)].filter((o) => longe(o, j) <= raio);
  if (!quem.length) return;
  const dano = 1 + Math.min(soma, total / quem.length);
  const ate = m.tempo + dura;
  // renovar a cada golpe não pode encher a tela: só avisa quando muda de verdade
  const avisa = quem.filter((o) => !(o.bencao?.ate > ate - dura / 2));
  for (const o of quem) o.bencao = { dano, ate: Math.max(ate, o.bencao?.ate ?? 0) };
  if (avisa.length) m.evento('abencoou', j.x, j.z, { j: j.id, quem: avisa.map((o) => o.id), s: dura });
}

// ---- o golpe da arma `i` pegou em alguém
export function aoPegar(m, j, i) {
  const estilo = estiloDe(i);
  if (estilo === 'bastao') somar(m, j, i);
  else if (estilo === 'cetro') abencoar(m, j);
}
