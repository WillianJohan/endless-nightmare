// Os monstrões da noite: quem vira no escuro, e a partir de quando (`noite` na ficha). E os golpes que não são a mordida de sempre: os
// próprios deles (`especial` na ficha) e os dos outros bichos (dados/ataques.js). Quem escolhe qual usar é ./ataques.js.
import { PASSO, diaDe } from './dados/regras.js';
import { BICHOS } from './dados/bichos.js';
import { forcaDe, vale } from './dificuldade.js';
import { naCaverna } from './cavernas.js';
import { andar, corajoso, meioDe } from './andar.js';
import { PECAS } from './dados/itens.js';
import { avisar, fichaDe, juntoDe, noEscuro, resguardado } from './golpes.js';
import { aldeiaEm } from './tregua.js';

const dist = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);

// os piores chegam aos poucos, e de cada grupo só um vira; os outros se escondem até de manhã
export function podeVirar(m, b) {
  const { de, um } = BICHOS[b.tipo].noite;
  if (diaDe(m.tempo) < Math.max(2, de - vale(m).adianta) || naCaverna(b.z) || m.terreno.luzForte(b.x, b.z, m.tempo)) return false;
  // dentro da vila deles, duende não vira monstrão
  if (b.tipo === 'duende' && aldeiaEm(m, b)) return false;
  for (const o of m.bichos.values()) if (o !== b && o.virou && o.tipo === b.tipo && Math.hypot(o.cx - b.cx, o.cz - b.cz) < um) return false;
  return true;
}

// ---- os golpes. `pronto` monta o golpe (ou nada, se ali não cabe); `passo` roda depois do aviso e devolve true quando acabou
const danoDe = (b, e) => e.dano ?? Math.round(fichaDe(b).dano * (e.vezes ?? 1));
const naMira = (b, alvo) => Math.atan2(alvo.z - b.z, alvo.x - b.x);
function acertar(m, b, gente, dano, pega) {
  for (const j of gente) if (pega(j) && !resguardado(m, b, j) && m.terreno.ve(b, j, m.tempo)) m.ferir(j, dano, 'bicho', false, b);
}

