// Um passo de cada bandido do ataque à cidade (./ataque.js diz a fase e guarda as fichas). O boneco é um viajante com `bando`: 'corta',
// 'vigilia' ou 'solto'. Na briga ele é `hostil`, e por isso o golem, a Torre de agulhas e os moradores o atacam como a qualquer assaltante. O caminho é
// pela mesma grade dos moradores; onde não há passagem, o bando quebra portão, cerca ou muro. Parede de casa ninguém quebra.
import { CIDADE_SUA as C } from '../dados/cidade.js';
import { ATAQUE as A, VIGILIA } from '../dados/ataque.js';
import { PASSO } from '../dados/regras.js';
import { PECAS } from '../dados/itens.js';
import { VIAJANTE as V } from '../dados/viajantes.js';
import { camadaDe } from '../andares.js';
import { baterNaPeca } from '../bichos.js';
import { nascer } from '../amizade.js';
import { beirasDe, chaveBeira } from '../casa.js';
import { medidas } from '../terreno.js';
import { brigar as golpear, inimigos, ir, longe, maisPerto, olhar, um } from '../viajantes.js';
import { alcanca, fecharPorta, irPara } from '../vilas/caminho.js';
import { beirada, carretelPerto, distanciaAte } from './area.js';
import { alvosDoSaque, brigar, escapou, fichaDoBando, lutou } from './ataque.js';
import { mexeuNo } from './estoque.js';
import { pecasDaCidade } from './casas.js';
import { assar } from '../sistemas/forno.js';
import { PAREDE, PORTA, gradePronta } from './grade.js';
import { livre, livrePerto, lugarDa } from './gente.js';

const LADOS = [[1, 0], [-1, 0], [0, 1], [0, -1]];

// ---- o caminho de quem quebra
const naCela = (m, g, k) => m.terreno.celas.get(`${g.x0 + (k % g.L)},${g.z0 + Math.floor(k / g.L)}`);
const custa = (m, g, k) => {
  if (g.livre[k]) return 1;
  const p = naCela(m, g, k);
  return p && !p.vila ? (A.quebram[p.tipo] ?? 0) : 0;
};
const celaDe = (g, p) => {
  const [i, j] = [Math.floor(p.x) - g.x0, Math.floor(p.z) - g.z0];
  return i >= 0 && j >= 0 && i < g.L && j < g.H ? j * g.L + i : -1;
};
const meio = (g, k) => ({ x: g.x0 + (k % g.L) + 0.5, z: g.z0 + Math.floor(k / g.L) + 0.5 });
// os quadrados ao lado de `k` a que se passa sem parede no meio
function* vizinhos(g, k) {
  const [i, j] = [k % g.L, Math.floor(k / g.L)];
  for (const [a, b] of LADOS) {
    if (i + a < 0 || j + b < 0 || i + a >= g.L || j + b >= g.H) continue;
    const muro = (a ? g.beiras[a > 0 ? k + 1 : k] >> 1 : g.beiras[b > 0 ? k + g.L : k]) & (PAREDE | PORTA);
    if (muro !== PAREDE) yield k + a + b * g.L;
  }
}
// quanto custa de cada quadrado até o alvo, quebrando o que der; -1 onde nem assim se chega
function campoForte(m, g, alvo) {
  const chave = `forte${alvo}`;
  const ja = g.campos.get(chave);
  if (ja) return ja;
  const d = new Int32Array(g.L * g.H).fill(-1);
  d[alvo] = 0;
  const baldes = [[alvo]];
  for (let n = 0; n < baldes.length; n++)
    for (const k of baldes[n] ?? []) {
      if (d[k] !== n) continue;
      for (const q of vizinhos(g, k)) {
        const custo = custa(m, g, q);
        if (!custo || (d[q] >= 0 && d[q] <= n + custo)) continue;
        d[q] = n + custo;
        (baldes[n + custo] ??= []).push(q);
      }
    }
  g.campos.set(chave, d);
  return d;
}
// os quadrados de `k` até o alvo
function trilha(g, d, k) {
  const l = [k];
  while (d[k] > 0) {
    let q = -1;
    for (const o of vizinhos(g, k)) if (d[o] >= 0 && d[o] < d[q < 0 ? k : q]) q = o;
    if (q < 0) break;
    l.push((k = q));
  }
  return l;
}
function bater(m, v, p) {
  olhar(v, { x: p.x + medidas(p).w / 2, z: p.z + medidas(p).h / 2 });
  if ((v.martela ?? 0) > m.tempo) return;
  v.martela = m.tempo + A.bate;
  m.evento('brandiu', v.x, v.z, { v: v.id, a: v.a, arma: v.arma });
  baterNaPeca(m, p, A.quebra);
}
// Um passo até o ponto, abrindo caminho se for preciso. Devolve true quando chega, e null se não há por onde
export function avancar(m, v, lugar, x, z, vel) {
  const g = gradePronta(m);
  const aqui = g ? celaDe(g, v) : -1;
  if (aqui < 0 || alcanca(m, v, lugar, x, z)) return irPara(m, v, lugar, x, z, vel);
  const alvo = celaDe(g, { x, z });
  if (alvo < 0) return null;
  if (v.rota?.alvo !== alvo || v.rota.vez !== g.vez) {
    const d = campoForte(m, g, alvo);
    if (d[aqui] < 0) return null;
    const l = trilha(g, d, aqui);
    const k = l.findIndex((q, n) => n && !g.livre[q]);
    v.rota = { alvo, vez: g.vez, pe: k > 0 ? meio(g, l[k - 1]) : null, k: k > 0 ? l[k] : -1 };
  }
  const { pe, k } = v.rota;
  if (!pe) return null;
  const p = naCela(m, g, k);
  if (!p || p.aberto) return false; // já caiu: a grade fica sabendo em seguida
  const frente = meio(g, k);
  if (longe(v, frente) < 1.35 || irPara(m, v, lugar, pe.x, pe.z, vel)) bater(m, v, p);
  return false;
}

