// O jeito dos bichos do campo, do brejo e da água: a ave que corre no chão e só voa de susto, a toupeira que cava, o jacaré que
// espera na margem, o cardume que nada junto, a garça que procura onde pescar e a manada. Quem é o quê está na ficha (dados/bichos.js).
import { PASSO } from './dados/regras.js';
import { BICHOS } from './dados/bichos.js';
import { CADEIA, HUMOR } from './dados/cadeia.js';
import { andar, meioNoChao, passear, rumar } from './andar.js';
import { sentirSusto } from './caca.js';
import { mudarHumor } from './animo.js';

const dist = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
const deCasa = (b) => Math.hypot(b.cx - b.x, b.cz - b.z);
const subir = (b, ate, vel) => {
  const de = b.alt ?? 0;
  b.alt = de < ate ? Math.min(ate, de + vel * PASSO) : Math.max(ate, de - vel * PASSO);
};

// `revoa`: levanta voo de susto e, longe demais de casa, volta voando. Devolve se está no ar
const VOO = { dura: 1.6, longe: 16, perto: 10 };
export function revoar(m, b, f, perigo) {
  if (perigo) {
    sentirSusto(b);
    Object.assign(b, { faz: 'foge', t: VOO.dura, come: 0, caca: null });
    subir(b, 1, 2.4);
    andar(m, b, Math.atan2(b.z - perigo.z, b.x - perigo.x), f.vel);
    return true;
  }
  if (b.faz === 'foge') {
    subir(b, 1, 2);
    if ((b.t -= PASSO) > 0) {
      andar(m, b, b.a, f.vel * 0.8);
      return true;
    }
    Object.assign(b, { faz: 'para', t: 0 });
  }
  const falta = deCasa(b);
  if (!(b.alt > 0) && (falta < VOO.longe || b.caca)) return false;
  // só pousa onde cabe: a codorna não desce na água, nem ninguém dentro de uma árvore
  if (falta < VOO.perto && !m.terreno.solido(b.x, b.z, BICHOS[b.tipo].raio, m.tempo, meioNoChao(b))) {
    subir(b, 0, 1.6);
    return b.alt > 0;
  }
  subir(b, 1, 1.4);
  andar(m, b, falta > 1 ? Math.atan2(b.cz - b.z, b.cx - b.x) : b.a, f.vel * 0.7);
  return true;
}

// `cava`: some no buraco e sai noutro ponto do terreno dela. De susto leva um instante para cavar. Devolve se entrou
const COVA = { susto: 0.7, longe: 6, de: 2, ate: 7 };
export function cavar(m, b, perigo) {
  if (perigo) {
    if ((b.cavando = (b.cavando ?? 0) + PASSO) < COVA.susto) return false;
  } else {
    b.cavando = 0;
    b.cavaEm ??= m.tempo + 6 + m.sorte() * 8;
    if (m.tempo < b.cavaEm) return false;
  }
  b.cavaEm = null;
  for (let k = 0; k < 14; k++) {
    const a = m.sorte() * Math.PI * 2;
    const d = COVA.de + m.sorte() * (COVA.ate - COVA.de);
    const o = { x: b.cx + Math.cos(a) * d, z: b.cz + Math.sin(a) * d };
    if (m.terreno.solido(o.x, o.z, BICHOS[b.tipo].raio, m.tempo) || (perigo && dist(o, perigo) < COVA.longe)) continue;
    m.evento('entocou', b.x, b.z, { b: b.id });
    Object.assign(b, o, { entocado: (perigo ? 6 : 2) + m.sorte() * 4, sumido: true, cacado: null, faz: 'para', t: 1, cavando: 0 });
    return true;
  }
  return false;
}

// `embosca`: parado na margem, só com os olhos de fora, até alguém chegar perto
export function emboscar(m, b, f) {
  if (deCasa(b) > 0.5) return rumar(m, b, b.cx, b.cz, f.vel * 0.6);
  b.faz = 'para';
  b.pousa = 'embosca';
}

// `cardume`: um vai na frente e os outros o seguem, cada um no seu lugar
export function nadarJunto(m, b, f) {
  if (!(m.passos < b.olhaEm)) {
    b.olhaEm = m.passos + 12;
    b.frente = b.id;
    for (const o of m.bichos.values()) if (o.tipo === b.tipo && o.cx === b.cx && o.cz === b.cz && !o.morreu && o.id < b.frente) b.frente = o.id;
  }
  const g = m.bichos.get(b.frente);
  if (!g || g === b) return passear(m, b, f.vel * 1.4);
  const k = b.id.charCodeAt(b.id.length - 1) * 2.4;
  const [x, z] = [g.x + Math.cos(k) * 0.9, g.z + Math.sin(k) * 0.7];
  const d = Math.hypot(x - b.x, z - b.z);
  b.faz = 'para';
  if (d > 0.25) andar(m, b, Math.atan2(z - b.z, x - b.x), Math.min(f.vel, d * 1.5));
}

// `pesca`: na primeira vez, muda a casa para a beira d'água mais perto, se houver
export function acharBeira(m, b) {
  if (b.beira) return;
  b.beira = true;
  for (let r = 0; r < 26; r += 1.5)
    for (let k = 0; k < 16; k++) {
      const a = (k / 16) * Math.PI * 2;
      const [x, z] = [b.cx + Math.cos(a) * r, b.cz + Math.sin(a) * r];
      const fundo = m.terreno.margem(x, z);
      if (fundo > 0.004 || fundo < -0.02 || m.terreno.temPiso(x, z)) continue;
      Object.assign(b, { cx: x, cz: z });
      return;
    }
}

// a manada: um que se assusta leva os outros; um que apanha tem quem o defenda
const MANADA = 12;
const daManada = function* (m, b) {
  for (const o of m.bichos.values()) if (o !== b && o.tipo === b.tipo && !o.virou && !o.sumido && !o.morreu && dist(o, b) < MANADA) yield o;
};
export function estourar(m, b, perigo) {
  if (!CADEIA[b.tipo]?.manada || b.faz === 'foge') return;
  for (const o of daManada(m, b)) {
    if (o.faz === 'foge' || o.susto?.ate > m.tempo) continue;
    o.susto = { x: perigo.x, z: perigo.z, ate: m.tempo + 2.5 };
    mudarHumor(o, HUMOR.susto);
  }
}
export function defender(m, b, j) {
  if (!j || b.virou || !CADEIA[b.tipo]?.manada || BICHOS[b.tipo].dia.foge) return;
  for (const o of daManada(m, b)) Object.assign(o, { alvo: j.id, bravo: Math.max(o.bravo ?? 0, 8), come: 0 });
}
