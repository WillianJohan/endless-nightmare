// O ataque à cidade de quem joga, em fases: `espera` (marcado, com bilhete na véspera), `sino`, `vem`, `cobra` (o chefe diz o preço, e há
// três saídas), `briga` e `foge`. Tudo o que dura entre dois passos fica em `m.cidade.ataque`, que se salva: cada bandido é uma ficha em
// `bando`, com o que ele tirou do baú, e o boneco (./bando.js) nasce dela. Uma coisa está sempre num lugar só: no baú, na ficha ou no chão.
// Cada fase tem hora para acabar, então o ataque acaba mesmo com um bandido preso num canto.
// Só começa com alguém da sala na cidade. Se todos vão embora no meio, `resolverDeLonge` faz a conta, sem morte e com perda pequena.
import { CIDADE_SUA as C } from '../dados/cidade.js';
import { ATAQUE as A, BANDO, FALAS_DO_BANDO as FALAS, FURTO, QUEM, VIGILIA } from '../dados/ataque.js';
import { RELACAO } from '../dados/faccoes.js';
import { ARMA_FORTE, TIPOS } from '../dados/gente.js';
import { DIA, diaDe } from '../dados/regras.js';
import { PECAS } from '../dados/itens.js';
import { VIAJANTE as V } from '../dados/viajantes.js';
import { camadaDe } from '../andares.js';
import { mudarRelacao, relacaoCom } from '../faccoes.js';
import { fezBem } from '../fama.js';
import { guardaDaLiga, inimiga } from '../missoes/favores.js';
import { chanceDeBlefe } from '../intencao.js';
import { cobrar as cobrarFio, podePagar } from '../nivel.js';
import { sortearPessoa } from '../pessoa.js';
import { entre, longe, um } from '../viajantes.js';
import { largarPorta } from '../vilas/caminho.js';
import { distanciaAte } from './area.js';
import { lugarDeChegar, porBandido } from './bando.js';
import { pecaDo, queValem } from './armazens.js';
import { bausDe, pecasDaCidade } from './casas.js';
import { comum, contarNoDia, emLote, guardar, mexeuNo } from './estoque.js';
import { anotarNoDiario, mexeu } from './fundar.js';
import { gradePronta } from './grade.js';
import { armaDe, dePe, moradoresDe, soldadosDe, contratados } from './soldados.js';

const inteiro = (m, [de, ate]) => de + Math.floor(m.sorte() * (ate - de + 1));
// cada momento tem a fala de sempre e a da Vigília
const falaDe = (m, qual) => (m.cidade?.ataque?.quem === 'vigilia' ? `vigilia${qual[0].toUpperCase()}${qual.slice(1)}` : qual);
const dizer = (m, t, v, momento, mais) => {
  const qual = falaDe(m, momento);
  m.evento(t, v.x, v.z, { v: v.id, qual, n: Math.floor(m.sorte() * FALAS[qual].length), ...mais });
};

// ---- perguntas
// a quantos blocos de um Carretel está a pessoa da sala mais perto. Quem está num andar de cima da casa conta; quem está numa caverna, não
export const distanciaDaSala = (m) =>
  Math.min(Infinity, ...m.presentes.map((j) => distanciaAte(m.cidade, j)));
// do sino até o último ir embora: quem não luta fica em casa
export const emAlarme = (m) => !!m.cidade?.ataque && m.cidade.ataque.fase !== 'espera';
export const emBriga = (m) => m.cidade?.ataque?.fase === 'briga';
export const fichaDoBando = (m, id) => m.cidade?.ataque?.bando.find((b) => b.id === id) ?? null;
export const chefeNoMundo = (m) => m.viajantes.get(m.cidade?.ataque?.bando.find((b) => b.chefe)?.id) ?? null;

// a facção com mais raiva da cidade, das que atacam; senão, um bando solto
export function quemAtaca(m) {
  const [pior] = Object.keys(QUEM).filter((q) => q !== 'solto').map((q) => [q, relacaoCom(m, q)]).filter(([, n]) => n < A.raiva).sort((a, b) => a[1] - b[1]);
  return pior?.[0] ?? 'solto';
}
export function quantosVem(m) {
  const c = m.cidade;
  const amigos = Math.max(0, m.presentes.filter((j) => distanciaAte(c, j) < A.naCidade).length - 1);
  const n = A.base + Math.floor(moradoresDe(c).length / A.porMoradores) + Math.min(A.peloQueVenceu, Math.floor(c.vitorias / A.porVitorias));
  return Math.min(A.ate, Math.max(A.de, Math.round(n * (A.vezes[m.dificuldade] ?? 1)) + amigos));
}