// ---- de onde vêm: { de, para }, os dois [x, z]. `para` é onde o chefe espera a resposta, antes do primeiro obstáculo. Sem chão, { de: null }
export function lugarDeChegar(m) {
  const c = m.cidade;
  const g = gradePronta(m);
  const centro = g ? celaDe(g, c) : -1;
  if (centro < 0) return { de: null, para: null };
  const d = campoForte(m, g, centro);
  const a0 = m.sorte() * Math.PI * 2;
  const pontos = beirada(c, 1, a0).map((p) => livrePerto(m, p.x, p.z, 2)).filter((p) => p && celaDe(g, p) >= 0);
  if (!pontos.length) return { de: null, para: null };
  const nota = (p) => {
    const n = d[celaDe(g, p)];
    return (n < 0 ? 1000 : n) + (maisPerto(p, m.vivos, 14) ? 200 : 0);
  };
  const p = pontos.sort((a, b) => nota(a) - nota(b))[0];
  const l = d[celaDe(g, p)] < 0 ? [celaDe(g, p)] : trilha(g, d, celaDe(g, p));
  const barra = l.findIndex((q) => !g.livre[q]);
  const perto = l.findIndex((q) => distanciaAte(c, meio(g, q)) <= A.meio);
  const fim = Math.min(barra < 0 ? Infinity : Math.max(0, barra - A.recuo), perto < 0 ? l.length - 1 : perto);
  const para = meio(g, l[fim]);
  return { de: [p.x, p.z], para: [para.x, para.z] };
}

// ---- o boneco de uma ficha
const emPaz = (a) => a.como === 'pagou' || a.como === 'blefou';
export function porBandido(m, b) {
  const { ataque: a } = m.cidade;
  const { id, humor, nome, skin, arma, vida, chefe } = b;
  const onde = livre(m, b) ? b : (livrePerto(m, Math.floor(b.x), Math.floor(b.z), 4) ?? b);
  m.viajantes.set(id, nascer({
    id, humor, nome, skin, arma, vida, x: onde.x, z: onde.z, intencao: null, ofertas: [], fala: 0, malfeitor: true, bando: a.quem, casca: chefe ? A.casca.chefe : A.casca.outros, forca: A.forca,
    hostil: a.fase === 'briga' || (a.fase === 'foge' && !emPaz(a)), ...(chefe && { chefe: true }), ...(b.levou && { levou: b.levou }),
    ...(chefe && a.fase === 'cobra' && a.pede && { cobra: { cidade: 1, ...a.pede, ate: Math.round(a.ate) } }),
  }));
}

