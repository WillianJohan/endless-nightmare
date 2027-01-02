// Os monstrinhos do dia: o goblin que ataca em bando, o duende que rouba da bolsa, o cogumelinho disfarçado e as fadas. O ogro não
// está aqui: ele briga como qualquer bicho, só pela ficha. No escuro cada um vira monstrão
// (monstroes.js) ou se recolhe.
import { vidaMaxDe } from './nivel.js';
import { CHUNK, PASSO, ehNoite } from './dados/regras.js';
import { BICHOS } from './dados/bichos.js';
import { MONSTRINHOS } from './dados/monstrinhos.js';
import { ITENS } from './dados/itens.js';
import { naCaverna } from './cavernas.js';
import { chaveDe } from './terreno.js';
import { novo } from './bolsa.js';
import { avisar } from './golpes.js';
import { anotarRoubo } from './roubos.js';
import { podeVirar } from './monstroes.js';
import { emTregua } from './tregua.js';
import { andar, fugir, maisPerto, mancar, passear, rumar } from './andar.js';

const dist = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);

// no escuro, quem não vira fica escondido; de manhã voltam quando não há ninguém olhando. Devolve se está recolhido
export function recolhido(m, b) {
  if (ehNoite(m.tempo) || naCaverna(b.z)) {
    if (b.virou || (!b.tocaia && !b.sumido && podeVirar(m, b))) return false;
    if (b.tocaia) b.morreu = true;
    else if (!b.sumido) {
      Object.assign(b, { sumido: true, golpe: null, emp: null, alvo: null, bravo: 0, guia: null, vira: 0 });
      m.evento('sumiu', b.x, b.z, { b: b.id });
    }
    return true;
  }
  if (!b.sumido || b.entocado > 0) return false;
  if (m.vivos.some((j) => dist(j, b) < MONSTRINHOS.some)) return true;
  b.sumido = false;
  return false;
}

// ---- o que cada um decide no passo. Devolvem se já decidiram; se não, segue o jeito comum da ficha
function goblin(m, b, f, gente) {
  if (b.golpe) return false;
  const { bando, covarde } = MONSTRINHOS.goblin;
  for (const o of m.bichos.values()) if (o !== b && o.tipo === 'goblin' && !o.sumido && !o.morreu && dist(o, b) < bando) return false;
  // o último do bando perde a coragem
  const j = maisPerto(b, gente, covarde);
  if (!j) return false;
  fugir(m, b, Math.atan2(b.z - j.z, b.x - j.x), mancar(m, b, f.vel * 0.85));
  return true;
}

