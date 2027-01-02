// O que o fogo, o gelo e o raio deixam no alvo, e como se combinam. Qualquer golpe chama `aplicarElemento` depois de ferir; o que corre
// com o tempo está em `passarElementos` (./sistemas/elementos.js). Os números ficam em ./dados/elementos.js.
// No alvo: `b.elementos` é a conta (só daqui) e `b.estados`, a lista que a tela e a rede leem ('queimando', 'gelado', 'congelado',
// 'eletrizado'), ausente quando não há nada. Nada disso é salvo.
import { PASSO } from './dados/regras.js';
import { BICHOS } from './dados/bichos.js';
import { ELEMENTOS, ESTILHACO } from './dados/elementos.js';
import { corajoso } from './andar.js';
import { contra } from './amizade.js';
import { golensNoMundo } from './lado.js';
import { abater, apanha, emPaz, ferirBicho, vivosPerto } from './golpes.js';
import { cair as cairViajante, viajantesNoMundo } from './viajantes.js';

const { fogo: FOGO, gelo: GELO, raio: RAIO } = ELEMENTOS;
const some = (b) => b.morreu || b.sumido || b.caido || !(b.vida > 0);
// fogo não pega na água
const molhado = (m, b) => !(b.alt > 0.3) && m.terreno.naAgua(b.x, b.z);
// golem, monstrão, guardião e vampiro só ficam lentos
export const congela = (b) => !b.golem && !b.vampiro && (!!b.viajante || !(BICHOS[b.tipo].semMedo || (b.virou && BICHOS[b.tipo].diurno)));
export const congelado = (b) => !!b.elementos?.congelado;
// por quanto se multiplica o dano que ele leva: o raio e a marca do cetro (./segundos.js)
export const marcado = (m, b) => b.marca?.ate > m.tempo;
export const maisDano = (m, b) => (b.elementos?.raio > m.tempo ? RAIO.mais : 1) * (marcado(m, b) ? b.marca.mais : 1);

function descongelar(m, b) {
  const el = b.elementos;
  const { desde, tinha } = el.congelado;
  // devolve o resto do atordoamento que ele já tinha, ou o da rede que o pegou no meio
  b.atordoado = Math.max(0, tinha - (m.tempo - desde), (b.redeAte ?? 0) - m.tempo);
  Object.assign(el, { congelado: null, gelado: 0, frio: 0 });
  b.lento = 0;
}
// o fogo apaga o gelo e o gelo apaga o fogo: os dois somem, num sopro de vapor
function apagarem(m, b, j) {
  const el = b.elementos;
  if (el.congelado) descongelar(m, b);
  if (el.gelado > m.tempo) b.lento = 0;
  Object.assign(el, { fogo: null, gelado: 0, frio: 0 });
  m.evento('vaporou', b.x, b.z, { b: b.id, j: j?.id });
}

const DEIXAR = {
  fogo(m, b, dano, j) {
    if (b.golem || molhado(m, b)) return false; // pedra não pega fogo
    const el = b.elementos;
    if (el.congelado || el.gelado > m.tempo) return apagarem(m, b, j);
    const total = dano * FOGO.parte;
    if (!(total > 0) || el.fogo?.resta > total) return false;
    if (!el.fogo) m.evento('pegouFogo', b.x, b.z, { b: b.id, j: j?.id });
    el.fogo = { resta: total, vel: total / FOGO.dura, conta: 0, j: j?.id };
  },
  gelo(m, b, dano, j, forca) {
    const el = b.elementos;
    if (el.fogo) return apagarem(m, b, j);
    if (el.congelado) return false;
    if (!(el.gelado > m.tempo)) {
      el.frio = 0;
      m.evento('gelou', b.x, b.z, { b: b.id, j: j?.id });
    }
    el.gelado = m.tempo + GELO.dura;
    b.lento = Math.max(b.lento ?? 0, el.gelado);
    // quem foge de quem está na luz não congela: dali de dentro ninguém prende mutante
    if (!congela(b) || b.recua > 0 || m.tempo < (el.imune ?? 0)) return;
    el.frio += forca;
    if (el.frio < GELO.congela - 1e-9) return;
    el.congelado = { desde: m.tempo, ate: m.tempo + GELO.preso, tinha: b.atordoado ?? 0 };
    el.imune = el.congelado.ate + GELO.imune;
    Object.assign(b, { golpe: null, emp: null, atordoado: Math.max(b.atordoado ?? 0, GELO.preso + 2 * PASSO) });
    m.evento('congelou', b.x, b.z, { b: b.id, j: j?.id, s: GELO.preso });
  },
  raio(m, b, dano, j) {
    const el = b.elementos;
    if (!(el.raio > m.tempo)) m.evento('eletrizou', b.x, b.z, { b: b.id, j: j?.id });
    el.raio = m.tempo + RAIO.dura;
  },
};