// ---- marcar
const novoAtaque = (m, em, mais) => ({ fase: 'espera', em, quem: quemAtaca(m), n: 0, avisou: false, ate: 0, de: null, para: null, caidos: 0, chefeCaiu: false, como: null, perdeu: false, armas: false, lutou: [], pede: null, bando: [], ...mais });
// ao amanhecer, na hora `t`: amanhã é dia? Os encontros da estrada precisam estar ligados, como para todo viajante
export function marcarAtaque(m, t) {
  const c = m.cidade;
  const amanha = diaDe(t) + 1;
  if (!m.comViajantes || c.ataque || c.caiu || moradoresDe(c).length < A.moradores) return;
  if (amanha - diaDe(c.desde) < A.dias || amanha < c.proximo) return;
  if (quemAtaca(m) === 'solto' && amanha - Math.max(c.ultimo, diaDe(c.desde)) < A.solto) return;
  c.ataque = novoAtaque(m, t + DIA.total + entre(m, quemAtaca(m) === 'vigilia' ? A.entardecer : A.hora));
  mexeu(m);
}
// começa agora, com o sino: é o que o modo de teste usa
export function atacarJa(m) {
  m.cidade.ataque = novoAtaque(m, m.tempo + A.sino, { avisou: true });
  tocarOSino(m);
}
const adiar = (m, a) => {
  while (a.em - A.sino <= m.tempo) a.em += DIA.total;
  Object.assign(a, { fase: 'espera', avisou: false, de: null, para: null });
  mexeu(m);
};
function esperar(m, a, d) {
  const c = m.cidade;
  const aqui = d <= A.naCidade;
  if (!a.avisou && aqui) {
    // quem voltou de longe na hora do ataque ganha mais um dia
    while (a.em - m.tempo < A.aviso) a.em += DIA.total;
    a.avisou = true;
    anotarNoDiario(m, 'bilhete', a.quem);
    mexeu(m);
    m.evento('bandoAvisou', c.x + 0.5, c.z + 0.5, { quem: a.quem, dias: diaDe(a.em) - diaDe(m.tempo), todos: true });
  }
  if (m.tempo < a.em - A.sino) return;
  if (moradoresDe(c).length < A.moradores) {
    c.ataque = null; // sobrou pouca gente: deixam para lá
    return mexeu(m);
  }
  if (!aqui || c.caiu) return adiar(m, a);
  tocarOSino(m);
}
function tocarOSino(m) {
  const c = m.cidade;
  Object.assign(c.ataque, { fase: 'sino', ...lugarDeChegar(m) });
  mexeu(m);
  m.evento('alarme', c.x + 0.5, c.z + 0.5, { quem: c.ataque.quem, todos: true });
  guardaDaLiga(m);
}

// ---- chegar e cobrar
function chegar(m, a) {
  const c = m.cidade;
  // o lado se escolhe com o chão conhecido: sem ele no sino, tenta de novo agora
  if (!a.de) Object.assign(a, lugarDeChegar(m));
  if (!a.de) {
    if (m.tempo < a.em + 20) return;
    return adiar(m, a); // cidade ilhada: não há por onde vir
  }
  const jeito = a.quem === 'vigilia' ? VIGILIA : BANDO.findLast((b) => c.vitorias >= b.de);
  a.n = quantosVem(m);
  for (let k = 0; k < a.n; k++) {
    const humor = k ? um(m, jeito.tipos) : jeito.chefe;
    const id = `v${m.prox++}`;
    const { armas, fortes } = TIPOS[humor];
    const arma = um(m, c.vitorias >= A.forte && diaDe(m.tempo) >= ARMA_FORTE && fortes ? fortes : armas);
    const b = { id, humor, ...sortearPessoa(humor, `${m.semente}|${id}`), arma, vida: V.vida[humor], x: a.de[0] + ((k % 3) - 1) * 0.9, z: a.de[1] + (Math.floor(k / 3) - 1) * 0.9, papel: a.quem === 'vigilia' ? 'luz' : k % 2 ? 'saque' : 'luta', chefe: !k, levou: null };
    a.bando.push(b);
    porBandido(m, b);
  }
  Object.assign(a, { fase: 'vem', ate: m.tempo + A.chega });
  mexeu(m);
}
// o que bandido procura: os armazéns e os baús da vila, onde estiverem, e os baús privados das casas que não são só de quem joga. No térreo, com o
// que levar: [{ casa, p }]; `casa` é null no que é da vila. Bandido não é morador: baú privado não para a mão dele
export const alvosDoSaque = (m) =>
  [...queValem(m).map((a) => ({ casa: null, p: pecaDo(m, a) })), ...m.cidade.casas.filter((o) => !o.nossa).flatMap((casa) => bausDe(m, casa).map((p) => ({ casa, p })))].filter(({ p }) => p.itens.some(Boolean) && !camadaDe(p.z));