export const temNaBolsa = (j) => !j.viajante && !j.dorme && !(j.paz > 0) && j.bolsa.some(Boolean);
function furtar(m, b, j) {
  const cheios = j.bolsa.flatMap((e, k) => (e ? [k] : []));
  const k = cheios[Math.floor(m.sorte() * cheios.length)];
  const e = j.bolsa[k];
  const n = Math.min(e.n, ITENS[e.i].pilha, MONSTRINHOS.duende.leva);
  b.leva = { ...e, n };
  e.n -= n;
  if (!e.n) j.bolsa[k] = null;
  j.v++;
  anotarRoubo(m, b, j);
  m.evento('roubou', b.x, b.z, { b: b.id, j: j.id, i: b.leva.i, n });
}
// Antes do bote ele dá voltas em quem quer roubar, na ponta do pé; encarado, para e disfarça, e a volta demora mais.
// Devolve se ainda está rondando
function espreitar(m, b, f, j) {
  const c = MONSTRINHOS.duende.espreita;
  if (b.rodeia === undefined || b.rodeia === null) {
    if (dist(j, b) > c.raio + 0.6) {
      rumar(m, b, j.x, j.z, f.furtivo);
      return true;
    }
    b.rodeia = c.dura[0] + m.sorte() * (c.dura[1] - c.dura[0]);
    b.gira = m.sorte() < 0.5 ? 1 : -1;
    m.evento('espreitou', b.x, b.z, { b: b.id, j: j.id, n: Math.floor(m.sorte() * c.falas.length) });
  }
  if (b.rodeia <= 0) return false;
  b.est = 'espreita';
  const a = Math.atan2(b.z - j.z, b.x - j.x);
  const encarado = Math.cos((j.a ?? 0) - a) > c.encara;
  b.rodeia -= PASSO * (encarado ? c.disfarca : 1);
  if (encarado) b.a = a;
  else if (!rumar(m, b, j.x + Math.cos(a + b.gira * 0.6) * c.raio, j.z + Math.sin(a + b.gira * 0.6) * c.raio, f.furtivo * c.passo)) b.gira = -b.gira;
  return true;
}
function duende(m, b, f, gente) {
  const c = MONSTRINHOS.duende;
  b.est = undefined;
  if (b.golpe) {
    if ((b.golpe.t -= PASSO) > 0) return true;
    const j = m.vivos.find((o) => o.id === b.golpe.alvo);
    b.golpe = null;
    b.rodeia = null;
    b.espera = c.desanima;
    b.faz = 'foge';
    b.folego = f.folego;
    b.cansado = 0;
    // quem saiu de perto ou estava no meio do dash guarda o que é seu
    if (j && dist(j, b) <= c.alcanca && !(j.invencivel > 0) && temNaBolsa(j) && !emTregua(m, b, j) && m.terreno.ve(b, j, m.tempo)) furtar(m, b, j);
    else m.evento('escapou', b.x, b.z, { b: b.id });
    return true;
  }
  // com o roubo na mão, assustado ou sem ter quem roubar, foge como qualquer presa
  const j = b.leva || b.espera > 0 || b.bravo > 0 ? null : maisPerto(b, gente.filter((o) => temNaBolsa(o) && !emTregua(m, b, o)), f.ve);
  if (!j) {
    b.rodeia = null;
    return false;
  }
  if (espreitar(m, b, f, j)) return true;
  if (dist(j, b) > c.bote) rumar(m, b, j.x, j.z, f.furtivo);
  else avisar(m, b, { t: f.prepara, a: Math.atan2(j.z - b.z, j.x - b.x), alvo: j.id });
  return true;
}

function cogumelinho(m, b, f, gente) {
  const c = MONSTRINHOS.cogumelinho;
  const perto = maisPerto(b, gente, f.desiste);
  if (b.corre > 0) {
    b.corre -= PASSO;
    if (perto) fugir(m, b, Math.atan2(b.z - perto.z, b.x - perto.x), f.vel);
    else b.corre = 0;
    return true;
  }
  if (!b.acordado) {
    b.est = 'disfarce';
    b.faz = 'para';
    if (!(b.bravo > 0) && !(perto && dist(perto, b) < f.ve)) return true;
    Object.assign(b, { acordado: true, est: undefined, botes: 0, espera: c.acorda, bravo: 8, alvo: b.bravo > 0 ? b.alvo : perto.id });
    m.evento('brotou', b.x, b.z, { b: b.id });
    return true;
  }
  if (b.golpe) {
    b.deu = true;
    return false;
  }
  if (b.deu) {
    b.deu = false;
    b.botes++;
  }
  if (perto && b.botes < c.botes) return false;
  // já se divertiu: corre e se planta de novo onde parar
  Object.assign(b, { acordado: false, corre: c.corre, bravo: 0, alvo: null });
  return true;
}
export const JEITO = { goblin, duende, cogumelinho };

