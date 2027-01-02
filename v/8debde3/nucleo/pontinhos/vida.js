// A vida de um Pontinho. Ele mora no cestinho, e tudo o que é dele fica guardado na peça, em `p.pontinhos`:
//   { id, tipo, nome, carga: [itens], farto: quanto ainda trabalha sem comer, conta: até quando isso foi contado,
//     de, para: a ordem; onde: a peça em que está encostado; x, z: o lugar em que parou; vai, sai, chega: a viagem;
//     anda: quanto demora de uma ponta à outra; espera: desde quando junta carga; desc: 1 se o Avesso o descosturou;
//     quer: por que está parado ('fome', 'cheio', 'caminho', 'perdeu', 'medo') }
// `agir` é a única regra de trabalho: serve ao vivo e para refazer o tempo de quem ficou longe (linha.js). Ela só anda para a frente, de
// acontecimento em acontecimento, e diz em `prox` quando olhar de novo. A rota não é guardada: `m.trajetos` a refaz.
import { LUZ_MARGEM, ehNoite } from '../dados/regras.js';
import { PONTINHO, PONTINHOS } from '../dados/pontinhos.js';
import { camadaDe } from '../andares.js';
import { naCaverna } from '../cavernas.js';
import { chaveDe } from '../terreno.js';
import { oficioDe } from './oficios.js';
import { beira, comprimento, noCaminho, rota, vaoEntre } from './rota.js';

const CONTAS = 2; // rotas novas por passo, para uma obra não prender o jogo
const VALE = 600; // passos em que a rota guardada ainda serve: depois, uma árvore pode ter crescido

export const cestos = (m) => [...m.terreno.maquinas.values()].filter((p) => p.pontinhos?.length);
export function acharPontinho(m, id) {
  for (const casa of m.terreno.maquinas.values()) {
    const po = casa.pontinhos?.find((o) => o.id === id);
    if (po) return { casa, po };
  }
  return null;
}
export const quantos = (m) => cestos(m).reduce((s, p) => s + p.pontinhos.length, 0);
export const emCasa = (casa, po) => po.onde === casa.id && !po.vai;

// ---- avisos: o que a janela mostra muda a peça; o vaivém só pede para salvar
const mudou = (m, casa) => m.terreno.pecaMudou(casa);
const sujou = (m, casa) => m.terreno.sujos.add(chaveDe(casa.x, casa.z));
export function pedir(m, casa, po, quer) {
  if ((po.quer ?? null) === quer) return;
  if (quer) po.quer = quer;
  else delete po.quer;
  mudou(m, casa);
}

