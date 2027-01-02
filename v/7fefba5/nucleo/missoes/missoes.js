// As missões em andamento. Valem para a sala inteira: qualquer um caça, qualquer um entrega, e o prêmio sai uma vez, para quem entregou.
// Tudo mora em `m.missoes`, que se salva inteiro (../salvo/mundo/missoes.js):
//   { prox, ativas, quadros: Map(quadro -> o de hoje, ./ofertas.js), pagou: { pessoa: dia do pedágio } }
// Cada ativa é a oferta mais { id, por, ate, feito, ajudou }. Pagar é tirar da lista e entregar o prêmio no mesmo pedido: dois amigos que
// tocam juntos são dois pedidos, e o segundo já não acha a missão.
import { PEDIDO, QUADRO as Q, TRATO } from '../dados/missoes.js';
import { DIA, diaDe } from '../dados/regras.js';
import { RELACAO } from '../dados/faccoes.js';
import { VIAJANTE } from '../dados/viajantes.js';
import { aliadosDe } from '../viajantes.js';
import { contar, novo, tirar } from '../bolsa.js';
import { mexerConf } from '../cidade/humor.js';
import { mexeu } from '../cidade/fundar.js';
import { especieDe } from '../derrotas.js';
import { mudarRelacao, relacaoCom, semRelacoes } from '../faccoes.js';
import { fezBem, perderFama } from '../fama.js';
import { receber } from '../nivel.js';
import { DA_CIDADE, doDia } from './ofertas.js';

const avisar = (m, mi, oq, mais) => {
  const o = mais?.em ?? m.jogadores[mi.por] ?? { x: 0, z: 0 };
  m.evento('missao', o.x, o.z, { oq, qual: resumo(mi), ...(mais?.j && { j: mais.j }), todos: true });
};
// só o que a tela precisa para dizer do que se trata
const resumo = ({ id, tipo, alvo, i, n, feito, paga, vai, gente, quem }) => ({
  id, tipo, n, feito, paga, ...(alvo && { alvo }), ...(i && { i }), ...(vai && { vai }), ...(gente && { gente: { nome: gente.nome, humor: gente.humor, skin: gente.skin } }), ...(quem && { quem }),
});

// ---- pegar
// as que se cumprem fazendo; as outras se cumprem na hora da entrega
const DE_FAZER = ['caca', 'avesso', 'monstrao', 'procurado', 'bau', 'cobrar', 'vigilia'];
const DE_LEVAR = ['trazer', 'pedido', 'contrabando'];
export const cumprida = (mi) => DE_FAZER.includes(mi.tipo) && mi.feito >= mi.n;
// por que esta pessoa não pode pegar a oferta: null, ou o motivo
export function impede(m, j, o) {
  if (o.fac === 'corta' && !(j.fama <= -25) && relacaoCom(m, 'corta') < TRATO.corta) return 'soMalvisto';
  const { ativas } = m.missoes;
  if (ativas.filter((a) => a.por === j.id).length >= Q.porPessoa || ativas.length >= Q.porSala) return 'missoesDemais';
  if (o.tipo === 'escolta' && aliadosDe(m, j.id).length >= VIAJANTE.aliados) return 'jaTemAliado';
  return null;
}
export function pegar(m, j, q, o) {
  const mi = { ...structuredClone(o), id: `m${m.missoes.prox++}`, por: j.id, ate: (diaDe(m.tempo) - 1 + Q.dias) * DIA.total, feito: 0, ajudou: [] };
  delete mi.pega;
  if (mi.gente) Object.assign(mi.gente, { id: `v${m.prox++}`, vida: null });
  o.pega = true;
  m.missoes.ativas.push(mi);
  avisar(m, mi, 'pegou', { j: j.id, em: j });
  return mi;
}

// ---- fazer
function andou(m, mi, pessoas, quanto = 1) {
  if (mi.feito >= mi.n) return;
  mi.feito = Math.min(mi.n, mi.feito + quanto);
  for (const j of pessoas) if (!mi.ajudou.includes(j.id)) mi.ajudou.push(j.id);
  const pronta = mi.feito >= mi.n;
  if (pronta || mi.tipo !== 'vigilia') avisar(m, mi, pronta ? 'pronta' : 'andou', { em: pessoas[0] });
}
const doAvesso = (b) => !!b.virou;
const CONTA = {
  caca: (mi, b) => b.tipo === mi.alvo,
  avesso: (mi, b) => doAvesso(b),
  monstrao: (mi, b, ehMonstrao) => doAvesso(b) && ehMonstrao(b),
};
// quem caiu conta para quem bateu e para quem estava perto. `caso` é o de ../derrotas.js
export function alguemCaiu(m, { quem, por, ajudaram }, ehMonstrao) {
  if (!m.missoes.ativas.length) return;
  const especie = especieDe(quem);
  if (quem.missao) return caiuAlguemDaMissao(m, quem, por, ajudaram);
  if (especie !== 'bicho' || quem.criado || !por || especieDe(por) === 'bicho') return;
  const pessoas = quemEstava(m, quem, por, ajudaram);
  if (!pessoas.length) return;
  for (const mi of m.missoes.ativas) if (CONTA[mi.tipo]?.(mi, quem, ehMonstrao)) andou(m, mi, pessoas);
}
function quemEstava(m, quem, por, ajudaram) {
  const bateram = [por, ...ajudaram].filter((o) => o && especieDe(o) === 'pessoa');
  const perto = m.vivos.filter((j) => Math.hypot(j.x - quem.x, j.z - quem.z) <= Q.junto);
  return [...new Set([...bateram, ...perto])];
}
function caiuAlguemDaMissao(m, v, por, ajudaram) {
  const mi = m.missoes.ativas.find((o) => o.id === v.missao);
  if (!mi) return;
  // o procurado que caiu de qualquer jeito está resolvido; quem se escoltava, não
  if (mi.tipo === 'procurado') andou(m, mi, quemEstava(m, v, por, ajudaram));
  else falhar(m, mi, 'caiu');
}
// o serviço sujo: 'bau' ou 'cobrar'
export function fezSujeira(m, j, tipo) {
  for (const mi of m.missoes.ativas) if (mi.tipo === tipo) andou(m, mi, [j]);
}
// a cada segundo de noite: alguém da sala acordado, no chão de fora e sem luz nenhuma faz companhia ao escuro
export function noEscuro(m, pessoas) {
  if (pessoas.length) for (const mi of m.missoes.ativas) if (mi.tipo === 'vigilia') andou(m, mi, pessoas);
}

