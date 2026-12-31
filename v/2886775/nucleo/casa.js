// A casa montada por peças: as beiradas entre os quadrados, o cômodo que elas fecham e o telhado.
import { PECAS } from './dados/itens.js';
import { COMODO } from './dados/pecas/casa.js';
import { COISAS } from './dados/biomas.js';

export const MEIA = 0.09; // metade da espessura de uma parede

// A beirada: `g` 0 é a linha de cima do quadrado (corre em x) e 1 é a da esquerda (corre em z). As outras duas direções dão na mesma linha
export const chaveBeira = (x, z, g) => `${g & 1}:${x},${z}`;
// os dois quadrados que a beirada separa
export const ladosDa = (x, z, g) => [[x, z], g & 1 ? [x - 1, z] : [x, z - 1]];
// as quatro beiradas de um quadrado: [x, z, g, quadrado do outro lado]
export const beirasDe = (x, z) => [
  [x + 1, z, 1, [x + 1, z]],
  [x, z + 1, 0, [x, z + 1]],
  [x, z, 1, [x - 1, z]],
  [x, z, 0, [x, z - 1]],
];

// os quadrados do cômodo fechado em volta do ponto, [[x, z]], ou null se ele está aberto ou passa do tamanho
export function comodo(terreno, x, z, max = COMODO) {
  const lista = [[Math.floor(x), Math.floor(z)]];
  const vistos = new Set([lista[0].join()]);
  for (const [a, b] of lista)
    for (const [bx, bz, g, vai] of beirasDe(a, b)) {
      if (terreno.beiras.has(chaveBeira(bx, bz, g)) || vistos.has(vai.join())) continue;
      if (lista.length >= max) return null;
      vistos.add(vai.join());
      lista.push(vai);
    }
  return lista;
}

// O telhado é uma peça só, que mora no canto de cima à esquerda do cômodo: `celas` são os quadrados, contados desse canto
export function telhadoDe(celas) {
  const x = Math.min(...celas.map((c) => c[0]));
  const z = Math.min(...celas.map((c) => c[1]));
  return {
    x,
    z,
    w: Math.max(...celas.map((c) => c[0])) - x + 1,
    h: Math.max(...celas.map((c) => c[1])) - z + 1,
    celas: celas.map(([a, b]) => [a - x, b - z]),
  };
}
export const celasDo = (teto) => teto.celas.map(([a, b]) => [teto.x + a, teto.z + b]);

// o que um telhado posto neste quadrado cobre: o que falta do cômodo fechado em volta dele ou, no aberto, só o quadrado
export function aCobrir(terreno, x, z) {
  const celas = comodo(terreno, x, z);
  return celas ? celas.filter((c) => !terreno.tetos.has(String(c))) : [[x, z]];
}
// os telhados do mesmo tipo encostados nestes quadrados, sem parede no meio: com o novo viram um só, até o tamanho máximo
export function telhadosJuntos(terreno, tipo, celas) {
  const juntos = new Set();
  let n = celas.length;
  for (const [x, z] of celas)
    for (const [a, b, g, vai] of beirasDe(x, z)) {
      const p = terreno.tetos.get(String(vai));
      if (!p || p.vila || p.tipo !== tipo || juntos.has(p) || terreno.beiras.has(chaveBeira(a, b, g)) || n + p.celas.length > COMODO) continue;
      juntos.add(p);
      n += p.celas.length;
    }
  return [...juntos];
}

// o que a peça custa, já contando o tamanho do telhado
export function custoDe(p) {
  const { receita = {} } = PECAS[p.tipo]; // peça de vila não tem
  const n = p.celas?.length ?? 1;
  return n === 1 ? receita : Object.fromEntries(Object.entries(receita).map(([i, q]) => [i, q * n]));
}

// ---- porta dupla: duas portas iguais lado a lado, na mesma linha, abrem e fecham juntas. Numa fila maior elas se juntam de duas em
// duas, a contar da ponta. Devolve { par, segunda }: a outra folha (ou null) e se esta é a da direita, ou a de baixo
export function parDaPorta(terreno, p) {
  const g = p.g & 1;
  const em = (k) => {
    const q = terreno.beiras?.get(g ? chaveBeira(p.x, p.z + k, 1) : chaveBeira(p.x + k, p.z, 0));
    return q?.tipo === p.tipo && q.vila === p.vila ? q : null; // a de quem joga não faz par com a da vila
  };
  if (!PECAS[p.tipo].beira || !PECAS[p.tipo].porta) return { par: null, segunda: false };
  let antes = 0;
  while (em(-antes - 1)) antes++;
  const segunda = antes % 2 === 1;
  return { par: em(segunda ? -1 : 1), segunda };
}

// Para onde uma peça aponta (`g`): leste, sul, oeste e norte
export const RUMOS = [[1, 0], [0, 1], [-1, 0], [0, -1]];
const MURALHA = new Set(['muroPedra', 'muroCidade', 'torreCidade']);
// o lado `g` do quadrado tem parede em que encostar uma tocha? Vale parede e janela, muro de pedra, parede em ruína e a rocha da caverna
export function paredeDoLado(terreno, x, z, g) {
  const p = terreno.beiras.get(chaveBeira(...beirasDe(x, z)[g]));
  if (p) return !PECAS[p.tipo].porta;
  const [a, b] = [x + RUMOS[g][0], z + RUMOS[g][1]];
  if (MURALHA.has(terreno.celas.get(`${a},${b}`)?.tipo)) return true;
  const c = terreno.coisaEm(a, b);
  return !!c && !c.tirado && (!!COISAS[c.tipo].rocha || c.tipo === 'muro');
}
export const paredesEmVolta = (terreno, x, z) => [0, 1, 2, 3].filter((g) => paredeDoLado(terreno, x, z, g));