// O que segura o dash e o pulo no caminho até `x, z`: a luz, para quem não tem coragem, e construção, até para quem voa
const luzBarra = (m, b, x, z) => noEscuro(m, b) && !corajoso(b) && !!m.terreno.luzForte(x, z, m.tempo, 0.35);
function obraBarra(m, b, x, z) {
  const alta = m.terreno.barreira(b.x, b.z, x, z, m.tempo)?.o;
  if (PECAS[alta?.tipo]) return true;
  // a cerca é baixa, mas também segura
  const n = Math.ceil(Math.hypot(x - b.x, z - b.z) / 0.4);
  for (let k = 1; k <= n; k++) {
    const p = m.terreno.celas.get(`${Math.floor(b.x + ((x - b.x) * k) / n)},${Math.floor(b.z + ((z - b.z) * k) / n)}`);
    if (p && !PECAS[p.tipo].passa && !p.aberto) return true;
  }
  return false;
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

// pula e cai no lugar marcado
const salto = {
  pronto(m, b, e, alvo) {
    const { x, z } = alvo;
    if (m.terreno.solido(x, z, BICHOS[b.tipo].raio, m.tempo, meioDe(b)) || obraBarra(m, b, x, z)) return null;
    // sem coragem não passa por cima da luz
    if ([0.25, 0.5, 0.75, 1].some((q) => luzBarra(m, b, b.x + (x - b.x) * q, b.z + (z - b.z) * q))) return null;
    return { t: e.prepara, a: naMira(b, alvo), x, z, marcas: [[x, z, e.raio]], cai: e.voo, gesto: 'salto' };
  },
  passo(m, b, e, g, gente) {
    if (!g.corre) {
      Object.assign(g, { corre: true, voo: e.voo, vel: dist(b, g) / e.voo });
      m.evento('saltou', b.x, b.z, { b: b.id, em: e.voo });
    }
    const falta = dist(b, g);
    if (falta > 0.05) {
      const passo = Math.min(falta, g.vel * PASSO);
      const [dx, dz] = [((g.x - b.x) / falta) * passo, ((g.z - b.z) / falta) * passo];
      // acenderam uma luz ou ergueram uma parede no caminho: cai antes dela
      if (!luzBarra(m, b, b.x + dx, b.z + dz) && !obraBarra(m, b, b.x + dx, b.z + dz)) m.terreno.mover(b, dx, dz, BICHOS[b.tipo].raio, m.tempo, 'ar');
    }
    if ((g.voo -= PASSO) > 1e-9) return false;
    m.evento(e.raio >= 2 ? 'pancada' : 'pousou', b.x, b.z, { b: b.id, r: e.raio });
    // só fere o que o chão marcou
    if (dist(b, g) < 0.8) acertar(m, b, gente, danoDe(b, e), (j) => dist(j, g) <= e.raio);
    return true;
  },
};

// dispara em linha reta pela faixa que o chão mostrou, e freia. Fere cada pessoa uma vez
const LARGURA = 0.9;
const arranque = {
  pronto(m, b, e, alvo) {
    const a = naMira(b, alvo);
    return { t: e.prepara, a, gesto: 'dash', faixa: [a, e.longe] };
  },
  passo(m, b, e, g, gente) {
    if (!g.corre) {
      Object.assign(g, { corre: e.longe, pegou: [] });
      m.evento('disparou', b.x, b.z, { b: b.id, em: (2 * e.longe) / (e.vel * (1 + e.freia)) });
    }
    const vel = e.vel * (e.freia + (1 - e.freia) * (g.corre / e.longe));
    const [x, z] = [b.x + Math.cos(g.a) * vel * PASSO, b.z + Math.sin(g.a) * vel * PASSO];
    const foi = !luzBarra(m, b, x, z) && !obraBarra(m, b, x, z) && andar(m, b, g.a, vel);
    g.corre -= vel * PASSO;
    acertar(m, b, gente, danoDe(b, e), (j) => dist(j, b) < LARGURA && !g.pegou.includes(j.id) && !!g.pegou.push(j.id));
    return !foi || g.corre <= 0.05;
  },
};

// roda no lugar e bate em quem estiver em volta
const giro = {
  pronto: (m, b, e, alvo) => ({ t: e.prepara, a: naMira(b, alvo), raio: e.raio, marcas: [[b.x, b.z, e.raio]], gesto: 'giro' }),
  passo(m, b, e, g, gente) {
    m.evento('girou', b.x, b.z, { b: b.id, r: e.raio });
    // onde o chão marcou, mesmo que um golpe o tenha empurrado
    const [[x, z]] = g.marcas;
    acertar(m, b, gente, danoDe(b, e), (j) => dist(j, { x, z }) <= e.raio);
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
    for (const [x, z, r] of g.marcas) m.pocas.push({ id: m.prox++, x, z, r, t: e.dura, tipo: 'esporo', dano: e.dano * forcaDe(m, b), forte: corajoso(b), b: b.id });
    m.evento('esporou', b.x, b.z, { b: b.id });
    return true;
  },
};

// farpas (ou o `tiro` do golpe) em leque; dá para passar entre elas
const leque = {
  pronto: (m, b, e, alvo) => ({ t: e.prepara, a: naMira(b, alvo), raio: 3, gesto: 'leque' }),
  passo(m, b, e, g) {
    for (let k = 0; k < e.quantas; k++) {
      const a = g.a + (k - (e.quantas - 1) / 2) * e.abre;
      m.tiros.push({ id: m.prox++, tipo: e.tiro ?? 'farpa', x: b.x, z: b.z, vx: Math.cos(a) * e.vel, vz: Math.sin(a) * e.vel, resta: e.longe, dano: danoDe(b, e), forte: corajoso(b), b: b.id });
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

export const ESPECIAIS = { serie, salto, esporos, leque, dash: arranque, giro };

// o tempo do golpe já andou neste passo
export function seguirEspecial(m, b, f, gente) {
  const g = b.golpe;
  const { e } = g;
  const jeito = ESPECIAIS[e.jeito];
  if (g.t > 0) return jeito.antes?.(m, b, e, g, gente);
  if (!jeito.passo(m, b, e, g, gente)) return;
  b.golpe = null;
  b.espera = e.sempre ? f.ritmo : Math.max(f.ritmo - e.prepara, e.cansa ?? 0);
  if (e.cansa) cansar(m, b, e.cansa);
}
