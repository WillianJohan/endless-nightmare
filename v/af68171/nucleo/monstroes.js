// Os monstrões da noite: o que cada monstrinho do dia vira no escuro. Quem vira, e a partir de quando, está em `noite` na ficha;
// aqui moram os golpes próprios (`especial` na ficha). O resto (medo da luz, perseguição, golpe comum) é o de todo mutante.
import { PASSO, diaDe } from './dados/regras.js';
import { BICHOS } from './dados/bichos.js';
import { naCaverna } from './cavernas.js';
import { andar, corajoso } from './andar.js';
import { aSalvo, avisar, juntoDe } from './golpes.js';
import { aldeiaEm } from './tregua.js';

const dist = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);

// os piores chegam aos poucos, e de cada grupo só um vira; os outros se escondem até de manhã
export function podeVirar(m, b) {
  const { de, um } = BICHOS[b.tipo].noite;
  if (diaDe(m.tempo) < de || naCaverna(b.z) || m.terreno.luzForte(b.x, b.z, m.tempo)) return false;
  // dentro da vila deles, duende não vira monstrão
  if (b.tipo === 'duende' && aldeiaEm(m, b)) return false;
  for (const o of m.bichos.values()) if (o !== b && o.virou && o.tipo === b.tipo && Math.hypot(o.cx - b.cx, o.cz - b.cz) < um) return false;
  return true;
}

// ---- os golpes. `pronto` monta o golpe (ou nada, se ali não cabe); `passo` roda depois do aviso e devolve true quando acabou
const naMira = (b, alvo) => Math.atan2(alvo.z - b.z, alvo.x - b.x);
function acertar(m, b, gente, dano, pega) {
  for (const j of gente) if (pega(j) && !aSalvo(m, b, j) && m.terreno.ve(b, j, m.tempo)) m.ferir(j, dano, 'bicho');
}

// o goblin: pancadas em seguida, avançando entre uma e outra. A direção trava pouco antes de cada uma
const serie = {
  pronto: (m, b, e, alvo) => ({ t: e.passos[0].prepara, a: naMira(b, alvo), k: 0, raio: e.passos[0].alcance }),
  antes(m, b, e, g, gente) {
    const alvo = g.k > 0 && g.t > e.trava && gente.find((j) => j.id === g.alvo);
    if (!alvo) return;
    g.a = b.a = naMira(b, alvo);
    if (dist(b, alvo) > juntoDe(b) + 0.1) andar(m, b, g.a, e.avanca);
  },
  passo(m, b, e, g, gente) {
    const p = e.passos[g.k];
    const ultimo = g.k === e.passos.length - 1;
    m.evento(ultimo ? 'pancada' : 'mordeu', b.x, b.z, { b: b.id });
    acertar(m, b, gente, p.dano, (j) => dist(j, b) <= p.alcance + 0.35 && Math.cos(naMira(b, j) - g.a) > 0.2);
    if (ultimo) return true;
    const q = e.passos[g.k + 1];
    avisar(m, b, { ...g, t: q.prepara, k: g.k + 1, raio: q.alcance });
    return false;
  },
};

// o ogro: pula e cai no lugar marcado
const salto = {
  pronto(m, b, e, alvo) {
    const { x, z } = alvo;
    const s = m.terreno;
    if (s.solido(x, z, BICHOS[b.tipo].raio, m.tempo)) return null;
    // sem coragem não passa por cima da luz
    if (!corajoso(b) && [0.25, 0.5, 0.75, 1].some((q) => s.luzForte(b.x + (x - b.x) * q, b.z + (z - b.z) * q, m.tempo, 0.35))) return null;
    return { t: e.prepara, a: naMira(b, alvo), x, z, marcas: [[x, z, e.raio]], cai: e.voo };
  },
  passo(m, b, e, g, gente) {
    if (!g.corre) {
      Object.assign(g, { corre: true, voo: e.voo, vel: dist(b, g) / e.voo });
      m.evento('saltou', b.x, b.z, { b: b.id, em: e.voo });
    }
    const falta = dist(b, g);
    if (falta > 0.05) {
      const passo = Math.min(falta, g.vel * PASSO);
      m.terreno.mover(b, ((g.x - b.x) / falta) * passo, ((g.z - b.z) / falta) * passo, BICHOS[b.tipo].raio, m.tempo, 'ar');
    }
    if ((g.voo -= PASSO) > 1e-9) return false;
    m.evento('pancada', b.x, b.z, { b: b.id });
    // só fere o que o chão marcou
    if (dist(b, g) < 0.8) acertar(m, b, gente, e.dano, (j) => dist(j, g) <= e.raio);
    return true;
  },
};