// `tipo`: 'fogo', 'gelo' ou 'raio'; `dano`: o do golpe que acabou de ferir; `j`: quem bateu, ou null; `forca`: quanto de frio este golpe
// junta (golpe rápido pede menos que 1). Chame depois de ferir. Aliado, morto e quem gente não pode ferir ficam de fora; quem está em
// paz, não: num golpe que se espalha, pergunte antes a `emPaz`. Devolve se o elemento pegou
export function aplicarElemento(m, b, tipo, dano, j = null, { forca = 1 } = {}) {
  if (some(b) || !apanha(m, b)) return false;
  b.elementos ??= { fogo: null, gelado: 0, frio: 0, congelado: null, imune: 0, raio: 0 };
  const pegou = DEIXAR[tipo](m, b, dano, j, forca) !== false;
  mostrar(m, b);
  return pegou;
}

// ---- o golpe forte em quem está congelado. Solta o alvo do gelo e devolve se quebrou; quem chama fere e depois `estilhacar`
export function quebrarGelo(m, b, { nivel = 0, magia }, j) {
  if (!congelado(b) || !(nivel > 0) || magia || !j) return false;
  descongelar(m, b);
  mostrar(m, b);
  return true;
}
// os cacos ferem em volta, sem quebrar o gelo dos outros
export function estilhacar(m, b, dano, j) {
  m.evento('estilhacou', b.x, b.z, { b: b.id, j: j.id, r: ESTILHACO.raio });
  for (const o of vivosPerto(m, b, ESTILHACO.raio)) {
    if (o === b || emPaz(o)) continue;
    ferirBicho(m, o, dano * ESTILHACO.parte, j, { nivel: 0, empurra: ESTILHACO.empurra, a: Math.atan2(o.z - b.z, o.x - b.x) });
  }
}

// ---- a cada passo
function mostrar(m, b) {
  const el = b.elementos;
  const tem = [];
  if (el.fogo) tem.push('queimando');
  if (el.congelado) tem.push('congelado');
  else if (el.gelado > m.tempo) tem.push('gelado');
  if (el.raio > m.tempo) tem.push('eletrizado');
  if (tem.join() === (b.estados ?? []).join()) return;
  if (tem.length) b.estados = tem;
  else delete b.estados;
}
function limpar(m, b) {
  if (b.elementos.congelado) descongelar(m, b);
  if (b.elementos.gelado > m.tempo) b.lento = 0;
  delete b.elementos;
  delete b.estados;
}
// devolve se ele caiu
function arder(m, b) {
  const f = b.elementos.fogo;
  if (molhado(m, b)) {
    b.elementos.fogo = null;
    return false;
  }
  const tira = Math.min(f.resta, f.vel * PASSO);
  f.resta -= tira;
  f.conta += tira;
  // como a pancada, o fogo de um amigo dói mas não derruba
  const amigo = b.viajante && m.jogadores[f.j] && !contra(b, f.j);
  b.vida = amigo ? Math.max(1, b.vida - tira) : b.vida - tira;
  const fim = f.resta <= 1e-6;
  if (fim) b.elementos.fogo = null;
  // conta de meio em meio segundo, para o número na tela não virar chuva
  if (fim || b.vida <= 0 || f.conta >= f.vel * 0.5) {
    m.evento('chamuscou', b.x, b.z, { b: b.id, n: Math.max(1, Math.round(f.conta)) });
    f.conta = 0;
  }
  if (b.vida > 0) return false;
  if (b.viajante) cairViajante(m, b);
  else abater(m, b);
  return true;
}
export function passarElementos(m) {
  for (const b of [...m.bichos.values(), ...viajantesNoMundo(m), ...golensNoMundo(m)]) {
    const el = b.elementos;
    if (!el) continue;
    // caiu, sumiu ou virou aliado: nada fica
    if (some(b) || !apanha(m, b)) {
      limpar(m, b);
      continue;
    }
    // a luz manda mais que o gelo, como manda mais que o atordoamento
    if (el.congelado) {
      const naLuz = !b.viajante && b.virou && !corajoso(b) && m.terreno.luzForte(b.x, b.z, m.tempo);
      if (el.congelado.ate <= m.tempo + 1e-9 || b.recua > 0 || naLuz) {
        descongelar(m, b);
        m.evento('descongelou', b.x, b.z, { b: b.id });
      }
    }
    if (el.fogo && arder(m, b)) {
      limpar(m, b);
      continue;
    }
    mostrar(m, b);
    if (!b.estados && !(el.imune > m.tempo)) delete b.elementos;
  }
}
