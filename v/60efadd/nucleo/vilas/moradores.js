// O povo das vilas: quem mora em cada uma, o que faz de dia e de noite e como se defende. Moradores são viajantes (../viajantes.js) com
// `vila`: golpe, dano, conversa e troca são os mesmos. Quem é inimigo quem diz é `lado` (../lado.js), a mesma regra do golem. Tudo o que
// muda de uma vila para outra está em `povo`, na ficha dela; os números comuns, em dados/vilas/povo.js.
import { DIA, PASSO, diaDe, faseDe } from '../dados/regras.js';
import { ARMA_FORTE, TIPOS } from '../dados/gente.js';
import { ESTRAGO, POVO } from '../dados/vilas/povo.js';
import { TROCAS, VIAJANTE as V, OFERTAS } from '../dados/viajantes.js';
import { culpado, dividas, lado, matou, seres } from '../lado.js';
import { brigar, criarViajante, entre, longe, maisPerto, olhar, rumo } from '../viajantes.js';
import { FAMA } from '../dados/fama.js';
import { ehTemido } from '../fama.js';
import { sortearPessoa } from '../pessoa.js';
import { fecharPorta, irPara } from './caminho.js';
import { CIDADAOS } from './cidadaos.js';
import { fichaDe, povoDe } from './ficha.js';

// quem vive de outro jeito que não o da vila tribal: `jeito`, no povo da ficha. É função porque os dois arquivos se importam
const jeitoDe = (id) => (povoDe(id).jeito === 'cidade' ? CIDADAOS : null);

// uma fala da vila, no balão dele
export function dizer(m, v, qual, mais) {
  const lista = povoDe(v.vila).falas[qual];
  m.evento('disse', v.x, v.z, { v: v.id, vila: fichaDe(v.vila).id, qual, n: Math.floor(m.sorte() * lista.length), ...mais });
}

// ---- quem mora: sai da semente, sempre as mesmas pessoas
const elencos = new WeakMap(); // planta da vila -> pessoas
function elenco(m, vila) {
  if (elencos.has(vila)) return elencos.get(vila);
  const { moradores: M, guardas: G, lojas } = povoDe(vila.id);
  let n = 0;
  const sorte = () => m.terreno.sorte(vila.x + n++, vila.z, 3700);
  const sortear = (pesos) => {
    let s = sorte() * pesos.reduce((t, [, p]) => t + p, 0);
    return (pesos.find(([, p]) => (s -= p) < 0) ?? pesos[0])[0];
  };
  const lista = [];
  const por = (papel, tipos, mais) => {
    const k = lista.length;
    lista.push({ k, lugar: `${vila.id}/${k}`, papel, tipo: sortear(tipos), qualArma: sorte(), ...mais });
  };
  const jeito = jeitoDe(vila.id);
  if (jeito) {
    jeito.elenco(vila, { por, sorte });
    elencos.set(vila, lista);
    return lista;
  }
  for (let k = 0; k < G.quantos; k++) por('guarda', G.tipos, { vez: k, de: G.quantos, loja: lojas.guarda });
  const cabem = Math.max(1, vila.casas.length - M.livres);
  const quantos = Math.min(cabem, M.quantos[0] + Math.floor(sorte() * (M.quantos[1] - M.quantos[0] + 1)));
  for (let k = 0; k < quantos; k++) {
    const trabalho = vila.trabalhos[k] ?? null;
    por('morador', M.tipos, { vez: k, de: quantos, lar: vila.casas[k] ?? null, trabalho, desarmado: sorte() >= M.armados, loja: lojas[trabalho?.tipo] ?? lojas.geral });
  }
  elencos.set(vila, lista);
  return lista;
}
// o que ele tem para trocar hoje. O que já se levou não volta indo e vindo: só no dia seguinte
function vendas(m, vila, q) {
  const dia = diaDe(m.tempo);
  const ja = m.vendas.get(q.lugar);
  if (ja?.dia === dia) return ja.ofertas;
  const daLoja = TROCAS.flatMap((t, k) => (t.loja === q.loja ? [k] : []));
  const dela = daLoja.filter((k) => !TROCAS[k].todoDia && !TROCAS[k].rara);
  const raras = daLoja.filter((k) => TROCAS[k].rara);
  const fixas = daLoja.filter((k) => TROCAS[k].todoDia);
  const ofertas = [];
  const vez = (t) => [t, TROCAS[t].rara || TROCAS[t].da[0] === 'nivel' || TROCAS[t].leva[0] === 'nivel' ? 1 : 3];
  for (let s = 0; dela.length && ofertas.length < (q.quantas ?? OFERTAS) - fixas.length - (raras.length ? 1 : 0); s++) {
    const [t] = dela.splice(Math.floor(m.terreno.sorte(vila.x + q.k, vila.z + dia, 3800 + s) * dela.length), 1);
    ofertas.push(vez(t));
  }
  ofertas.push(...fixas.map(vez));
  if (raras.length) ofertas.push(vez(raras[Math.floor(m.terreno.sorte(vila.x + q.k, vila.z + dia, 3790) * raras.length)]));
  m.vendas.set(q.lugar, { dia, ofertas });
  return ofertas;
}

