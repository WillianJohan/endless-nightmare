// O chão do mapa, pintado ponto a ponto: um quadro por chunk, visto de cima e com o norte para o alto. Só contas, sem DOM nem
// canvas: roda no cartógrafo (outra thread) e nos testes. Cada quadro depende só do terreno, então vizinhos se emendam.
import { CHUNK } from '../../../nucleo/dados/regras.js';

export const PONTOS = 4; // pontos do desenho por bloco
export const LADO = CHUNK * PONTOS;
const N = CHUNK + 3; // amostras por lado, com um bloco de folga em volta

const cor = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const TINTA = cor('#2a1d2e');
const AGUA = { funda: cor('#2b6f86'), rasa: cor('#4a9fab'), espuma: cor('#bfe3da'), onda: cor('#5fb0b8') };
const TERRA = { meio: cor('#d9b27c'), beira: cor('#8a5f42') };
// de cada bioma: o chão, a mancha e a copa das árvores
const BIOMAS = {
  floresta: ['#7fa05c', '#6d9152', '#3f6f45'],
  pinheiral: ['#5f8f7c', '#52806f', '#2c5a53'],
  campina: ['#b3bf68', '#a3b25c', '#6c9148'],
  brejo: ['#74896a', '#647a62', '#4c6b4a'],
  outonal: ['#c99a5c', '#b98a50', '#b8482f'],
  rochedo: ['#a8a196', '#989187', '#6d5b4c'],
  nevado: ['#e4ebf0', '#d3dde6', '#7fa3a8'],
  cogumelal: ['#957fb3', '#8571a3', '#c4506a'],
  cinzas: ['#7d7471', '#6e6664', '#3b3436'],
  costa: ['#e6d09a', '#dac289', '#4c8f5c'],
  caverna: ['#7f7798', '#726b8b', '#4aa8d8'],
  vazio: ['#2a1d2e', '#2a1d2e', '#2a1d2e'],
};
const CHAO = Object.fromEntries(Object.entries(BIOMAS).map(([nome, cores]) => [nome, cores.map(cor)]));
// como cada coisa aparece: [forma, tamanho em blocos, cor (sem ela, a copa do bioma)]
const FORMAS = {
  arvore: ['copa', 1.05], arvoreGrande: ['copa', 1.5], salgueiro: ['copa', 1.2], bordo: ['copa', 1.05, '#c2502f'],
  betula: ['copa', 0.95, '#d9b548'], coqueiro: ['copa', 1.05, '#4c8f5c'], cogumeloGigante: ['copa', 1.2, '#cf5670'],
  arvoreSeca: ['copa', 0.6, '#6d5b4c'], arvoreQueimada: ['copa', 0.6, '#3b3436'],
  pinheiro: ['ponta', 1.25], pinheiroNeve: ['ponta', 1.25, '#8fb3b8'],
  rocha: ['pedra', 0.75, '#8d8780'], rochaNeve: ['pedra', 0.75, '#b4c0c8'], pedregulho: ['pedra', 0.55, '#8d8780'],
  paredao: ['pedra', 0.7, '#5b514d'], muro: ['pedra', 0.6, '#e9d6b4'], murete: ['pedra', 0.5, '#c9a98a'], arbusto: ['copa', 0.5],
};
for (const f of Object.values(FORMAS)) if (f[2]) f[2] = cor(f[2]);

const limita = (v, a, b) => Math.max(a, Math.min(b, v));
const misturar = (a, b, k) => [0, 1, 2].map((i) => a[i] + (b[i] - a[i]) * k);
// uma grade de amostras lida em qualquer ponto, sem degrau
function grade(ler, passo = 1) {
  const n = Math.ceil(N / passo) + 1;
  const v = new Float32Array(n * n);
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) v[j * n + i] = ler(i * passo - 1, j * passo - 1);
  return (x, z) => {
    const a = (x + 1) / passo;
    const b = (z + 1) / passo;
    const i = Math.floor(a);
    const j = Math.floor(b);
    const [p, q] = [a - i, b - j];
    const k = j * n + i;
    return (v[k] * (1 - p) + v[k + 1] * p) * (1 - q) + (v[k + n] * (1 - p) + v[k + n + 1] * p) * q;
  };
}