const pilhas = (m) => alvosDoSaque(m).flatMap(({ p }) => p.itens.map((e, k) => ({ p, e, k }))).filter(({ e }) => comum(e) && !e.u && e.n > 1);
function cobrar(m, a) {
  const c = m.cidade;
  const [maior] = pilhas(m).sort((x, y) => y.e.n - x.e.n);
  a.pede = { fio: Math.min(A.fio[1], Math.max(A.fio[0], moradoresDe(c).length * A.porMorador)), item: maior ? [maior.e.i, Math.min(A.pilha, maior.e.n)] : null };
  Object.assign(a, { fase: 'cobra', ate: m.tempo + A.prazo });
  const v = chefeNoMundo(m);
  if (!v) return brigar(m, a);
  v.cobra = { cidade: 1, ...a.pede, ate: Math.round(a.ate) };
  mexeu(m);
  dizer(m, 'bandoCobrou', v, 'cobra', { todos: true });
}

// ---- as três saídas. Vale para qualquer um da sala
export function pagarAoChefe(m, j, com) {
  const a = m.cidade?.ataque;
  const v = chefeNoMundo(m);
  if (a?.fase !== 'cobra' || !v) return false;
  if (com === 'fio') {
    if (!podePagar(j, a.pede.fio)) return false;
    cobrarFio(j, a.pede.fio);
  } else {
    if (!a.pede.item) return false;
    const [i, n] = a.pede.item;
    const daqui = pilhas(m).filter(({ e }) => e.i === i);
    if (daqui.reduce((s, { e }) => s + e.n, 0) < n) return false;
    emLote(m, () => {
      let falta = n;
      for (const { p, e, k } of daqui) {
        const q = Math.min(falta, e.n);
        if (!q) break;
        e.n -= q;
        falta -= q;
        if (!e.n) p.itens[k] = null;
        mexeuNo(m, p);
      }
      contarNoDia(m, 'saiu', i, n);
    });
    // fica com ele: quem o derrubar na estrada recupera
    const b = fichaDoBando(m, v.id);
    v.levou = b.levou = { i, n };
  }
  if (a.quem !== 'solto') mudarRelacao(m, a.quem, RELACAO.tributo);
  dizer(m, 'bandoPagou', v, 'pagou', { j: j.id, todos: true });
  debandar(m, a, 'pagou');
  return true;
}
export function blefarComOChefe(m, v, j) {
  const a = m.cidade.ataque;
  const guarda = [...soldadosDe(m.cidade), ...contratados(m.cidade)].filter((g) => dePe(m, g)).length;
  const colou = m.sorte() < Math.min(0.95, chanceDeBlefe(m, v, j) + A.porSoldado * guarda);
  dizer(m, 'bandoBlefe', v, colou ? 'colou' : 'furou', { j: j.id, ...(colou && { colou: 1 }) });
  if (colou) debandar(m, a, 'blefou');
  else brigar(m, a, j);
  return true;
}
// a briga começa: por escolha, por demora ou porque alguém bateu num deles
export function brigar(m, a, quem = null) {
  if (!['vem', 'cobra'].includes(a.fase)) return;
  Object.assign(a, { fase: 'briga', ate: m.tempo + A.briga });
  for (const b of a.bando) {
    const v = m.viajantes.get(b.id);
    if (v) Object.assign(v, { hostil: true, cobra: null, espera: 0.8, ...(quem && { alvo: quem.id }) });
  }
  mexeu(m);
  const v = chefeNoMundo(m);
  if (v) dizer(m, 'bandoBriga', v, 'briga', { todos: true });
}
// todos correm. `como`: 'venceu', 'pagou', 'blefou' ou 'cansou'
function debandar(m, a, como) {
  Object.assign(a, { fase: 'foge', como, ate: m.tempo + A.foge });
  const paz = como === 'pagou' || como === 'blefou';
  for (const b of a.bando) {
    const v = m.viajantes.get(b.id);
    if (v) Object.assign(v, { cobra: null, golpe: null, alvo: null, faz: null, hostil: !paz });
  }
  mexeu(m);
  const v = m.viajantes.get(a.bando[0]?.id);
  if (v && !paz) dizer(m, 'bandoFugiu', v, 'foge');
}