// ---- os pontos da vila
const horaDe = (m) => m.tempo % DIA.total;
const horaDeDormir = (m, v) => horaDe(m) >= DIA.claro + DIA.entardecer + POVO.sono[0] + POVO.sono[1] * v.vez;
// o lugar de cada um em volta do fogo (ou da praça), num chão por onde se anda
const rodas = new WeakMap();
function noFogo(vila, v) {
  if (!rodas.has(vila)) {
    const perto = vila.caminhos.map(([x, z]) => ({ x: x + 0.5, z: z + 0.5 })).filter((p) => longe(p, vila) > 2.1);
    const beira = Math.min(...perto.map((p) => longe(p, vila))) + 1.2;
    rodas.set(vila, perto.filter((p) => longe(p, vila) <= beira).sort((a, b) => rumo(vila, a) - rumo(vila, b)));
  }
  const lugares = rodas.get(vila);
  return lugares[Math.floor((v.vez / v.de) * lugares.length)] ?? { x: vila.x, z: vila.z };
}
function posto(m, vila, v) {
  const l = vila.guardas;
  const turno = Math.floor((m.tempo + v.vez * 17) / POVO.turno);
  return l[(Math.floor((v.vez / v.de) * l.length) + turno) % l.length] ?? noFogo(vila, v);
}
// onde ele estaria a esta hora: é onde aparece
function ondeEsta(m, vila, q) {
  const jeito = jeitoDe(vila.id);
  if (jeito) return jeito.onde(m, vila, q);
  if (q.papel === 'guarda') return posto(m, vila, q);
  const fase = faseDe(m.tempo);
  if (fase === 'noite' && q.lar && horaDeDormir(m, q)) return q.lar;
  return fase === 'dia' && q.trabalho ? q.trabalho : noFogo(vila, q);
}

// ---- aparecem e somem com quem está perto; quem morreu só é substituído na hora dele
export function povoar(m, vila) {
  if (!povoDe(vila.id)) return;
  const jeito = jeitoDe(vila.id);
  if (jeito) for (const v of [...m.viajantes.values()]) if (v.vila === vila.id && jeito.some(m, v)) m.viajantes.delete(v.id);
  const aqui = new Set([...m.viajantes.values()].filter((v) => v.vila === vila.id).map((v) => v.lugar));
  for (const q of elenco(m, vila)) {
    if (aqui.has(q.lugar) || m.mortosDeVila.get(q.lugar) > m.tempo) continue;
    m.mortosDeVila.delete(q.lugar);
    const { x, z } = ondeEsta(m, vila, q);
    if (jeito && !jeito.aparece(m, vila, { x, z }, q, aqui.size > 0)) continue;
    const { armas, fortes } = TIPOS[q.tipo];
    const lista = fortes && diaDe(m.tempo) >= ARMA_FORTE ? fortes : armas;
    const v = criarViajante(m, q.tipo, x, z, { x, z }, null);
    const { tipo, qualArma, ...dele } = q;
    Object.assign(v, dele, { vila: vila.id, planta: vila, ...sortearPessoa(q.tipo, `${m.semente}|${q.lugar}`, { oficio: q.oficio, papel: q.papel, mora: true }), arma: lista[Math.floor(qualArma * lista.length)], fala: Math.floor(m.sorte() * 4), deve: dividas(m, vila.id) });
  }
  for (const v of m.viajantes.values()) if (v.vila === vila.id) v.ofertas = vendas(m, vila, v);
}
export function esvaziar(m, longeDe) {
  for (const v of [...m.viajantes.values()]) if (v.vila && longeDe(v.planta)) m.viajantes.delete(v.id);
}

// ---- apanhar e morrer (chamados por ../viajantes.js)
export function apanhouNaVila(m, v, quem) {
  if (v.faz?.t !== 'trabalhar') v.faz = null;
  if (!quem || quem.viajante || quem.golem || culpado(m, v.vila, quem.id)) return;
  v.susto = { id: quem.id, ate: m.tempo + 5 };
  dizer(m, v, 'susto', { j: quem.id });
}
export function morreuNaVila(m, v) {
  m.mortosDeVila.set(v.lugar, m.tempo + POVO.volta);
  const j = v.bateu && m.tempo - v.bateu.em < 20 && m.jogadores[v.bateu.j];
  if (j) matou(m, v.vila, j, ESTRAGO.morte);
}