// ---- acabar
const tirarDaLista = (m, mi) => {
  const k = m.missoes.ativas.indexOf(mi);
  if (k < 0) return false;
  m.missoes.ativas.splice(k, 1);
  return true;
};
// sem prêmio. `porque`: 'prazo', 'largou' e 'caiu' custam um pouco de fama a quem pegou; 'sumiu' é de ninguém
export function falhar(m, mi, porque) {
  if (!tirarDaLista(m, mi)) return false;
  liberar(m, mi);
  const j = m.jogadores[mi.por];
  if (j && porque !== 'sumiu') perderFama(m, j, 'prazo');
  avisar(m, mi, porque);
  return true;
}
// o boneco da missão segue a vida dele: o escoltado vai embora andando, e o procurado muda de canto
function liberar(m, mi) {
  const v = mi.gente && m.viajantes.get(mi.gente.id);
  if (v) Object.assign(v, { missao: null, dono: null, indo: true, golpe: null });
}
const moradorDo = (m, mi) => m.cidade?.gente.find((g) => g.id === mi.quem?.id) ?? null;
// o que falta para entregar aqui: null ou o motivo
export function faltaPara(m, j, q, mi) {
  if (DE_LEVAR.includes(mi.tipo)) {
    if (mi.tipo === 'pedido' && q.id !== DA_CIDADE) return 'noSeuQuadro';
    return contar(j.bolsa, mi.i) >= mi.n ? null : 'faltaTrazer';
  }
  if (mi.tipo === 'recado') return mi.vai.id === q.id ? null : 'outroQuadro';
  return cumprida(mi) ? null : 'faltaFazer';
}
export function concluir(m, mi, j) {
  if (!tirarDaLista(m, mi)) return false;
  if (DE_LEVAR.includes(mi.tipo)) tirar(j.bolsa, mi.i, mi.n);
  const { nivel, itens = [], conf } = mi.paga;
  if (nivel) receber(m, j, nivel);
  for (const [i, n] of itens) m.dar(j, novo(i, n));
  const g = conf && moradorDo(m, mi);
  if (g) {
    mexerConf(g, j.id, conf);
    g.animo = Math.min(100, g.animo + PEDIDO.animo);
    mexeu(m);
  }
  if (mi.fac) mudarRelacao(m, mi.fac, RELACAO.missao);
  if (mi.contra) mudarRelacao(m, mi.contra, RELACAO.contra);
  // a fama é de quem entregou e de quem ajudou; serviço sujo mancha só quem foi buscar o pagamento
  if (mi.fac === 'corta') perderFama(m, j, 'suja');
  else if (mi.fac === 'liga' || !mi.fac) for (const o of new Set([j, ...mi.ajudou.map((id) => m.jogadores[id])])) if (o?.on) fezBem(m, o, 'missao');
  j.v++;
  avisar(m, mi, 'entregou', { j: j.id, em: j });
  return true;
}

// a cada segundo: o prazo, e o que deixou de existir
export function conferirPrazos(m) {
  for (const mi of [...m.missoes.ativas]) {
    if (m.tempo >= mi.ate) falhar(m, mi, 'prazo');
    else if (mi.tipo === 'pedido' && !moradorDo(m, mi)) falhar(m, mi, 'sumiu');
    else if (mi.vai?.id === DA_CIDADE && !m.cidade) falhar(m, mi, 'sumiu');
  }
}

// ---- o que a tela e a rede leem: o mesmo objeto enquanto nada muda. `mi`, da rede, compara por ele (../../tela/rede/anfitriao.js)
export function missoesPublicas(m) {
  const novas = {
    ativas: m.missoes.ativas.map((mi) => ({ ...resumo(mi), fac: mi.fac, contra: mi.contra, por: mi.por, ate: mi.ate, ...(mi.tipo === 'vigilia' && { feito: mi.feito >= mi.n ? mi.n : Math.floor(mi.feito / 5) * 5 }) })),
    faccoes: Object.fromEntries(Object.keys(semRelacoes()).map((f) => [f, relacaoCom(m, f)])),
  };
  const chave = JSON.stringify(novas);
  if (m.missoesVistas?.chave !== chave) m.missoesVistas = { chave, novas: JSON.parse(chave) };
  return m.missoesVistas.novas;
}
export const cobraPedagio = (m, j, q) => q.id !== DA_CIDADE && relacaoCom(m, 'liga') < TRATO.inimiga && m.missoes.pagou[j.id] !== diaDe(m.tempo);
export { doDia };
