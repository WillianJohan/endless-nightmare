// Quem ataca como e quando: a escolha entre os golpes de um bicho, a manobra antes do bote, o vaivém entre um golpe e outro e a vez de
// cada um quando são vários. Os golpes em si estão em ./monstroes.js e os números, em ./dados/ataques.js.
import { PASSO } from './dados/regras.js';
import { BICHOS } from './dados/bichos.js';
import { ATAQUES } from './dados/ataques.js';
import { andar, corajoso, rumar } from './andar.js';
import { avisar, caiEm, juntoDe, noEscuro } from './golpes.js';
import { vale } from './dificuldade.js';
import { ESPECIAIS } from './monstroes.js';

const NADA = [];
const LISTAS = { dia: {}, avesso: {} };
for (const [tipo, d] of Object.entries(BICHOS))
  for (const lado of ['dia', 'avesso']) {
    // o golpe próprio do monstrão vem na frente dos outros
    const proprio = d[lado].especial;
    LISTAS[lado][tipo] = [...(proprio ? [{ ...proprio, sempre: true }] : []), ...(ATAQUES[lado][tipo] ?? [])];
  }
export const golpesDe = (b) => LISTAS[b.virou ? 'avesso' : 'dia'][b.tipo] ?? NADA;

const MANOBRA = { lado: { dura: 0.35, vel: 6.5 }, recuo: { dura: 0.45, vel: 5 } };
const FOLGA = 0.4; // entre o golpe de um e o de outro na mesma pessoa
const HESITA = { chance: 0.35, de: 0.4, ate: 1.1 }; // de longe, às vezes estuda a pessoa antes de saltar
const CHEGA = 0.6; // chance de quem luta de longe chegar perto depois de um golpe da ficha
const dist = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
const naMira = (b, o) => Math.atan2(o.z - b.z, o.x - b.x);

// um golpe que cairia daqui a `em` segundos cabe, ou é junto demais com o de outro bicho na mesma pessoa?
export const naVez = (m, b, alvo, em) => {
  const u = caiEm(m, alvo.id);
  return !u || u.b === b.id || m.tempo + em - u.em >= FOLGA || Math.abs(u.em - m.tempo) > 3;
};

function peso(b, e, k, alvo) {
  let p = e.sempre ? 50 : 1;
  if (k === b.ultimo) p *= 0.2; // repetir o mesmo é raro
  if (!e.quando) return p;
  const vel = alvo.passoVel ?? 0;
  const foge = vel > 1.5 && b.antes !== undefined && dist(b, alvo) > b.antes + 0.02;
  const serve = e.quando === 'foge' ? foge : e.quando === 'parada' ? vel < 1 : b.vida < BICHOS[b.tipo][b.virou ? 'avesso' : 'dia'].vida / 2;
  return serve ? p * 2.2 : p;
}

function comecar(m, b, e, k, alvo) {
  // contra quem está na luz é preciso entrar primeiro
  if (noEscuro(m, b) && m.abrigado(alvo) && !m.terreno.luzForte(b.x, b.z, m.tempo)) return false;
  if (!m.terreno.ve(b, alvo, m.tempo) || !naVez(m, b, alvo, e.prepara ?? 0.5)) return false;
  const g = ESPECIAIS[e.jeito].pronto(m, b, e, alvo);
  if (!g) return false;
  b.ultimo = k;
  avisar(m, b, { ...g, e, especial: true, alvo: alvo.id });
  return true;
}
const descansar = (m, b, e, k) => ((b.descansos ??= [])[k] = m.tempo + e.cada / (b.virou ? vale(m).pressa : 1));

// Decide o ataque deste passo. `cabe`: o golpe da ficha já alcança. Devolve 'comum' (faça o da ficha), true (já começou, ou espera) ou
// false (chegue mais perto)
export function escolherAtaque(m, b, alvo, d, cabe) {
  const lista = golpesDe(b);
  if (b.espera > 0) return false;
  if (!lista.length) return cabe && 'comum';
  const opcoes = [];
  let soma = 0;
  lista.forEach((e, k) => {
    if (m.tempo < (b.descansos?.[k] ?? 0) || d < (e.de ?? 0) || d > Math.max(e.ate, e.de > 0 ? 0 : juntoDe(b) + 0.1)) return;
    const p = peso(b, e, k, alvo);
    soma += p;
    opcoes.push([k, p]);
  });
  b.antes = d;
  const pc = cabe ? (b.ultimo === -1 ? 0.6 : 1.2) : 0;
  if (!opcoes.length) return cabe && 'comum';
  if (!cabe && m.tempo < (b.pensa ?? 0)) return false;
  let s = m.sorte() * (soma + pc);
  const [k] = opcoes.find(([, p]) => (s -= p) < 0) ?? [-1];
  if (k < 0) return 'comum';
  const e = lista[k];
  // hesita: chega mais perto e decide de novo
  if (!cabe && !e.sempre && m.sorte() < HESITA.chance) {
    b.pensa = m.tempo + HESITA.de + m.sorte() * (HESITA.ate - HESITA.de);
    return false;
  }
  if (e.manobra) {
    descansar(m, b, e, k);
    b.manobra = { k, ate: m.tempo + MANOBRA[e.manobra].dura, lado: m.sorte() < 0.5 ? 1 : -1 };
    m.evento('ladeou', b.x, b.z, { b: b.id, em: MANOBRA[e.manobra].dura });
    return true;
  }
  if (comecar(m, b, e, k, alvo)) {
    descansar(m, b, e, k);
    return true;
  }
  return cabe && 'comum';
}

