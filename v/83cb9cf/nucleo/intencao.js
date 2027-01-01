// O que quem se acha no caminho quer desta vez (`v.intencao`): negócio, cilada ou assalto. Aqui mora o encontro: chamar, chegar perto,
// armar a cilada, cobrar e as três saídas (pagar, blefar, brigar). A intenção nunca vai para a tela nem para a rede; o que aparece é a
// conta de uma cilada já armada (`v.cobra`). Números em dados/intencoes.js; nível se cobra só por nucleo/nivel.js.
import { PASSO, diaDe } from './dados/regras.js';
import { ITENS } from './dados/itens.js';
import { TIPOS } from './dados/gente.js';
import { VIAJANTE as V } from './dados/viajantes.js';
import { BLEFE, CILADA, INTENCOES, PROPOSTA } from './dados/intencoes.js';
import { CHAMADO, COBRANCA, DESFECHO } from './dados/conversas.js';
import { contar, tirar } from './bolsa.js';
import { cobrar, podePagar, vidaMaxDe } from './nivel.js';
import { lesar } from './amizade.js';
import { FAMA } from './dados/fama.js';
import { ehTemido } from './fama.js';
import { hostilizar, ir, longe, maisPerto, olhar, viajantesNoMundo } from './viajantes.js';

// ---- quem quer o quê
const sortear = (m, pesos) => {
  let s = m.sorte() * pesos.reduce((n, [, p]) => n + p, 0);
  return (pesos.find(([, p]) => (s -= p) < 0) ?? pesos[0])[0];
};
// quem aparece hoje. No primeiro dia, só o viajante comum
export function quemVem(m) {
  const dia = diaDe(m.tempo);
  return dia === 1 ? 'amigo' : sortear(m, Object.entries(TIPOS).filter(([, d]) => d.dia <= dia).map(([t, d]) => [t, d.peso]));
}
export const intencaoPadrao = (tipo) => (INTENCOES[tipo] ? Object.keys(INTENCOES[tipo])[0] : null);
export function intencaoDaVez(m, tipo) {
  if (!INTENCOES[tipo]) return null;
  const quer = sortear(m, Object.entries(INTENCOES[tipo]));
  return quer === 'cilada' && diaDe(m.tempo) < CILADA.dia ? 'negocio' : quer;
}
export const propoe = (v) => v.intencao === 'negocio' || v.intencao === 'cilada';
// ameaça quem passa? O bandido que é amigo de alguém continua assaltando os outros
export const assalta = (v) => TIPOS[v.humor].jeito === 'assalta' && (v.intencao === 'assalto' || v.amigos.length > 0);

const dizer = (m, t, v, lista, mais) => m.evento(t, v.x, v.z, { v: v.id, humor: v.humor, n: Math.floor(m.sorte() * lista.length), ...mais });

// ---- chama, chega perto e espera a resposta. Devolve se está cuidando de alguém
export function abordar(m, v, gente) {
  if (v.indo) return false;
  const j = maisPerto(v, gente.filter((o) => !o.dorme && !(o.paz > 0) && !v.bravo[o.id]), v.chamou ? PROPOSTA.larga : PROPOSTA.ve);
  if (!j || !m.terreno.ve(v, j, m.tempo)) return false;
  if (!v.chamou) {
    v.chamou = true;
    dizer(m, 'chamouGente', v, CHAMADO[v.humor], { j: j.id });
  }
  v.esperou = (v.esperou ?? 0) + PASSO;
  if (v.esperou > PROPOSTA.espera && !(v.conversa > m.tempo)) {
    v.indo = true;
    return false;
  }
  if (longe(v, j) > PROPOSTA.encosta) ir(m, v, j.x, j.z, V.vel.passeio);
  else olhar(v, j);
  if (v.intencao === 'cilada') {
    // o bote é contra uma pessoa: se outra chegou mais perto, começa de novo
    if (v.mira !== j.id) Object.assign(v, { mira: j.id, bote: 0 });
    if (longe(v, j) < CILADA.perto) v.bote += PASSO;
    if (v.bote > (v.ouviu ? CILADA.falando : CILADA.calado)) armarCilada(m, v, j);
  }
  return true;
}