// O rascunho do mesmo quadro, com um ponto a cada dois blocos: sai num instante e ocupa o lugar enquanto o de verdade não vem
export const RASCUNHO = CHUNK / 2;
export function rascunhar(terreno, cx, cz) {
  const d = new Uint8ClampedArray(RASCUNHO * RASCUNHO * 4);
  for (let j = 0; j < RASCUNHO; j++)
    for (let i = 0; i < RASCUNHO; i++) {
      const [x, z] = [cx * CHUNK + i * 2 + 1, cz * CHUNK + j * 2 + 1];
      const [chao] = CHAO[terreno.bioma(x, z)] ?? CHAO.campina;
      const c = terreno.margem(x, z) < 0 ? AGUA.rasa : terreno.trilha(x, z) > 0.5 ? TERRA.meio : chao;
      d.set([...c, 255], (j * RASCUNHO + i) * 4);
    }
  return d;
}

// os lugares com o meio neste chunk; procurá-los custa caro, por isso vêm de quem pinta
export const lugaresDo = (terreno, cx, cz) =>
  terreno.lugaresPerto((cx + 0.5) * CHUNK, (cz + 0.5) * CHUNK, CHUNK * 0.75)
    .filter((l) => Math.floor(l.x / CHUNK) === cx && Math.floor(l.z / CHUNK) === cz)
    .map(({ id, x, z, nome }) => ({ id, x, z, nome }));

// o que se responde a um pedido de quadro; os lugares já vão com o rascunho
export const fazerQuadro = (terreno, { cx, cz, fino }) => ({
  pontos: (fino ? pintarQuadro : rascunhar)(terreno, cx, cz),
  lugares: fino ? null : lugaresDo(terreno, cx, cz),
});