// ---- cada um que sai
const tirarDoBando = (m, a, id) => {
  const v = m.viajantes.get(id);
  if (v) largarPorta(m, v);
  m.viajantes.delete(id);
  a.bando = a.bando.filter((b) => b.id !== id);
};
// foi embora com o que tinha na mão
export function escapou(m, v) {
  const { ataque: a } = m.cidade;
  const b = fichaDoBando(m, v.id);
  tirarDoBando(m, a, v.id);
  if (b?.levou && a.como !== 'pagou') perder(m, a, b.levou);
}
function perder(m, a, e) {
  Object.assign(a, { perdeu: true });
  m.cidade.feriu = true; // noite sem roubo é noite de paz
  contarNoDia(m, 'saiu', e.i, e.n);
  anotarNoDiario(m, 'levaram', e.i, e.n);
  m.evento('bandoLevou', m.cidade.x, m.cidade.z, { i: e.i, n: e.n, todos: true });
  mexeu(m);
}
// alguém derrubou um deles. O que ele levava já caiu com ele (../viajantes.js)
export function bandidoCaiu(m, v, pessoas) {
  const a = m.cidade?.ataque;
  const b = fichaDoBando(m, v.id);
  if (!b) return;
  a.caidos++;
  if (b.chefe) a.chefeCaiu = true;
  a.bando = a.bando.filter((o) => o !== b);
  for (const j of pessoas) lutou(m, j);
  brigar(m, a, pessoas[0]);
  mexeu(m);
}
export function lutou(m, j) {
  const a = m.cidade?.ataque;
  if (a && !a.lutou.includes(j.id)) a.lutou.push(j.id);
}
const venceu = (a) => a.chefeCaiu || a.caidos * 2 >= a.n;

// ---- acabar
function acabar(m, a, como) {
  const c = m.cidade;
  for (const b of [...a.bando]) tirarDoBando(m, a, b.id);
  const hoje = diaDe(m.tempo);
  if (como === 'venceu') {
    c.vitorias++;
    c.venceu = Math.max(1, m.tempo);
    for (const id of a.lutou) if (m.jogadores[id]?.on) fezBem(m, m.jogadores[id], 'defender');
  }
  c.ultimo = hoje;
  c.proximo = hoje + Math.max(1, inteiro(m, A.cada[m.dificuldade] ?? A.cada.normal) + (a.perdeu ? A.alivio : 0) - (como === 'pagou' ? A.pagou : 0));
  c.ataque = null;
  anotarNoDiario(m, 'ataque', como, a.caidos);
  mexeu(m);
  m.evento('bandoFoi', c.x + 0.5, c.z + 0.5, { como, todos: true });
}
// todos foram para longe no meio: quem guarda a cidade resolve. Com meia defesa por bandido, nada se perde; sem ela, levam o que já
// tinham na mão ou, se ninguém pegou nada, um pouco de uma pilha
function resolverDeLonge(m, a) {
  const c = m.cidade;
  const guarda = [...soldadosDe(c), ...contratados(c)].filter((g) => dePe(m, g)).length;
  const golem = pecasDaCidade(m.terreno, c).some((p) => PECAS[p.tipo].golem);
  const segura = (guarda + (golem ? 2 : 0) + (c.cerca ? 1 : 0)) * 2 >= a.bando.length;
  const naMao = a.como === 'pagou' ? [] : a.bando.map((b) => b.levou).filter(Boolean);
  if (segura || a.como === 'blefou') for (const e of naMao) devolver(m, e);
  else if (naMao.length) for (const e of naMao) perder(m, a, e);
  else if (['vem', 'cobra', 'briga'].includes(a.fase)) {
    const e = tirarPouco(m);
    if (e) perder(m, a, e);
  }
  acabar(m, a, a.como === 'pagou' || a.como === 'blefou' ? a.como : venceu(a) ? 'venceu' : segura ? 'resistiu' : 'cansou');
}
function devolver(m, e) {
  const resta = guardar(m, e);
  if (resta) m.largar(resta, m.cidade.x + 0.5, m.cidade.z + 1.6, 0.6);
}
// até `FURTO.leva` de uma pilha comum
function tirarPouco(m) {
  const l = pilhas(m);
  if (!l.length) return null;
  const { p, e, k } = um(m, l);
  const n = Math.min(FURTO.leva, Math.ceil(e.n / 2));
  e.n -= n;
  if (!e.n) p.itens[k] = null;
  mexeuNo(m, p);
  return { i: e.i, n };
}
// ao amanhecer, com todo mundo longe e a cidade mal guardada: some um pouco de uma coisa, no máximo a cada três dias
export function furtoDeLonge(m, t) {
  const c = m.cidade;
  const bolso = inimiga(m, 'bolso'); // o Bolso Furado entra até em cidade bem guardada, e mais vezes
  if (!m.comViajantes || (c.segura >= FURTO.segura && !bolso) || moradoresDe(c).length < A.moradores || diaDe(t) - diaDe(c.desde) < A.dias) return;
  if (distanciaDaSala(m) <= C.some || diaDe(t) - c.furto < (bolso ? FURTO.doBolso : FURTO.cada) || (!bolso && m.sorte() >= FURTO.chance)) return;
  const e = tirarPouco(m);
  if (!e) return;
  c.furto = diaDe(t);
  c.feriu = true;
  contarNoDia(m, 'saiu', e.i, e.n);
  anotarNoDiario(m, 'furtaram', e.i, e.n);
  m.evento('furtaram', c.x, c.z, { i: e.i, n: e.n, todos: true });
}