// ---- a conta: uma parte do nível, ou uma parte de uma pilha da bolsa. Null se a pessoa não tem nada
export function contaDe(m, j) {
  const { nivel: N, item: I } = CILADA;
  const nivel = j.nivel > 0 ? Math.min(N.max, Math.max(1, Math.round(j.nivel * N.parte))) : 0;
  const cheios = j.bolsa.filter(Boolean);
  const e = cheios[Math.floor(m.sorte() * cheios.length)];
  if (!nivel && !e) return null;
  return { j: j.id, nivel, item: e ? [e.i, Math.min(I.max, Math.ceil(e.n * I.parte))] : null };
}
export function armarCilada(m, v, j) {
  const conta = contaDe(m, j);
  Object.assign(v, { ofertas: [], conversa: 0, malfeitor: true });
  if (!conta) {
    dizer(m, 'desdenhou', v, DESFECHO.vazio, { j: j.id });
    return largar(v);
  }
  const n = Math.floor(m.sorte() * COBRANCA[v.humor].length);
  lesar(v, j.id);
  v.cobra = { ...conta, n, ate: m.tempo + CILADA.prazo };
  m.evento('armouCilada', v.x, v.z, { v: v.id, humor: v.humor, n, j: j.id });
}
// acabou o assunto: segue o caminho dele
function largar(v) {
  Object.assign(v, { cobra: null, intencao: null, hostil: false, ameaca: 0, tregua: 0, golpe: null, alvo: null, conversa: 0, indo: true });
}
// esperando a resposta: vai junto, e quem demora ou se afasta escolheu brigar
export function cobrando(m, v) {
  const j = m.jogadores[v.cobra.j];
  if (!j?.on || j.morto) return largar(v);
  if (m.tempo >= v.cobra.ate || longe(v, j) > CILADA.foge) return encarar(m, v, j);
  if (longe(v, j) > PROPOSTA.encosta) ir(m, v, j.x, j.z, V.vel.segue);
  else olhar(v, j);
}

// ---- as três saídas
// `com` é 'nivel' ou 'item'. O item fica com ele: quem o derrubar depois recupera
export function pagar(m, v, j, com) {
  const { nivel, item } = v.cobra;
  if (com === 'nivel') {
    if (!podePagar(j, nivel)) return false;
    cobrar(j, nivel);
  } else {
    if (!item || contar(j.bolsa, item[0]) < item[1]) return false;
    // `tirar` começa pelo fim da bolsa: o que ele leva é aquele, com o gasto e o encantamento que tiver
    const e = j.bolsa.findLast((o) => o?.i === item[0]);
    v.levou = { ...e, n: item[1] };
    tirar(j.bolsa, ...item);
    j.v++;
  }
  dizer(m, 'pagouCilada', v, DESFECHO.pagou, { j: j.id });
  largar(v);
  return true;
}
export function chanceDeBlefe(m, v, j) {
  const B = BLEFE;
  let c = B.base + Math.min(B.nivel.max, j.nivel * B.nivel.cada) - (TIPOS[v.humor].esperto ?? 0);
  if ((ITENS[j.mao?.i]?.mao?.dano ?? 0) >= B.arma.dano) c += B.arma.soma;
  const junto = (o) => longe(o, j) < B.companhia.raio;
  if (viajantesNoMundo(m).some((o) => o.dono === j.id && junto(o)) || m.vivos.some((o) => o !== j && junto(o))) c += B.companhia.soma;
  if (j.vida < vidaMaxDe(j) * B.ferido.vida) c -= B.ferido.tira;
  if (ehTemido(j)) c += FAMA.blefe;
  return Math.min(B.max, Math.max(B.min, c));
}
export function blefar(m, v, j) {
  const colou = m.sorte() < chanceDeBlefe(m, v, j);
  dizer(m, 'blefou', v, DESFECHO[colou ? 'colou' : 'furou'], { j: j.id, ...(colou && { colou: 1 }) });
  if (colou) largar(v);
  else hostilizar(v, j);
}
export function encarar(m, v, j) {
  hostilizar(v, j);
  v.espera = Math.max(v.espera, 0.8); // um respiro antes do primeiro golpe
  m.evento('ameacou', v.x, v.z, { v: v.id, n: 0, revide: true });
}