// ---- cada um
function sair(m, v, lugar, a) {
  const d = distanciaAte(lugar, v);
  const perto = carretelPerto(lugar, v);
  if (d > C.raio + A.some || (v.fora && v.preso > 4)) return escapou(m, v);
  const vel = v.levou ? V.vel.caca : V.vel.foge;
  if (!v.fora && d < C.raio + 2 && avancar(m, v, lugar, ...a.de, vel) === false && longe(v, { x: a.de[0], z: a.de[1] }) > 1.5) return;
  v.fora = true;
  const r = C.raio + A.some + 4;
  ir(m, v, perto.x + ((v.x - perto.x) / (d || 1)) * r, perto.z + ((v.z - perto.z) / (d || 1)) * r, vel);
}
// o lugar ao pé do baú de onde se alcança dentro dele, sem parede no meio
function aoPeDo(m, casa, p) {
  const dela = casa && m.casas.get(casa.id);
  if (dela?.tipo === 'pronta') return livrePerto(m, Math.floor(dela.porta.x), Math.floor(dela.porta.z), 2);
  const { w, h } = medidas(p);
  for (let k = 0; k < w * h; k++)
    for (const [x, z, lado, q] of beirasDe(p.x + (k % w), p.z + Math.floor(k / w))) {
      const ao = { x: q[0] + 0.5, z: q[1] + 0.5 };
      if (!m.terreno.beiras.has(chaveBeira(x, z, lado)) && livre(m, ao)) return ao;
    }
  return null;
}
function escolherBau(m, v) {
  const outros = new Set([...m.viajantes.values()].filter((o) => o.bando && o !== v && o.bau).map((o) => o.bau.id));
  const l = alvosDoSaque(m).filter(({ p }) => !(v.desistiu?.includes(p.id)));
  const livres = l.filter(({ p }) => !outros.has(p.id));
  const { casa, p } = um(m, livres.length ? livres : l) ?? {};
  const la = p && aoPeDo(m, casa, p);
  if (p && !la) (v.desistiu ??= []).push(p.id);
  return la ? { id: p.id, ...la } : null;
}
function saquear(m, v, lugar, b) {
  const p = v.bau && m.terreno.peca(v.bau.id);
  if (!p?.itens?.some(Boolean)) {
    Object.assign(v, { bau: escolherBau(m, v), mexendo: 0 });
    if (!v.bau && !alvosDoSaque(m).some(({ p: o }) => !v.desistiu?.includes(o.id))) b.papel = 'luta'; // nada para levar
    return;
  }
  const chegou = avancar(m, v, lugar, v.bau.x, v.bau.z, V.vel.segue);
  if (chegou === null || v.preso > 5) {
    (v.desistiu ??= []).push(v.bau.id);
    Object.assign(v, { bau: null, preso: 0 });
  }
  if (!chegou) return void (v.faz = null);
  olhar(v, { x: p.x + 0.5, z: p.z + 0.5 });
  v.faz = { t: 'saquear' };
  if ((v.mexendo = (v.mexendo ?? 0) + PASSO) < A.mexe) return;
  // uma pilha inteira, como estava: o que ele largar é a mesma coisa, com o gasto e o encantamento
  const k = um(m, p.itens.flatMap((e, n) => (e ? [n] : [])));
  v.levou = b.levou = p.itens[k];
  p.itens[k] = null;
  mexeuNo(m, p);
  Object.assign(v, { bau: null, faz: null });
  b.papel = 'foge';
  m.evento('bandoPegou', v.x, v.z, { v: v.id, i: b.levou.i, n: b.levou.n, todos: true });
}
// quem veio pela Vigília: vai até uma luz acesa e a apaga. Não bate em ninguém, nem quando apanha
const daParaApagar = (m, p) => {
  const { luz } = PECAS[p.tipo];
  return !p.vila && !!luz && !luz.sempre && !luz.fraca && !luz.fio && !!p.fogo && !camadaDe(p.z) && m.terreno.resta(p, m.tempo) > 0;
};
function apagar(m, v, lugar, b) {
  let p = v.luz && m.terreno.peca(v.luz.id);
  if (!p || !daParaApagar(m, p)) {
    const outros = new Set([...m.viajantes.values()].filter((o) => o !== v && o.luz).map((o) => o.luz.id));
    const l = pecasDaCidade(m.terreno, m.cidade).filter((o) => daParaApagar(m, o) && !outros.has(o.id) && !v.desistiu?.includes(o.id)).sort((x, y) => longe(v, x) - longe(v, y));
    [p] = l;
    const la = p && livrePerto(m, p.x, p.z, 3);
    if (p && !la) (v.desistiu ??= []).push(p.id);
    Object.assign(v, { luz: la ? { id: p.id, ...la } : null, mexendo: 0 });
    if (!p) b.papel = 'foge'; // já está escuro o bastante
    return;
  }
  const chegou = avancar(m, v, lugar, v.luz.x, v.luz.z, V.vel.segue);
  if (chegou === null || v.preso > 5) {
    (v.desistiu ??= []).push(v.luz.id);
    Object.assign(v, { luz: null, preso: 0 });
  }
  if (!chegou) return void (v.faz = null);
  olhar(v, { x: p.x + 0.5, z: p.z + 0.5 });
  v.faz = { t: 'saquear' };
  if ((v.mexendo = (v.mexendo ?? 0) + PASSO) < VIGILIA.mexe) return;
  assar(m, p, m.tempo, true); // o que já assou fica pronto
  p.fogo = { r: 0, em: m.tempo };
  mexeuNo(m, p);
  m.cidade.feriu = true;
  Object.assign(v, { luz: null, faz: null, mexendo: 0, apagou: (v.apagou ?? 0) + 1 });
  m.chamas?.delete(p.id); // este apagar já tem o aviso dele
  m.evento('bandoApagou', p.x + 0.5, p.z + 0.5, { v: v.id, todos: true });
  if (v.apagou >= VIGILIA.luzes) b.papel = 'foge';
}
function lutar(m, v, lugar) {
  const l = inimigos(m, v).filter((o) => distanciaAte(lugar, o) < C.raio + 8 && !camadaDe(o.z));
  const o = (v.alvo && l.find((q) => q.id === v.alvo && longe(v, q) < A.ve)) || maisPerto(v, l, A.ve);
  v.alvo = o?.id ?? null;
  if (o && longe(v, o) < 7 && m.terreno.ve(v, o, m.tempo)) return golpear(m, v, o, V.vel.caca);
  const meio = carretelPerto(lugar, v);
  const la = o ?? { x: meio.x + 0.5, z: meio.z + 2.5 };
  if (longe(v, la) > 2.5) avancar(m, v, lugar, la.x, la.z, V.vel.segue);
}
// Chamado por ../viajantes.js, que já cuidou do golpe, do empurrão e do atordoamento
export function viverNoBando(m, v) {
  const c = m.cidade;
  const a = c?.ataque;
  const b = fichaDoBando(m, v.id);
  if (!b) {
    // a cidade acabou no meio: segue a vida na estrada, com o que tiver na mão
    delete v.bando;
    return void Object.assign(v, { hostil: false, cobra: null, indo: true });
  }
  const lugar = lugarDa(c);
  if (v.abriu) fecharPorta(m, v);
  if (a.fase === 'foge') return sair(m, v, lugar, a);
  if (a.fase === 'briga') return { saque: () => saquear(m, v, lugar, b), luz: () => apagar(m, v, lugar, b), luta: () => lutar(m, v, lugar), foge: () => sair(m, v, lugar, a) }[b.papel]();
  // chegando e cobrando: o chefe à frente, e os outros atrás dele, em leque
  const k = a.bando.indexOf(b);
  const r = Math.atan2(a.de[1] - a.para[1], a.de[0] - a.para[0]) + (k % 2 ? 1 : -1) * Math.ceil(k / 2) * 0.5;
  const la = b.chefe ? { x: a.para[0], z: a.para[1] } : { x: a.para[0] + Math.cos(r) * 2, z: a.para[1] + Math.sin(r) * 2 };
  if (longe(v, la) > 0.6 && !(v.preso > 3)) irPara(m, v, lugar, la.x, la.z, V.vel.passeio);
  else olhar(v, maisPerto(v, m.vivos, 12) ?? lugar);
}
// levou uma pancada e não caiu: larga o baú, e quem bateu antes da hora começou a briga
export function apanhouNoBando(m, v, quem) {
  const a = m.cidade?.ataque;
  const pessoa = quem && !quem.viajante && !quem.golem;
  if (!a) return;
  v.mexendo = 0;
  if (pessoa) lutou(m, quem);
  if (quem) v.alvo = quem.id;
  if (['vem', 'cobra'].includes(a.fase)) brigar(m, a, pessoa ? quem : null);
}