// o cogumelo: uma nuvem em cima de quem ele mira e outras em volta
const esporos = {
  pronto(m, b, e, alvo) {
    const base = m.sorte() * Math.PI * 2;
    const marcas = [[alvo.x, alvo.z, e.raio]];
    for (let k = 1; k < e.quantas; k++) {
      const a = base + ((k - 1) / (e.quantas - 1)) * Math.PI * 2;
      marcas.push([alvo.x + Math.cos(a) * e.volta, alvo.z + Math.sin(a) * e.volta, e.raio]);
    }
    return { t: e.prepara, a: naMira(b, alvo), marcas };
  },
  passo(m, b, e, g) {
    for (const [x, z, r] of g.marcas) m.pocas.push({ id: m.prox++, x, z, r, t: e.dura, tipo: 'esporo', dano: e.dano, forte: corajoso(b) });
    m.evento('esporou', b.x, b.z, { b: b.id });
    return true;
  },
};

// a mariposa: farpas em leque; dá para passar entre elas
const leque = {
  pronto: (m, b, e, alvo) => ({ t: e.prepara, a: naMira(b, alvo), raio: 3 }),
  passo(m, b, e, g) {
    for (let k = 0; k < e.quantas; k++) {
      const a = g.a + (k - (e.quantas - 1) / 2) * e.abre;
      m.tiros.push({ id: m.prox++, tipo: 'farpa', x: b.x, z: b.z, vx: Math.cos(a) * e.vel, vz: Math.sin(a) * e.vel, resta: e.longe, dano: e.dano, forte: corajoso(b) });
    }
    m.evento('cuspiu', b.x, b.z, { b: b.id });
    return true;
  },
};
// depois do esforço fica aberto: é a hora de bater
export function cansar(m, b, em) {
  b.atordoado = em;
  m.evento('cansou', b.x, b.z, { b: b.id, em });
}

const ESPECIAIS = { serie, salto, esporos, leque };

// começa o golpe próprio, se já descansou dele e a distância serve
export function tentarEspecial(m, b, f, alvo) {
  const e = f.especial;
  const d = dist(b, alvo);
  // contra quem está na luz é preciso entrar primeiro
  if (b.espera > 0 || m.tempo < (b.especialEm ?? 0) || d < (e.de ?? 0) || d > Math.max(e.ate, juntoDe(b) + 0.1)) return false;
  if ((m.abrigado(alvo) && !m.terreno.luzForte(b.x, b.z, m.tempo)) || !m.terreno.ve(b, alvo, m.tempo)) return false;
  const g = ESPECIAIS[e.jeito].pronto(m, b, e, alvo);
  if (!g) return false;
  b.especialEm = m.tempo + e.cada;
  avisar(m, b, { ...g, especial: true, alvo: alvo.id });
  return true;
}
// o tempo do golpe já andou neste passo
export function seguirEspecial(m, b, f, gente) {
  const e = f.especial;
  const g = b.golpe;
  const jeito = ESPECIAIS[e.jeito];
  if (g.t > 0) return jeito.antes?.(m, b, e, g, gente);
  if (!jeito.passo(m, b, e, g, gente)) return;
  b.golpe = null;
  b.espera = f.ritmo;
  if (e.cansa) cansar(m, b, e.cansa);
}
