// Onde ficam as vilas e as cidades. Sai da semente e do mapa do gerador, em qualquer ordem de visita, e não mexe nele. Cada ficha
// diz o seu jeito (`onde`); a que vem depois no índice desvia das que vieram antes, e não mexe nelas.
import { VILAS } from '../dados/vilas/indice.js';

const PASSO = 3; // da grade em que se confere se dá para chegar a pé
const ALCANCE = 135;

// `evitar()` devolve pontos [x, z] que não podem ficar embaixo de uma vila. Devolve `perto(x, z, r)`, com as de todas as fichas
export function criarOnde(gerador, evitar = () => [], fichas = Object.values(VILAS)) {
  const achadores = [];
  for (const ficha of fichas) achadores.push(espalhar(gerador, evitar, ficha, [...achadores]));
  return (x, z, r) => achadores.flatMap((perto) => perto(x, z, r));
}

function espalhar(gerador, evitar, ficha, antes) {
  const maior = ficha.raio[1];
  const { prefixo, sal: SAL, quadra: QUADRA, chance, longe, tentativas, folga } = ficha.onde;
  const INICIO = ficha.onde.inicio;
  // a água que há no chão da vila, em pontos
  function molhado(x, z, basta = Infinity) {
    let n = 0;
    for (let b = -maior; b <= maior && n <= basta; b += 3)
      for (let a = -maior; a <= maior; a += 3) if (Math.hypot(a, b) <= maior && gerador.margem(x + a, z + b) < 0.04) n++;
    return n;
  }
  // em cima de acampamento, ruína, lugar médio ou caverna ela não vai. Os lugares pequenos e as cenas ela cobre
  const ocupado = (x, z) =>
    (gerador.lugaresPerto?.(x, z, maior + 3) ?? []).some((l) => !l.id.startsWith('P:')) ||
    evitar().some(([a, b]) => Math.hypot(a - x, b - z) < maior + 8);
  // em cima ou colada numa vila das fichas de antes, também não
  const colada = (x, z) => antes.some((perto) => perto(x, z, maior + folga).length);
  const vila = (id, x, z, i, j) => {
    // o nome vem sozinho, ou com a frase dele: [nome, frase]
    const dito = ficha.nomes[Math.floor(gerador.sorte(i, j, SAL + 2) * ficha.nomes.length)];
    const [nome, frase = ficha.historia] = [dito].flat();
    const raio = ficha.raio[0] + Math.floor(gerador.sorte(i, j, SAL + 1) * (ficha.raio[1] - ficha.raio[0] + 1));
    return { id, ficha, x, z, raio, nome, frase };
  };

  // ---- a do começo
  // os quadrados da grade que se alcançam do começo sem nadar
  function alcancaveis() {
    const vistos = new Set(['0,0']);
    const fila = [[0, 0]];
    for (const [i, j] of fila)
      for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const [p, q] = [i + a, j + b];
        if (vistos.has(`${p},${q}`) || Math.hypot(p, q) * PASSO > ALCANCE || gerador.margem(p * PASSO, q * PASSO) < 0) continue;
        vistos.add(`${p},${q}`);
        fila.push([p, q]);
      }
    return vistos;
  }
  let primeira;
  function inicio() {
    if (!INICIO) return null;
    if (primeira !== undefined) return primeira;
    const aPe = alcancaveis();
    const base = gerador.sorte(1, 1, SAL) * Math.PI * 2;
    let melhor = null;
    // primeiro as que se alcançam a pé e não pisam em nada; sem nenhuma (mar em volta), a menos ruim
    procura: for (const exige of [true, false])
      for (let d = INICIO[0]; d <= INICIO[1]; d += 8)
        for (let n = 0; n < 32; n++) {
          const a = base + (n * 13 * Math.PI * 2) / 32;
          const [x, z] = [Math.round(Math.cos(a) * d), Math.round(Math.sin(a) * d)];
          if (ocupado(x, z) || (exige && !aPe.has(`${Math.round(x / PASSO)},${Math.round(z / PASSO)}`))) continue;
          const agua = molhado(x, z);
          if (!melhor || agua < melhor.agua) melhor = { x, z, agua };
          if (!agua) break procura;
        }
    primeira = melhor ? vila(`${prefixo}:inicio`, melhor.x, melhor.z, 0, 0) : null;
    return primeira;
  }

  // ---- as espalhadas
  const memo = new Map();
  function quadra(i, j) {
    const c = `${i},${j}`;
    if (memo.has(c)) return memo.get(c);
    let v = null;
    if (gerador.sorte(i, j, SAL + 3) < chance)
      for (let t = 0; t < tentativas && !v; t++) {
        const f = maior + 8;
        const x = Math.round(i * QUADRA + f + gerador.sorte(i * 13 + t, j, SAL + 4) * (QUADRA - 2 * f));
        const z = Math.round(j * QUADRA + f + gerador.sorte(i, j * 13 + t, SAL + 5) * (QUADRA - 2 * f));
        const perto = inicio() && Math.hypot(inicio().x - x, inicio().z - z) < maior * 4;
        if (Math.hypot(x, z) < longe || perto || molhado(x, z, ficha.onde.molhado) > ficha.onde.molhado || ocupado(x, z) || colada(x, z)) continue;
        v = vila(`${prefixo}:${c}`, x, z, i, j);
      }
    if (memo.size > 500) memo.clear();
    memo.set(c, v);
    return v;
  }

  // as vilas cujo círculo toca o círculo pedido
  return function perto(x, z, r) {
    const alcance = r + maior;
    const saida = [];
    const toca = (v) => v && Math.hypot(v.x - x, v.z - z) <= r + v.raio;
    if (INICIO && Math.hypot(x, z) <= INICIO[1] + alcance && toca(inicio())) saida.push(inicio());
    for (let j = Math.floor((z - alcance) / QUADRA); j <= Math.floor((z + alcance) / QUADRA); j++)
      for (let i = Math.floor((x - alcance) / QUADRA); i <= Math.floor((x + alcance) / QUADRA); i++) {
        const v = quadra(i, j);
        if (toca(v)) saida.push(v);
      }
    return saida;
  };
}
