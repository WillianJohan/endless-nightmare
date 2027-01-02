// O fio e o nível de cada pessoa. `j.fio` é a moeda, em metros: quem for pagar ou cobrar usa `ganhar`, `receber`, `podePagar` e `cobrar`, e
// mais nada mexe nele. O nível não se guarda: é 1 mais tudo o que já se escolheu em `j.evolui`. Números em dados/nivel.js.
import { GENTE, PASSO } from './dados/regras.js';
import { ESTAMINA } from './dados/combate.js';
import { BICHOS } from './dados/bichos.js';
import { ITENS } from './dados/itens.js';
import { ANTIGO, BOLINHAS, CACA, EVOLUCOES, FIO_MAX, NIVEL } from './dados/nivel.js';

// ---- o que cada evolução vale. `j` pode ser viajante ou personagem antigo, sem evolução nenhuma
export const degrau = (j, qual) => j.evolui?.[qual] ?? 0;
export const vidaMaxDe = (j) => GENTE.vida + EVOLUCOES.vida.soma * degrau(j, 'vida');
export const passoDe = (j) => 1 + EVOLUCOES.velocidade.soma * degrau(j, 'velocidade');
export const golpesDe = (j) => 1 + EVOLUCOES.ataque.soma * degrau(j, 'ataque');
export const fomeMaxDe = (j) => GENTE.fome + EVOLUCOES.estamina.soma * degrau(j, 'estamina');
// por quanto a evolução Força multiplica o dano da pessoa. `j.forca` é outra coisa: o efeito do tônico, que passa
export const danoDaForca = (j) => 1 + EVOLUCOES.forca.soma * degrau(j, 'forca');
// quantas unidades do item `i` cabem num espaço da bolsa (ou na mão) desta pessoa. Fora dela vale a `pilha` da ficha; o que não empilha segue 1
export function pilhaDe(j, i) {
  const { pilha } = ITENS[i];
  return pilha > 1 ? Math.floor(pilha * (1 + EVOLUCOES.forca.pilha * degrau(j, 'forca')) + 1e-9) : pilha;
}
const estaminaDe = (j) => ESTAMINA.max + EVOLUCOES.estamina.soma * degrau(j, 'estamina');

// ---- o nível
const TODAS = Object.keys(EVOLUCOES);
export const nivelDaPessoa = (j) => TODAS.reduce((s, e) => s + degrau(j, e), 1);
export const NIVEL_MAIOR = TODAS.reduce((s, e) => s + EVOLUCOES[e].max, 1);
// quantos metros custa sair deste nível
export const custoDoNivel = (n) => Math.round(NIVEL.base + NIVEL.cresce * (n - 1) + NIVEL.curva * (n - 1) ** 2);
// quanto custa o próximo nível desta pessoa, ou null no último
export const custoDe = (j) => (nivelDaPessoa(j) < NIVEL_MAIOR ? custoDoNivel(nivelDaPessoa(j)) : null);
// o mesmo, para uma das evoluções: null também se ela já chegou ao fim
export const precoDe = (j, qual) => (degrau(j, qual) < EVOLUCOES[qual].max ? custoDe(j) : null);
export const podeEvoluir = (j, qual) => podePagar(j, precoDe(j, qual));

// ---- quem chega ao mundo
const inteiroAte = (v, max) => (typeof v === 'number' && v >= 0 && v <= max ? Math.floor(v) : 0);
// { fio, evolui } de um personagem salvo. Sem `fio`, é do tempo em que o nível era a moeda: o guardado vira fio, e a evolução fica
export function saldoDe(j) {
  const velho = j.fio === undefined;
  const de = (e) => (velho ? inteiroAte(j.evolui?.[e], ANTIGO.max) * ANTIGO.degrau : inteiroAte(j.evolui?.[e], EVOLUCOES[e].max));
  return {
    fio: velho ? inteiroAte(j.nivel, 99) * ANTIGO.fio + inteiroAte(j.pontos, 44) : inteiroAte(j.fio, FIO_MAX),
    evolui: Object.fromEntries(TODAS.map((e) => [e, de(e)])),
  };
}
export function prontoParaEvoluir(j) {
  Object.assign(j, saldoDe(j));
  delete j.nivel;
  delete j.pontos;
  // o máximo sai sempre das evoluções: no mundo de quando se começava com mais, o que passa dele é cortado
  j.fomeMax = fomeMaxDe(j);
  j.fome = Math.min(j.fomeMax, j.fome);
  j.vida = Math.min(vidaMaxDe(j), j.vida);
}