// ---- lugar e caminho
export function posicao(m, casa, po, t) {
  const v = m.trajetos.get(po.id);
  if (po.vai && v) return noCaminho(v.r, v.e > v.s ? (t - v.s) / (v.e - v.s) : 1);
  return po.x === undefined ? beira(m.terreno, casa) : { x: po.x, z: po.z };
}
// a rota de um ponto até a peça: a guardada, ou uma nova. `undefined`: já se fez conta demais neste passo
function caminhoAte(m, de, peca, depressa) {
  const t = m.terreno;
  if (!t.chunks.has(chaveDe(de.x, de.z)) || !t.chunks.has(chaveDe(peca.x, peca.z))) {
    // sem o lugar na memória não se veem as árvores: vai em linha reta, e quem chama usa o tempo que já conhecia
    const fim = beira(t, peca);
    return { r: [[de.x, de.z], [fim.x, fim.z]], reta: true };
  }
  const k = `${Math.floor(de.x)},${Math.floor(de.z)}>${peca.id}`;
  const ja = m.rotas.get(k);
  if (ja && ja.obras === t.obras && m.passos - ja.em < VALE) return ja.r && { r: ja.r };
  if (!depressa && m.contas++ >= CONTAS) return undefined;
  if (m.rotas.size > 400) m.rotas.clear();
  const r = rota(t, de, peca);
  m.rotas.set(k, { r, obras: t.obras, em: m.passos });
  return r && { r };
}
function partir(m, casa, po, peca, t) {
  const de = posicao(m, casa, po, t);
  let c = caminhoAte(m, de, peca, m.refazendo);
  // preso (puseram algo em cima dele): sai de onde está encostado
  if (c === null) c = caminhoAte(m, beira(m.terreno, m.terreno.peca(po.onde) ?? casa), peca, m.refazendo);
  if (c === undefined) return void (po.prox = t);
  if (!c) {
    pedir(m, casa, po, 'caminho');
    po.prox = t + PONTINHO.olha * 3;
    return;
  }
  if (po.quer === 'caminho') pedir(m, casa, po, null);
  const doTrabalho = peca !== casa && po.onde !== casa.id;
  let dura = comprimento(c.r) / PONTINHO.vel;
  if (c.reta) dura = doTrabalho ? (po.anda ?? dura * 1.3) : dura * 1.3;
  else if (doTrabalho) po.anda = Math.round(dura * 100) / 100;
  Object.assign(po, { x: c.r[0][0], z: c.r[0][1], vai: peca.id, sai: t + PONTINHO.pausa, chega: t + PONTINHO.pausa + dura });
  m.trajetos.set(po.id, { r: c.r, s: po.sai, e: po.chega });
  po.prox = po.chega;
  sujou(m, casa);
}
function chegar(m, casa, po) {
  const v = m.trajetos.get(po.id);
  const [x, z] = v ? v.r.at(-1) : Object.values(beira(m.terreno, m.terreno.peca(po.vai) ?? casa));
  Object.assign(po, { onde: po.vai, x, z });
  for (const c of ['vai', 'sai', 'chega']) delete po[c];
  sujou(m, casa);
}
// para no meio do caminho e esquece aonde ia
export function pararViagem(m, casa, po) {
  if (!po.vai) return;
  const { x, z } = posicao(m, casa, po, m.tempo);
  Object.assign(po, { x, z, onde: null });
  for (const c of ['vai', 'sai', 'chega']) delete po[c];
  m.trajetos.delete(po.id);
  po.prox = m.tempo;
}
export function levarParaCasa(m, casa, po) {
  for (const c of ['vai', 'sai', 'chega', 'x', 'z', 'espera', 'medo']) delete po[c];
  po.onde = casa.id;
  po.prox = m.tempo;
  m.trajetos.delete(po.id);
}

// ---- a ordem
// por que esta ordem não serve: 'peca', 'longe' ou 'longeDoCesto'; null se serve
export function porqueNao(casa, po, de, para) {
  const f = oficioDe(po);
  if (!de || !para || (de === para) !== !!f.fica || !f.serveDe(de) || !f.servePara(para)) return 'peca';
  if ([de, para].some((p) => camadaDe(p.z) !== camadaDe(casa.z))) return 'longeDoCesto';
  if (vaoEntre(de, para) > PONTINHO.alcance) return 'longe';
  return [de, para].some((p) => vaoEntre(casa, p) > PONTINHO.casa) ? 'longeDoCesto' : null;
}

function comer(m, casa, po) {
  const { come } = PONTINHOS[po.tipo];
  if (!casa.comida?.[come]) return false;
  if (!--casa.comida[come]) delete casa.comida[come];
  po.farto = PONTINHO.come;
  mudou(m, casa);
  return true;
}
const total = (carga) => carga.reduce((s, e) => s + e.n, 0);
const conta = (m, t, x, z, mais) => m.refazendo || m.evento(t, x, z, mais);

