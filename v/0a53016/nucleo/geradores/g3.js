// Gerador 3: o mapa do 2 com biomas maiores, um começo que tem os biomas básicos por perto e bichos misturados na divisa.
// Congelado por hash em testes/g3.test.js, menos os bichos, que vêm de dados/moradores.js e podem mudar.
import * as g2 from './g2.js';
import { NOMES_BIOMA } from '../dados/biomas.js';
import { MORADORES } from '../dados/moradores.js';

export const VERSAO = 3;
export const { sementeDe } = g2;
const ESCALA = 1.5;
// até onde cada bioma tem de aparecer, em blocos. Os quatro primeiros são o básico
const PERTO = { floresta: 240, campina: 240, pinheiral: 240, brejo: 240, outonal: 400, rochedo: 400 };
const COMECA_EM = ['floresta', 'campina'];
const TENTATIVAS = 80;
const PASSO = 20;
const VOLTAS = 24;
const LONGE = 40000; // o clima é o mesmo sem fim: a partida pode cair em qualquer canto dele

const maior = (p) => p.reduce((m, v, i) => (v > p[m] ? i : m), 0);
const RAIOS = Object.entries(PERTO).map(([nome, ate]) => [NOMES_BIOMA.indexOf(nome), ate]);
const FIM = Math.max(...Object.values(PERTO));

// quantos blocos de caminhada a mais o começo pede; zero é um começo bom
function falta(pesosEm, dx, dz) {
  const achado = new Map();
  for (let r = 0; r <= FIM && achado.size < RAIOS.length; r += PASSO)
    for (let k = 0; k < (r ? VOLTAS : 1); k++) {
      const a = (k / VOLTAS) * Math.PI * 2;
      const m = maior(pesosEm(Math.cos(a) * r, Math.sin(a) * r, dx, dz));
      if (!r && !COMECA_EM.includes(NOMES_BIOMA[m])) return Infinity;
      if (!achado.has(m) && RAIOS.some(([i]) => i === m)) achado.set(m, r);
    }
  return RAIOS.reduce((t, [i, ate]) => t + Math.max(0, (achado.get(i) ?? FIM * 2) - ate), 0);
}
function partida(sorte, pesosEm) {
  let melhor = null;
  for (let n = 0; n < TENTATIVAS; n++) {
    const onde = [Math.floor((sorte(n, 1, 990) - 0.5) * LONGE), Math.floor((sorte(n, 2, 990) - 0.5) * LONGE)];
    const nota = falta(pesosEm, ...onde);
    if (!melhor || nota < melhor.nota) melhor = { nota, onde };
    if (!nota) break;
  }
  return melhor.onde;
}

export const criar = (semente) => g2.montar(semente, { escala: ESCALA, partida, bichos: MORADORES, mescla: true });
