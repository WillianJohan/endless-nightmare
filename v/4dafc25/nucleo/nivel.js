// O nível de cada pessoa: um saldo só, que as bolinhas enchem e que se gasta evoluindo ou pagando. Não existe dinheiro no jogo: quem for
// cobrar ou pagar alguma coisa em nível usa `podePagar`, `cobrar` e `receber`, e mais nada mexe em `j.nivel`. Números em dados/nivel.js.
import { GENTE, PASSO } from './dados/regras.js';
import { ESTAMINA } from './dados/combate.js';
import { BICHOS } from './dados/bichos.js';
import { BOLINHAS, EVOLUCOES, NIVEL, PONTOS } from './dados/nivel.js';

// ---- o que cada evolução vale. `j` pode ser viajante ou personagem antigo, sem evolução nenhuma
export const degrau = (j, qual) => j.evolui?.[qual] ?? 0;
export const vidaMaxDe = (j) => GENTE.vida + EVOLUCOES.vida.soma * degrau(j, 'vida');
export const passoDe = (j) => 1 + EVOLUCOES.velocidade.soma * degrau(j, 'velocidade');
export const golpesDe = (j) => 1 + EVOLUCOES.ataque.soma * degrau(j, 'ataque');
export const fomeMaxDe = (j) => GENTE.fome + EVOLUCOES.estamina.soma * degrau(j, 'estamina');
const estaminaDe = (j) => ESTAMINA.max + EVOLUCOES.estamina.soma * degrau(j, 'estamina');

// ---- o saldo
export const pede = (nivel) => Math.min(NIVEL.teto, NIVEL.base + NIVEL.cresce * nivel);
// os níveis que já viraram evolução: o degrau k custou k
export const investidoDe = (j) => Object.keys(EVOLUCOES).reduce((s, e) => s + (degrau(j, e) * (degrau(j, e) + 1)) / 2, 0);
// quantos pontos faltam encher agora, para esta pessoa
export const pedeDe = (j) => pede(j.nivel + Math.floor(investidoDe(j) * NIVEL.investido));
export const semNivel = () => ({ nivel: 0, pontos: 0, evolui: Object.fromEntries(Object.keys(EVOLUCOES).map((e) => [e, 0])) });
// mundo antigo não tem os campos: começa do zero
export function prontoParaEvoluir(j) {
  const zero = semNivel();
  j.nivel ??= zero.nivel;
  j.pontos ??= zero.pontos;
  j.evolui = { ...zero.evolui, ...j.evolui };
  // o máximo sai sempre das evoluções: no mundo de quando se começava com mais, o que passa dele é cortado
  j.fomeMax = fomeMaxDe(j);
  j.fome = Math.min(j.fomeMax, j.fome);
  j.vida = Math.min(vidaMaxDe(j), j.vida);
}
// a morte leva o nível e tudo o que foi evoluído
export function zerarNivel(j) {
  Object.assign(j, semNivel(), { estaminaMax: ESTAMINA.max, estamina: Math.min(j.estamina ?? ESTAMINA.max, ESTAMINA.max), fomeMax: GENTE.fome, fome: Math.min(j.fome, GENTE.fome) });
  j.v++;
}

// muda o saldo (e, ao evoluir, o que já foi investido) sem mexer na parte da barra que já estava cheia
function mudar(j, nivel, evolui = j.evolui) {
  const parte = j.pontos / pedeDe(j);
  Object.assign(j, { nivel, evolui });
  j.pontos = Math.min(pedeDe(j) - 1, Math.floor(parte * pedeDe(j) + 1e-9));
  j.v++;
}
const inteiro = (n) => Number.isInteger(n) && n > 0;
export const podePagar = (j, n) => inteiro(n) && j.nivel >= n;
// tira `n` níveis, ou devolve false sem mexer em nada
export function cobrar(j, n) {
  if (!podePagar(j, n)) return false;
  mudar(j, j.nivel - n);
  return true;
}
// a pessoa ganha `n` níveis de uma vez (venda, recompensa)
export function receber(m, j, n) {
  if (!inteiro(n)) return false;
  mudar(j, Math.min(NIVEL.max, j.nivel + n));
  m.evento('subiuNivel', j.x, j.z, { j: j.id, n: j.nivel });
  return true;
}
// pontos de bolinha
export function ganharPontos(m, j, n) {
  const era = j.nivel;
  j.pontos += n;
  while (j.nivel < NIVEL.max && j.pontos >= pedeDe(j)) {
    j.pontos -= pedeDe(j);
    j.nivel++;
  }
  if (j.nivel >= NIVEL.max) j.pontos = 0;
  if (j.nivel === era) return;
  j.v++;
  m.evento('subiuNivel', j.x, j.z, { j: j.id, n: j.nivel });
}