// ---- o perigo
const ehPessoa = (o) => !o.viajante && !o.golem && !o.tipo;
function perigo(m, v) {
  const vale = (o) => lado(m, v, o) === 'ataca' && !o.dorme && !(o.paz > 0) && !(o.recua > 0);
  if ((m.passos + v.k) % 5) {
    const o = v.alvo && seres(m).find((q) => q.id === v.alvo);
    return o && vale(o) ? o : null;
  }
  const ve = v.faz?.t === 'descansar' ? POVO.ve.dorme : POVO.ve[v.papel];
  const perto = seres(m).filter(
    (o) =>
      longe(v, o) < ve && longe(o, v.planta) <= v.planta.raio + POVO.sai && !(v.larga?.id === o.id && v.larga.ate > m.tempo) &&
      vale(o) && (o.id === v.alvo || m.terreno.ve(v, o, m.tempo)),
  );
  return maisPerto(v, perto, ve);
}
function refugiar(m, v) {
  const casa = v.lar ?? noFogo(v.planta, v);
  return irPara(m, v, v.planta, casa.x, casa.z, V.vel.segue);
}
function enfrentar(m, v, o) {
  if (v.alvo !== o.id) dizer(m, v, v.desarmado ? 'susto' : 'alerta');
  const corre = v.desarmado || v.vida < V.vida[v.humor] * POVO.recua;
  Object.assign(v, { faz: null, alvo: o.id, hostil: !corre && ehPessoa(o), foge: corre });
  if (corre) {
    if (refugiar(m, v)) olhar(v, o);
    return;
  }
  brigar(m, v, o, v.papel === 'guarda' ? V.vel.caca : V.vel.segue);
  if (v.preso > 2.5) Object.assign(v, { larga: { id: o.id, ate: m.tempo + POVO.desiste }, alvo: null, hostil: false, preso: 0 });
}

// ---- a conta: o guarda (ou, sem nenhum de pé, qualquer um) vai até quem deve, sem sair da vila
const recebe = (m, v) => v.papel === 'guarda' || ![...m.viajantes.values()].some((o) => o.vila === v.vila && o.papel === 'guarda');
function cobrar(m, v, gente) {
  if (!v.deve) return false;
  const j = maisPerto(v, gente.filter((o) => v.deve[o.id] && !o.dorme), POVO.cobra.ve);
  if (!j || !recebe(m, v)) return false;
  v.faz = null;
  if (m.tempo >= (v.cobrou ?? 0)) {
    v.cobrou = m.tempo + POVO.cobra.cada;
    dizer(m, v, 'cobra', { j: j.id });
  }
  if (longe(v, j) < 1.9) {
    olhar(v, j);
    return true;
  }
  const { planta } = v;
  let onde = j;
  if (longe(j, planta) > planta.raio - 1) {
    // do lado de fora: espera por dentro do portão mais perto dele
    const portoes = planta.portoes.map((id) => m.terreno.peca(id)).filter(Boolean).map((p) => ({ x: p.x + 0.5, z: p.z + 0.5 }));
    const p = maisPerto(j, portoes, Infinity);
    if (p) {
      const a = rumo(p, planta);
      onde = { x: p.x + Math.cos(a) * 1.1, z: p.z + Math.sin(a) * 1.1 };
    }
  }
  if (irPara(m, v, planta, onde.x, onde.z, V.vel.passeio)) olhar(v, j);
  return true;
}

// o guarda não tira os olhos de quem é temido: anda atrás, sem encostar e sem sair da vila
function seguirTemido(m, v, gente) {
  if (v.papel !== 'guarda') return false;
  const j = maisPerto(v, gente.filter((o) => ehTemido(o) && longe(o, v.planta) < v.planta.raio - 1), FAMA.segue);
  if (!j || !m.terreno.ve(v, j, m.tempo)) return false;
  if (longe(v, j) < 3.4 || irPara(m, v, v.planta, j.x, j.z, V.vel.passeio)) olhar(v, j);
  return true;
}