export function agir(m, casa, po, t) {
  const passou = Math.max(0, t - (po.conta ?? t));
  po.conta = t;
  po.prox = t + PONTINHO.olha;
  if (po.desc) return;
  if (po.de) po.farto = Math.max(0, po.farto - passou);
  let parado = passou; // quanto deste tempo passou encostado na peça
  if (po.vai) {
    parado = 0;
    if (t < po.chega) {
      // mundo aberto agora: a rota se refaz, para a tela ter o que mostrar
      if (!m.trajetos.has(po.id)) {
        const c = caminhoAte(m, { x: po.x, z: po.z }, m.terreno.peca(po.vai) ?? casa, true);
        if (c) m.trajetos.set(po.id, { r: c.r, s: po.sai, e: po.chega });
      }
      po.prox = po.chega;
      return;
    }
    chegar(m, casa, po);
  }
  if (!po.de) return void (emCasa(casa, po) || partir(m, casa, po, casa, t));
  const de = m.terreno.peca(po.de);
  const para = m.terreno.peca(po.para);
  if (porqueNao(casa, po, de, para)) {
    // desmontaram ou mudaram para longe: a carga fica com ele até a próxima ordem
    delete po.de;
    delete po.para;
    m.linhasVelhas = true;
    pedir(m, casa, po, 'perdeu');
    return partir(m, casa, po, casa, t);
  }
  const oficio = oficioDe(po);
  const ficha = PONTINHOS[po.tipo];
  // quem leva termina a viagem antes de parar para comer; quem fica ao lado do fogo com a lenha na mão come ali mesmo
  if (po.farto <= 0 && (oficio.calmo || !po.carga.length) && !comer(m, casa, po)) {
    pedir(m, casa, po, 'fome');
    if (!emCasa(casa, po)) partir(m, casa, po, casa, t);
    return;
  }
  if (oficio.fica) {
    const onde = oficio.fonte(m, po, de);
    if (po.onde !== onde.id) {
      delete po.espera;
      return partir(m, casa, po, onde, t);
    }
    pedir(m, casa, po, null);
    return oficio.trabalha(m, po, onde, t, parado);
  }
  if (po.carga.length) {
    if (po.onde !== para.id) return partir(m, casa, po, para, t);
    const antes = total(po.carga);
    po.carga = oficio.solta(m, po, para, t);
    const ficou = total(po.carga);
    if (ficou !== antes) {
      m.terreno.pecaMudou(para);
      sujou(m, casa);
      conta(m, 'pontinhoPos', po.x, po.z, { p: po.id, tipo: po.tipo });
    }
    if (ficou) return pedir(m, casa, po, oficio.calmo ? null : 'cheio');
  }
  const fonte = oficio.fonte(m, po, de, para, t);
  if (po.onde !== fonte.id) {
    pedir(m, casa, po, null);
    return partir(m, casa, po, fonte, t);
  }
  const pegou = oficio.pega(m, po, fonte, para, t, !ficha.espera || t - (po.espera ?? t) >= ficha.espera);
  if (!Array.isArray(pegou)) {
    if (pegou === 'espera') po.espera ??= t;
    else delete po.espera;
    return pedir(m, casa, po, pegou === 'cheio' ? 'cheio' : null);
  }
  delete po.espera;
  po.carga = pegou;
  m.terreno.pecaMudou(fonte);
  pedir(m, casa, po, null);
  conta(m, 'pontinhoPegou', po.x, po.z, { p: po.id, tipo: po.tipo });
  partir(m, casa, po, para, t);
}

// ---- o escuro
// no escuro da noite (ou da caverna) ele treme, e se demorar o Avesso o descostura: a carga cai ali, e ele volta como novelo ao cestinho
export function sofrer(m, casa, po, t, dt) {
  const escuro = !po.desc && !emCasa(casa, po) && (ehNoite(t) || naCaverna(casa.z));
  const { x, z } = escuro ? posicao(m, casa, po, t) : {};
  if (!escuro || m.terreno.luzForte(x, z, t, LUZ_MARGEM)) {
    if (!po.medo) return;
    delete po.medo;
    if (po.quer === 'medo') pedir(m, casa, po, null);
    return;
  }
  po.medo = (po.medo ?? 0) + dt;
  if (po.medo < PONTINHO.medo) {
    if (po.medo >= 1 && !po.quer) pedir(m, casa, po, 'medo');
    return;
  }
  for (const e of po.carga) m.largar(e, x, z, 0.5);
  po.carga = [];
  levarParaCasa(m, casa, po);
  po.desc = 1;
  delete po.quer;
  mudou(m, casa);
  conta(m, 'descosturou', x, z, { p: po.id, nome: po.nome, tipo: po.tipo });
}

// ---- o que a tela e a sala recebem. Muda uma vez por viagem: a rota e as horas ficam as mesmas depois de chegar
const cent = (v) => Math.round(v * 100) / 100;
export function pontinhoPublico(m, casa, po) {
  const v = m.trajetos.get(po.id);
  const parado = () => {
    const q = posicao(m, casa, po, m.tempo);
    return [[cent(q.x), cent(q.z)]];
  };
  return {
    id: po.id, tipo: po.tipo, nome: po.nome, casa: [casa.x, casa.z, casa.pontinhos.indexOf(po)],
    r: v ? v.r : parado(),
    ...(v && { s: cent(v.s), e: cent(v.e) }),
    ...((po.vai ?? po.onde) === casa.id && { h: 1 }),
    ...(po.carga.length && { carga: po.carga.map((e) => [e.i, e.n]) }),
    ...(po.quer && { quer: po.quer }),
    ...(po.desc && { desc: 1 }),
    ...(po.de && { ordem: 1 }),
  };
}