// devolve os pontos do chunk em RGBA, prontos para um ImageData de LADO x LADO
export function pintarQuadro(terreno, cx, cz) {
  const x0 = cx * CHUNK;
  const z0 = cz * CHUNK;
  const margem = grade((x, z) => terreno.margem(x0 + x, z0 + z));
  const trilha = grade((x, z) => terreno.trilha(x0 + x, z0 + z));
  const altura = grade((x, z) => terreno.altura(x0 + x, z0 + z), 4);
  // manchas do chão: sorte por quina do mundo, para emendar com o vizinho
  const quinas = new Map();
  const quina = (i, j, sal) => {
    const k = `${i},${j},${sal}`;
    if (!quinas.has(k)) quinas.set(k, terreno.sorte(i, j, sal));
    return quinas.get(k);
  };
  const ruido = (passo, sal) =>
    grade((x, z) => {
      const [a, b] = [(x0 + x) / passo, (z0 + z) / passo];
      const [i, j] = [Math.floor(a), Math.floor(b)];
      const [p, q] = [a - i, b - j].map((t) => t * t * (3 - 2 * t));
      const linha = (l) => quina(i, l, sal) * (1 - p) + quina(i + 1, l, sal) * p;
      return linha(j) * (1 - q) + linha(j + 1) * q;
    });
  const largo = ruido(9, 3310);
  const miudo = ruido(3, 3313);
  const mancha = (x, z) => largo(x, z) * 0.7 + miudo(x, z) * 0.3;
  const biomas = new Map();
  const bioma = (x, z) => {
    const [i, j] = [Math.floor(x), Math.floor(z)];
    const k = i * 4096 + j;
    if (!biomas.has(k)) biomas.set(k, CHAO[terreno.bioma(x0 + i + 0.5, z0 + j + 0.5)] ?? CHAO.campina);
    return biomas.get(k);
  };
  const d = new Uint8ClampedArray(LADO * LADO * 4);
  const por = (i, j, c, a = 1) => {
    if (i < 0 || j < 0 || i >= LADO || j >= LADO || a <= 0) return;
    const k = (j * LADO + i) * 4;
    for (let n = 0; n < 3; n++) d[k + n] += (c[n] - d[k + n]) * Math.min(1, a);
    d[k + 3] = 255;
  };

  for (let j = 0; j < LADO; j++)
    for (let i = 0; i < LADO; i++) {
      const x = (i + 0.5) / PONTOS;
      const z = (j + 0.5) / PONTOS;
      const m = margem(x, z);
      const inclina = Math.hypot(margem(x + 0.5, z) - margem(x - 0.5, z), margem(x, z + 0.5) - margem(x, z - 0.5));
      const beira = m / Math.max(inclina, 0.002); // quantos blocos até a margem
      const nota = mancha(x, z);
      if (m < 0) {
        const fundo = limita((-beira - 1.2) / 5, 0, 1);
        let c = misturar(AGUA.rasa, AGUA.funda, fundo);
        // risquinhos de onda, espalhados
        const [oi, oj] = [Math.floor((x0 + x) / 7), Math.floor((z0 + z) / 4)];
        const s = terreno.sorte(oi, oj, 3311);
        const [ox, oz] = [x0 + x - oi * 7 - 3.5, z0 + z - oj * 4 - 2];
        if (s < 0.3 && beira < -3 && Math.abs(ox) < 1.8 && Math.abs(oz - Math.sin(ox * 2.4) * 0.25) < 0.16) c = AGUA.onda;
        if (beira > -0.9) c = AGUA.espuma;
        por(i, j, c);
        continue;
      }
      // a divisa dos biomas balança, para não sair em degraus
      const [bx, bz] = [x + (largo(x, z) - 0.5) * 4, z + (miudo(x, z) - 0.5) * 3];
      const [chao, escuro] = bioma(bx, bz);
      let c = nota > 0.56 ? escuro : chao;
      // luz vindo do noroeste: ladeira virada para lá clareia
      const luz = limita((altura(x + 1, z + 1) - altura(x - 1, z - 1)) * 0.5, -0.16, 0.16);
      c = misturar(c, luz > 0 ? [255, 246, 226] : TINTA, Math.abs(luz));
      const t = trilha(x, z);
      if (t > 0.45) c = t > 0.8 ? TERRA.meio : misturar(TERRA.beira, TERRA.meio, (t - 0.45) / 0.7);
      por(i, j, c);
      if (beira < 0.55) por(i, j, TINTA, 0.8);
    }

  // ---- por cima do chão. O que nasce na divisa entra um tico, para não sair cortado
  const mancharDisco = (x, y, r, c, a = 1) => {
    for (let j = Math.floor(y - r - 1); j <= y + r + 1; j++)
      for (let i = Math.floor(x - r - 1); i <= x + r + 1; i++) {
        const dentro = r + 0.5 - Math.hypot(i + 0.5 - x, j + 0.5 - y);
        por(i, j, c, a * limita(dentro, 0, 1));
      }
  };
  const mancharPonta = (x, y, r, c, a = 1) => {
    for (let j = Math.floor(y - r * 1.5); j <= y + r; j++) {
      const meia = ((j - (y - r * 1.5)) / (r * 2.5)) * r;
      for (let i = Math.floor(x - meia); i <= x + meia; i++) por(i, j, c, a * limita(meia + 0.5 - Math.abs(i + 0.5 - x), 0, 1));
    }
  };
  const FAZER = {
    copa(x, y, r, c) {
      mancharDisco(x + r * 0.3, y + r * 0.45, r, TINTA, 0.28);
      mancharDisco(x, y, r + 0.7, misturar(c, TINTA, 0.65));
      mancharDisco(x, y, r - 0.3, c);
      mancharDisco(x - r * 0.25, y - r * 0.3, r * 0.45, misturar(c, [255, 240, 200], 0.28));
    },
    ponta(x, y, r, c) {
      mancharDisco(x + r * 0.3, y + r * 0.8, r * 0.7, TINTA, 0.28);
      mancharPonta(x, y, r + 0.9, misturar(c, TINTA, 0.65));
      mancharPonta(x, y - 0.2, r - 0.4, c);
      mancharPonta(x - r * 0.15, y - r * 0.6, r * 0.45, misturar(c, [255, 240, 200], 0.28));
    },
    pedra(x, y, r, c) {
      mancharDisco(x, y, r + 0.6, misturar(c, TINTA, 0.7));
      mancharDisco(x, y, r - 0.3, c);
      mancharDisco(x - r * 0.2, y - r * 0.3, r * 0.4, misturar(c, [255, 255, 255], 0.35));
    },
  };
  for (const [k, tipo] of [...terreno.natureza(cx, cz)].sort((a, b) => a[0] - b[0])) {
    const f = FORMAS[tipo];
    if (!f) continue;
    const [x, z] = [k % CHUNK, Math.floor(k / CHUNK)];
    const r = f[1] * PONTOS * (0.85 + terreno.sorte(x0 + x, z0 + z, 3312) * 0.3);
    const preso = (v, a = 1) => limita((v + 0.5) * PONTOS, r * a + 1, LADO - r - 1);
    FAZER[f[0]](preso(x), preso(z, f[0] === 'ponta' ? 1.5 : 1), r, f[2] ?? bioma(x, z)[2]);
  }
  return d;
}