// deu o golpe da ficha: quem luta de longe às vezes resolve chegar perto, para usar o que só pega de perto
export function deuComum(m, b) {
  b.ultimo = -1;
  b.chega = m.sorte() < CHEGA;
}
export function distanciaBoa(m, b, quer, junto) {
  if (!b.chega || b.ultimo !== -1) return quer;
  const k = golpesDe(b).findIndex((e, i) => e.ate < quer && m.tempo + 1 > (b.descansos?.[i] ?? 0));
  const e = golpesDe(b)[k];
  return e ? Math.max(junto, (e.de + e.ate) / 2) : quer;
}

// o pulinho para o lado, ou para trás, que vem antes do bote. Devolve se este passo já foi dele
export function manobrar(m, b, alvo) {
  const s = b.manobra;
  if (!s) return false;
  const e = golpesDe(b)[s.k];
  // atordoado, espantado ou desvirado no meio: esquece
  if (!e?.manobra || m.tempo > s.ate + 0.15) {
    b.manobra = null;
    return false;
  }
  const rumo = naMira(b, alvo);
  if (m.tempo < s.ate - 1e-9) {
    andar(m, b, rumo + (e.manobra === 'recuo' ? Math.PI : s.lado * 1.75), MANOBRA[e.manobra].vel);
    b.a = naMira(b, alvo);
    return true;
  }
  b.manobra = null;
  return comecar(m, b, e, s.k, alvo);
}

// ---- entre um golpe e outro: fica, dá a volta ou se afasta um pouco, e de longe cada um vem por um lado
const lugarNoBando = (id) => {
  let n = 0;
  for (let i = 0; i < id.length; i++) n += id.charCodeAt(i);
  return (n % 3) - 1;
};
export function aproximar(m, b, f, alvo, d, quer) {
  const lado = lugarNoBando(b.id);
  if (golpesDe(b).length && lado && d > quer + 1.5 && !corajoso(b)) {
    const a = naMira(b, alvo) + Math.PI + lado * 1.1;
    const r = Math.min(3, d * 0.45);
    const [x, z] = [alvo.x + Math.cos(a) * r, alvo.z + Math.sin(a) * r];
    if (!m.terreno.luzForte(x, z, m.tempo, 0.5)) return rumar(m, b, x, z, f.vel);
  }
  return rumar(m, b, alvo.x, alvo.z, f.vel);
}
export function voltear(m, b, f, alvo, d, quer) {
  // os monstrões não largam a pessoa, e quem invadiu a luz tem pressa
  const saindo = b.volteio?.modo === 'afasta' && b.volteio.ate > m.tempo;
  if (!(b.espera > (saindo ? 0 : 0.35)) || d > quer + 2.5 || !golpesDe(b).length || (b.virou && BICHOS[b.tipo].diurno) || corajoso(b)) return false;
  if (!(b.volteio?.ate > m.tempo)) {
    const s = m.sorte();
    // tendo um bote de longe pronto, toma distância para ele mais vezes
    const e = golpesDe(b).find((o, k) => o.de > quer && m.tempo + b.espera >= (b.descansos?.[k] ?? 0));
    const modo = s < (e ? 0.45 : 0.2) ? 'afasta' : s < 0.7 ? 'roda' : 'fica';
    b.volteio = { ate: m.tempo + b.espera, modo, raio: modo === 'roda' ? quer + 0.8 : e ? e.de + 0.6 : quer + 1.2, lado: m.sorte() < 0.5 ? 1 : -1 };
  }
  const { modo, lado } = b.volteio;
  if (modo === 'fica') return false;
  const a = Math.atan2(b.z - alvo.z, b.x - alvo.x) + (modo === 'roda' ? lado * 0.6 : 0);
  const { raio } = b.volteio;
  const [x, z] = [alvo.x + Math.cos(a) * raio, alvo.z + Math.sin(a) * raio];
  if (Math.hypot(x - b.x, z - b.z) > f.vel * PASSO && !rumar(m, b, x, z, f.vel * (modo === 'roda' ? 0.75 : 0.9))) b.volteio.lado = -lado;
  b.a = naMira(b, alvo);
  return true;
}
