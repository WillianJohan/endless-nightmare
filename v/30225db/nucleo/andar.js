// Os passos de um bicho: andar num rumo, ir até um ponto contornando o que trava, passear em volta de casa.
import { FUGA, GENTE, PASSO } from './dados/regras.js';
import { LENTO } from './dados/combate.js';
import { PERNA_MAX } from './dados/dificuldade.js';
import { vale } from './dificuldade.js';
import { BICHOS } from './dados/bichos.js';

export const daAgua = (b) => !!BICHOS[b.tipo].agua;
// `anfibio`: vive na margem e passa da terra para a água; `revoa`: no ar, passa por cima de tudo
export const meioNoChao = (b) => (daAgua(b) ? 'agua' : BICHOS[b.tipo].voa ? 'ar' : BICHOS[b.tipo].anfibio ? 'margem' : 'terra');
export const meioDe = (b) => (BICHOS[b.tipo].revoa && !b.virou && b.alt > 0.3 ? 'ar' : meioNoChao(b));
// o guardião não tem medo de luz nenhuma
export const corajoso = (b) => b.invade > 0 || !!BICHOS[b.tipo].semMedo;

export const maisPerto = (b, gente, ate) => {
  let alvo = null;
  let d = ate;
  for (const j of gente) {
    const q = Math.hypot(j.x - b.x, j.z - b.z);
    if (q < d) {
      d = q;
      alvo = j;
    }
  }
  return alvo;
};

// anda no rumo; bicho do avesso para na borda da luz
export function andar(m, b, ang, vel, podeLuz = false) {
  // caçando no escuro ele aperta o passo, mas quem corre sempre foge; o dash e a investida ficam como o chão avisou
  if (b.virou && b.alvo && !b.golpe && !b.manobra && !(b.recua > 0)) vel = Math.max(vel, Math.min(vel * vale(m).perna, GENTE.corre * PERNA_MAX));
  if (b.lento > m.tempo) vel *= LENTO;
  const ax = b.x;
  const az = b.z;
  const foi = m.terreno.mover(b, Math.cos(ang) * vel * PASSO, Math.sin(ang) * vel * PASSO, BICHOS[b.tipo].raio, m.tempo, meioDe(b));
  if (b.virou && !podeLuz && !corajoso(b) && m.terreno.luzForte(b.x, b.z, m.tempo, 0.35)) {
    b.x = ax;
    b.z = az;
    b.a = ang;
    return false;
  }
  // o caranguejo anda de lado: a frente dele não é para onde vai
  b.a = BICHOS[b.tipo].deLado && !b.golpe ? ang + Math.PI / 2 : ang;
  b.anda = 0.15;
  return foi && Math.hypot(b.x - ax, b.z - az) > vel * PASSO * 0.3;
}
// vai na direção e, se travar, contorna por um lado durante um tempo
export function rumar(m, b, x, z, vel) {
  const reto = Math.atan2(z - b.z, x - b.x);
  if (b.desvia > 0) b.desvia -= PASSO;
  const foi = andar(m, b, reto + (b.desvia > 0 ? b.lado * 1.3 : 0), vel);
  if (!foi) {
    b.preso = (b.preso ?? 0) + PASSO;
    if (!(b.desvia > 0)) {
      b.lado = m.sorte() < 0.5 ? 1 : -1;
      b.desvia = 0.7;
    } else b.lado = -b.lado;
  } else b.preso = Math.max(0, (b.preso ?? 0) - PASSO * 0.5);
  return foi;
}
// a velocidade de quem corre de gente: ferido, cansa depois de um tanto e dá para alcançar
export function mancar(m, b, vel) {
  if (b.vida >= BICHOS[b.tipo].dia.vida) return vel;
  if (!(m.tempo - b.fugiuEm <= FUGA.descansa)) b.fugiu = 0;
  b.fugiuEm = m.tempo;
  if (b.fugiu >= FUGA.longe) return Math.min(vel, FUGA.vel);
  b.fugiu += vel * PASSO;
  return vel;
}
// corre no rumo e, se travar, tenta um lado
export function fugir(m, b, rumo, vel) {
  if (b.desvia > 0) b.desvia -= PASSO;
  if (andar(m, b, rumo + (b.desvia > 0 ? b.lado * 1.4 : 0), vel)) return;
  b.lado = m.sorte() < 0.5 ? 1 : -1;
  b.desvia = 0.5;
}
export function passear(m, b, vel) {
  b.t -= PASSO;
  if (b.faz === 'vai') {
    if (Math.hypot(b.tx - b.x, b.tz - b.z) < 0.4 || b.t < 0 || !andar(m, b, Math.atan2(b.tz - b.z, b.tx - b.x), vel * 0.35)) {
      b.faz = 'para';
      b.t = (1.5 + m.sorte() * 4) * (BICHOS[b.tipo].dia.calmo ?? 1);
    }
  } else if (b.t < 0) {
    const ang = m.sorte() * Math.PI * 2;
    const d = 1 + m.sorte() * 6;
    b.tx = b.cx + Math.cos(ang) * d;
    b.tz = b.cz + Math.sin(ang) * d;
    b.faz = 'vai';
    b.t = 8;
  }
}