// ---- evoluir
// quantos níveis custa o próximo degrau, ou null se já está no fim
export const precoDe = (j, qual) => (degrau(j, qual) < EVOLUCOES[qual].max ? degrau(j, qual) + 1 : null);
export const podeEvoluir = (j, qual) => podePagar(j, precoDe(j, qual));
export function evoluir(m, j, qual) {
  if (!podeEvoluir(j, qual)) return false;
  mudar(j, j.nivel - precoDe(j, qual), { ...j.evolui, [qual]: degrau(j, qual) + 1 });
  // o que cresceu já vem cheio
  if (qual === 'vida') j.vida += EVOLUCOES.vida.soma;
  if (qual === 'estamina') {
    j.estaminaMax = estaminaDe(j);
    j.estamina = Math.min(j.estaminaMax, j.estamina + EVOLUCOES.estamina.soma);
    j.fomeMax = fomeMaxDe(j);
    j.fome += EVOLUCOES.estamina.soma;
  }
  m.evento('evoluiu', j.x, j.z, { j: j.id, e: qual, n: j.evolui[qual] });
  return true;
}

// ---- as bolinhas
export function pontosDe(b) {
  const f = BICHOS[b.tipo][b.virou ? 'avesso' : 'dia'];
  return f.bolinhas ?? Math.max(1, Math.round((f.vida + PONTOS.dano * (f.dano ?? 0)) / PONTOS.por));
}
// reparte os pontos em bolinhas grandes, médias e miúdas, espalhadas em volta do ponto
export function soltarBolinhas(m, pontos, x, z) {
  for (const n of BOLINHAS.tamanhos)
    for (; pontos >= n; pontos -= n) {
      const a = m.sorte() * Math.PI * 2;
      const d = m.sorte() * BOLINHAS.espalha;
      m.bolinhas.push({ id: `o${m.prox++}`, n, x: x + Math.cos(a) * d, z: z + Math.sin(a) * d, t: BOLINHAS.dura, espera: BOLINHAS.espera, vel: 0 });
    }
  if (m.bolinhas.length > BOLINHAS.cabem) m.bolinhas.splice(0, m.bolinhas.length - BOLINHAS.cabem);
}
// Cada uma voa para quem estiver mais perto, por cima de tudo: nenhuma fica presa atrás de uma parede ou na água
export function voarBolinhas(m) {
  if (!m.bolinhas.length) return;
  const { vivos } = m;
  const pegou = new Map();
  for (const o of m.bolinhas) {
    o.t -= PASSO;
    if (o.espera > 0) {
      o.espera -= PASSO;
      continue;
    }
    let quem = null;
    let perto = BOLINHAS.ima;
    for (const j of vivos) {
      const d = Math.hypot(j.x - o.x, j.z - o.z);
      if (d <= perto) [quem, perto] = [j, d];
    }
    if (!quem) {
      o.vel = 0;
      continue;
    }
    o.vel = Math.min(BOLINHAS.max, Math.max(BOLINHAS.vel, o.vel + BOLINHAS.acelera * PASSO));
    const anda = o.vel * PASSO;
    if (perto <= Math.max(BOLINHAS.pega, anda)) {
      o.t = 0;
      pegou.set(quem, (pegou.get(quem) ?? 0) + o.n);
    } else {
      o.x += ((quem.x - o.x) / perto) * anda;
      o.z += ((quem.z - o.z) / perto) * anda;
    }
  }
  m.bolinhas = m.bolinhas.filter((o) => o.t > 0);
  for (const [j, n] of pegou) {
    m.evento('bolinha', j.x, j.z, { j: j.id, n });
    ganharPontos(m, j, n);
  }
}
