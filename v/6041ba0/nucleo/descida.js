// A descida: o poço que a pessoa abre com o kit, em qualquer chão firme, e que leva ao nível de baixo. São duas peças do mesmo tipo, uma
// em cada ponta, e cada uma guarda em `la` ([x, z]) o bloco da outra. A de cima se desmonta; a de baixo é a saída, e fica.
import { FUNDO, NIVEIS, levarAoNivel, nivelDe } from './cavernas.js';
import { CHUNK } from './dados/regras.js';
import { COISAS } from './dados/biomas.js';
import { PECAS } from './dados/itens.js';

const PROCURA = 28; // a quantos blocos do prumo a descida ainda pode sair, quando logo embaixo não dá
const SALA = 2.7; // raio do que se abre na rocha em volta da saída
const REUSA = 6; // descida refeita em cima de uma saída que ficou sem par volta a usar a mesma
const PASSO_FORA = 1.6; // onde a pessoa aparece: à frente da peça

const pedaco = (v) => Math.floor(v / CHUNK);
const chaveDe = (x, z) => `${pedaco(x)},${pedaco(z)}`;
export const ehSaida = (p) => !!p.la && nivelDe(p.la[1]) < nivelDe(p.z);
// os blocos em volta da peça que têm de estar livres
const SALAO = [];
for (let b = -3; b <= 4; b++) for (let a = -3; a <= 3; a++) if (Math.hypot(a, b - 0.5) <= SALA) SALAO.push([a, b]);

// do prumo para fora, o primeiro bloco em que a saída cabe: sem rocha que não se cava, sem construção e sem nada no chão
function acharSaida(t, x, z) {
  const cabe = (a, b) =>
    t.podeSair(a + 0.5, b + 0.5) &&
    !t.pecaPerto(a, b, 3) &&
    SALAO.every(([p, q]) => {
      const c = t.coisaEm(a + p, b + q);
      return !c || c.tirado || COISAS[c.tipo].rocha;
    });
  for (let d = 0; d <= PROCURA; d++)
    for (let b = -d; b <= d; b++)
      for (let a = -d; a <= d; a += Math.abs(b) === d ? 1 : 2 * d || 1) if (cabe(x + a, z + b)) return [x + a, z + b];
  return null;
}
// o nível de baixo pode não ter ninguém: carrega só para olhar e abrir, e solta de novo. Se ficasse, os bichos de lá não nasceriam
function comOFundo(t, x, z, fazer) {
  const meus = [];
  const r = PROCURA + 6;
  for (let cz = pedaco(z - r); cz <= pedaco(z + r); cz++)
    for (let cx = pedaco(x - r); cx <= pedaco(x + r); cx++) {
      if (t.chunks.has(`${cx},${cz}`)) continue;
      meus.push(t.carregar(cx, cz).chave);
    }
  try {
    return fazer();
  } finally {
    for (const k of meus) t.soltar(k);
  }
}

// abre o lado de baixo de uma descida em (x, z). Devolve o bloco da saída, ou null se não há onde
export function abrirSaida(m, x, z) {
  const t = m.terreno;
  if (nivelDe(z) >= NIVEIS) return null;
  const fundo = z + FUNDO;
  // a saída que ficou de uma descida desmontada
  const velha = t.descidas.find(
    ([a, b, lx, lz]) => nivelDe(b) === nivelDe(fundo) && nivelDe(lz) === nivelDe(z) && Math.hypot(lx - x, lz - z) <= REUSA && !temPar(t, a, b),
  );
  if (velha) {
    const p = t.celas.get(`${velha[0]},${velha[1]}`);
    t.tirarPeca(p);
    t.por({ ...p, la: [x, z] });
    return [p.x, p.z];
  }
  return comOFundo(t, x, fundo, () => {
    const saida = acharSaida(t, x, fundo);
    if (!saida) return null;
    const [a, b] = saida;
    for (const [p, q] of SALAO) if (t.fechado(a + p + 0.5, b + q + 0.5)) t.cavar(a + p, b + q);
    t.por({ id: `${chaveDe(a, b)}|c${m.prox++}`, tipo: 'descida', x: a, z: b, vida: PECAS.descida.vida, la: [x, z] });
    return saida;
  });
}
const temPar = (t, x, z) => t.descidas.some(([, , lx, lz]) => lx === x && lz === z);

// a pessoa passa pela peça e sai à frente da outra ponta
export function passarPela(m, j, p) {
  if (!p.la) return false;
  levarAoNivel(m, j, { x: p.la[0] + 0.5, z: p.la[1] + PASSO_FORA });
  return true;
}