// ---- a rotina
export const FAZERES = {
  trabalhar(m, v, f) {
    if (!irPara(m, v, v.planta, v.trabalho.x, v.trabalho.z, V.vel.passeio)) return;
    const p = m.terreno.peca(v.trabalho.peca);
    if (p) olhar(v, { x: p.x + 0.5, z: p.z + 0.5 });
    if (m.tempo < (f.bate ?? 0)) return;
    f.bate = m.tempo + entre(m, f.cada ?? [2, 4]);
    m.evento('trabalhou', v.x, v.z, { v: v.id });
  },
  passear(m, v, f) {
    if (irPara(m, v, v.planta, f.x, f.z, V.vel.passeio * 0.8)) f.ate = Math.min(f.ate, m.tempo + 3);
  },
  prosear(m, v, f) {
    const o = m.viajantes.get(f.com);
    if (!o || o.faz?.com !== v.id) return void (f.ate = 0);
    if (longe(v, o) > 1.6) {
      if (f.chama) irPara(m, v, v.planta, o.x, o.z, V.vel.passeio);
      return;
    }
    olhar(v, o);
    if (m.tempo < (f.fala ?? 0)) return;
    // um de cada vez
    f.fala = m.tempo + 7;
    o.faz.fala = m.tempo + 3.5;
    dizer(m, v, 'prosa');
  },
};
function escolher(m, v) {
  let s = m.sorte();
  let [t] = Object.entries(POVO.faz).find(([, [chance]]) => (s -= chance) < 0) ?? ['passear'];
  const livre = t === 'prosear' && maisPerto(v, [...m.viajantes.values()].filter((o) => o !== v && o.vila === v.vila && o.papel === 'morador' && o.faz?.t === 'passear'), 20);
  if ((t === 'prosear' && !livre) || (t === 'trabalhar' && (!v.trabalho || v.fez === t))) t = 'passear'; // do trabalho sai para dar uma volta
  v.fez = t;
  const [, de, ate] = POVO.faz[t];
  v.faz = { t, ate: m.tempo + entre(m, [de, ate]) };
  if (t === 'passear') {
    const [x, z] = v.planta.caminhos[Math.floor(m.sorte() * v.planta.caminhos.length)];
    Object.assign(v.faz, { x: x + 0.5, z: z + 0.5 });
  }
  if (t === 'prosear') {
    Object.assign(v.faz, { com: livre.id, chama: true });
    livre.faz = { t, com: v.id, ate: v.faz.ate, fala: v.faz.ate };
  }
}
function rotina(m, v) {
  const { planta } = v;
  if (jeitoDe(planta.id)?.rotina(m, v)) return;
  if (v.papel === 'guarda') {
    const p = posto(m, planta, v);
    if (irPara(m, v, planta, p.x, p.z, V.vel.passeio)) v.a = rumo(planta, v); // olhando para fora
    return;
  }
  const fase = faseDe(m.tempo);
  if (fase === 'dia') {
    if (!v.faz || !FAZERES[v.faz.t] || m.tempo > v.faz.ate) escolher(m, v);
    return FAZERES[v.faz.t](m, v, v.faz);
  }
  if (fase === 'noite' && v.lar && horaDeDormir(m, v)) {
    if (v.faz?.t !== 'descansar') v.faz = null;
    if (irPara(m, v, planta, v.lar.x, v.lar.z, V.vel.passeio)) v.faz ??= { t: 'descansar' };
    return;
  }
  v.faz = null;
  const p = noFogo(planta, v);
  if (!irPara(m, v, planta, p.x, p.z, V.vel.passeio)) return;
  olhar(v, planta);
  if (m.tempo < (v.prosa ??= m.tempo + entre(m, [4, 20]))) return;
  v.prosa = m.tempo + entre(m, [15, 40]);
  dizer(m, v, 'fogo');
}

// um passo da vida dele; ../viajantes.js já cuidou do golpe, do empurrão e do atordoamento
export function viverNaVila(m, v, gente) {
  if (v.abriu) fecharPorta(m, v);
  // travou de vez: recomeça do lugar dele, se ninguém estiver olhando
  if (v.preso > 8) {
    Object.assign(v, { preso: 0, passo: null, faz: null });
    if (!maisPerto(v, gente, 16)) Object.assign(v, (({ x, z }) => ({ x, z }))(ondeEsta(m, v.planta, v)));
  }
  const o = perigo(m, v);
  if (o) return enfrentar(m, v, o);
  Object.assign(v, { alvo: null, hostil: false, foge: false });
  v.vida = Math.min(V.vida[v.humor], v.vida + V.cura * PASSO);
  if (v.susto?.ate > m.tempo) {
    const j = m.jogadores[v.susto.id];
    if (v.desarmado) refugiar(m, v);
    else if (j) olhar(v, j);
    return;
  }
  if (cobrar(m, v, gente)) return;
  if (seguirTemido(m, v, gente)) return;
  if (v.faz?.t === 'descansar') return rotina(m, v);
  // alguém chegou perto: para um pouco, e enquanto conversam
  const j = maisPerto(v, gente, V.conversa + 1);
  if (j && v.conversa > m.tempo) return olhar(v, j);
  const junto = j && longe(v, j) < 2.4;
  v.parado = junto ? Math.min(POVO.paradinha * 2, (v.parado ?? 0) + PASSO) : Math.max(0, (v.parado ?? 0) - PASSO);
  if (junto && v.parado < POVO.paradinha) return olhar(v, j);
  rotina(m, v);
}