// ---- o fio
const inteiro = (n) => Number.isInteger(n) && n > 0;
export const podePagar = (j, n) => inteiro(n) && j.fio >= n;
// tira `n` metros, ou devolve false sem mexer em nada
export function cobrar(j, n) {
  if (!podePagar(j, n)) return false;
  j.fio -= n;
  j.v++;
  return true;
}
// o que se ganha fazendo as coisas; a tela mostra pela conta que sobe. Avisa quando passa a dar para subir de nível
export function ganhar(m, j, n) {
  if (!inteiro(n)) return false;
  const custo = custoDe(j);
  const antes = j.fio;
  j.fio = Math.min(FIO_MAX, antes + n);
  j.v++;
  if (custo && antes < custo && j.fio >= custo) m.evento('podeSubir', j.x, j.z, { j: j.id, n: nivelDaPessoa(j) + 1 });
  return true;
}
// o que alguém paga à pessoa (venda, recompensa) ou que ela recupera: o mesmo, com aviso de quanto entrou
export function receber(m, j, n) {
  if (!ganhar(m, j, n)) return false;
  m.evento('recebeuFio', j.x, j.z, { j: j.id, n });
  return true;
}

// ---- subir de nível
export function evoluir(m, j, qual) {
  if (!cobrar(j, precoDe(j, qual))) return false;
  j.evolui = { ...j.evolui, [qual]: degrau(j, qual) + 1 };
  // o que cresceu já vem cheio
  if (qual === 'vida') j.vida += EVOLUCOES.vida.soma;
  if (qual === 'estamina') {
    j.estaminaMax = estaminaDe(j);
    j.estamina = Math.min(j.estaminaMax, j.estamina + EVOLUCOES.estamina.soma);
    j.fomeMax = fomeMaxDe(j);
    j.fome += EVOLUCOES.estamina.soma;
  }
  m.evento('evoluiu', j.x, j.z, { j: j.id, e: qual, n: nivelDaPessoa(j) });
  return true;
}

// ---- a morte: o nível fica, e o fio cai na trouxa. O que ainda estava numa trouxa de antes se perde; devolve quanto era
export function perderFioDasTrouxas(m, j) {
  let perdeu = 0;
  for (const t of j.trouxas) {
    const s = m.solto(t.id);
    if (!s?.fio) continue;
    perdeu += s.fio;
    delete s.fio;
    if (s.itens.length) m.terreno.mudou(s.id.split('|')[0]);
    else m.tirarSolto(s);
  }
  if (perdeu) j.trouxas = j.trouxas.filter((t) => m.solto(t.id));
  return perdeu;
}
// quem abre a trouxa devolve o fio ao dono dela, mesmo que seja um amigo; sem dono no mundo, fica com quem abriu
export function pegarFioDaTrouxa(m, j, s) {
  const { fio } = s;
  if (!fio) return;
  delete s.fio;
  receber(m, Object.values(m.jogadores).find((o) => o.trouxas.some((t) => t.id === s.id)) ?? j, fio);
}

// ---- as bolinhas
// quantos metros vale o bicho que caiu
export function fioDe(b) {
  const d = BICHOS[b.tipo];
  const f = d[b.virou ? 'avesso' : 'dia'];
  const forca = (f.vida + CACA.dano * (f.dano ?? 0)) / CACA.por;
  return f.bolinhas ?? Math.max(1, Math.round(Math.min(f.vida, b.virou || d.monstro ? CACA.monstro : CACA.bicho) + forca));
}
// reparte os metros em bolinhas grandes, médias e miúdas, espalhadas em volta do ponto
export function soltarBolinhas(m, metros, x, z) {
  for (const n of BOLINHAS.tamanhos)
    for (; metros >= n; metros -= n) {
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
    ganhar(m, j, n);
  }
}