// ---- as fadas. A boa cura ou leva a um presente; a torta leva a uma emboscada. Feito isso, só voltam no dia seguinte
function lugarBom(m, b) {
  const c = MONSTRINHOS.fada;
  const t = m.terreno;
  for (let k = 0; k < 24; k++) {
    const a = m.sorte() * Math.PI * 2;
    const d = c.longe[0] + m.sorte() * (c.longe[1] - c.longe[0]);
    const x = b.x + Math.cos(a) * d;
    const z = b.z + Math.sin(a) * d;
    if (!t.chunks.has(chaveDe(x, z)) || Math.hypot(x, z) < c.comeco || t.solido(x, z, 0.6, m.tempo) || t.pecaPerto(Math.floor(x), Math.floor(z), c.casa)) continue;
    // quem vai atrás está a pé: nada de atravessar lago
    if ([0.2, 0.4, 0.6, 0.8, 1].some((q) => t.naAgua(b.x + (x - b.x) * q, b.z + (z - b.z) * q))) continue;
    return { x, z };
  }
  return null;
}
function partir(m, b, evento, j) {
  m.evento(evento, b.x, b.z, { b: b.id, j: j?.id });
  b.morreu = true;
}
function presentear(m, b, j) {
  const lista = [...MONSTRINHOS.fada.presentes];
  for (let k = 0; k < 2; k++) {
    const [[i, n]] = lista.splice(Math.floor(m.sorte() * lista.length), 1);
    m.largar(novo(i, n), b.x, b.z, 0.7);
  }
  partir(m, b, 'fadaDeu', j);
}
function emboscar(m, b, j) {
  let vieram = 0;
  const base = m.sorte() * Math.PI * 2;
  for (let k = 0; k < 16 && vieram < 2; k++) {
    const a = base + k * 2.4;
    const x = j.x + Math.cos(a) * MONSTRINHOS.fada.emboscada;
    const z = j.z + Math.sin(a) * MONSTRINHOS.fada.emboscada;
    const casa = chaveDe(x, z);
    if (!m.terreno.chunks.has(casa) || m.terreno.coberto(x, z) || m.terreno.solido(x, z, BICHOS.goblin.raio, m.tempo)) continue;
    const id = `e${m.prox++}`;
    // `tocaia`: não é morador de lugar nenhum, então não se guarda nem volta
    m.bichos.set(id, {
      id, area: 'tocaia', tipo: 'goblin', casa, cx: x, cz: z, x, z, a: a + Math.PI, virou: false, vida: BICHOS.goblin.dia.vida,
      faz: 'para', t: 1, espera: 1, alvo: j.id, bravo: 12, tocaia: true,
    });
    m.evento('apareceu', x, z, { b: id });
    vieram++;
  }
  partir(m, b, 'fadaRiu', j);
}
export function fada(m, b) {
  const c = MONSTRINHOS.fada;
  const f = BICHOS[b.tipo].dia;
  if (!m.vivos.some((j) => Math.abs(j.x - b.x) < CHUNK && Math.abs(j.z - b.z) < CHUNK)) return;
  const torta = b.tipo === 'fadaTorta';
  const ir = (o, vel) => andar(m, b, Math.atan2(o.z - b.z, o.x - b.x), Math.min(vel, dist(o, b) / PASSO));
  if (!b.guia) {
    const j = maisPerto(b, m.vivos.filter((o) => !(o.paz > 0)), c.ve);
    if (!j) return passear(m, b, f.vel);
    if (!torta && j.vida < c.ferido) {
      if (dist(j, b) > 1.2) return void ir(j, f.vel);
      j.vida = Math.min(vidaMaxDe(j), j.vida + c.cura);
      j.v++;
      return partir(m, b, 'fadaCurou', j);
    }
    if (m.passos < (b.procuraEm ?? 0)) return passear(m, b, f.vel);
    b.procuraEm = m.passos + 40;
    const lugar = lugarBom(m, b);
    if (!lugar) return passear(m, b, f.vel);
    b.guia = { j: j.id, ...lugar, ate: m.tempo + c.paciencia };
    m.evento('fadaChamou', b.x, b.z, { b: b.id, j: j.id });
  }
  const j = m.vivos.find((o) => o.id === b.guia.j);
  if (!j || m.tempo > b.guia.ate) {
    // cansou de esperar: larga mão, e só tenta de novo daqui a pouco
    b.guia = null;
    b.procuraEm = m.passos + 400;
    return;
  }
  if (dist(b, b.guia) > 0.3) {
    if (dist(j, b) < c.perto) ir(b.guia, f.vel);
    else b.a = Math.atan2(j.z - b.z, j.x - b.x);
  } else if (dist(j, b) < c.chega) (torta ? emboscar : presentear)(m, b, j);
}