// ---- uma vez por segundo
export function cuidarDoAtaque(m) {
  const a = m.cidade?.ataque;
  if (!a) return;
  const d = distanciaDaSala(m);
  if (a.fase === 'espera') return esperar(m, a, d);
  if (d > C.some) return a.fase === 'sino' ? adiar(m, a) : resolverDeLonge(m, a);
  if (a.fase === 'sino') return m.tempo >= a.em && gradePronta(m) ? chegar(m, a) : undefined;
  // o mundo acabou de abrir: os bonecos nascem das fichas, no lugar em que estavam
  for (const b of a.bando) if (!m.viajantes.has(b.id)) porBandido(m, b);
  if (a.fase === 'briga' && venceu(a)) return a.bando.length ? debandar(m, a, 'venceu') : acabar(m, a, 'venceu');
  if (!a.bando.length) return acabar(m, a, a.como ?? (venceu(a) ? 'venceu' : 'cansou'));
  const parados = () => a.bando.filter((b) => b.chefe).every((b) => longe(m.viajantes.get(b.id), { x: a.para[0], z: a.para[1] }) < 1.5);
  if (a.fase === 'vem' && (m.tempo >= a.ate || parados())) cobrar(m, a);
  else if (a.fase === 'cobra' && m.tempo >= a.ate) brigar(m, a);
  else if (a.fase === 'briga' && (m.tempo >= a.ate || a.bando.every((b) => b.papel === 'foge'))) debandar(m, a, 'cansou');
  else if (a.fase === 'foge' && m.tempo >= a.ate) {
    // preso em algum canto: larga o que levava e some
    for (const b of a.bando) {
      const v = m.viajantes.get(b.id);
      if (b.levou && a.como !== 'pagou') m.largar(b.levou, v.x, v.z, 0.4);
    }
    acabar(m, a, a.como);
  }
}
// antes de salvar: a ficha de cada um fica como o boneco está
export function anotarBando(m) {
  for (const b of m.cidade?.ataque?.bando ?? []) {
    const v = m.viajantes.get(b.id);
    if (v) Object.assign(b, { x: Math.round(v.x * 100) / 100, z: Math.round(v.z * 100) / 100, vida: Math.max(1, Math.ceil(v.vida)), levou: v.levou ?? null });
  }
}
// quem não é soldado também pega em armas, a pedido: custa humor, e vale só para este ataque
export function chamarAsArmas(m) {
  const a = m.cidade?.ataque;
  if (!emAlarme(m) || a.armas) return false;
  a.armas = true;
  for (const g of m.cidade.gente) if (!g.contrato && podeSerChamado(g)) g.animo = Math.max(0, g.animo - A.armas);
  mexeu(m);
  m.evento('asArmas', m.cidade.x + 0.5, m.cidade.z + 0.5, { todos: true });
  return true;
}
const podeSerChamado = (g) => (g.trabalho ?? g.lida) !== 'soldado' && !g.jeitos.includes('medroso') && !g.jeitos.includes('valente') && !!armaDe(g);
// o que o ataque de ontem e a morte de alguém fazem com o humor (./humor.js)
export function motivosDaDefesa(m) {
  const c = m.cidade;
  const l = [];
  if (c.venceu && diaDe(m.tempo) - diaDe(c.venceu) === 1) l.push(['venceu', A.vitoria]);
  const [n, dias] = A.luto;
  if (c.luto && diaDe(m.tempo) - diaDe(c.luto) >= 1 && diaDe(m.tempo) - diaDe(c.luto) <= dias) l.push(['luto', n]);
  return l;
}
