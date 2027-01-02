// As cenas prontas do modo de teste (`monte=`, em modoTeste.js): um circuito de cada uso, já montado ao lado de quem joga.
// Letra: A alavanca, P placa de pisar, S sensor de sol, L luz, p portão, | porta de casa, # cerca, - só o fio, N nó do
// avesso (aponta para a direita), B sino, q portão na cerca deitada, t e r as tochas. Da linha dos Pontinhos: E cestinho, F fornalha,
// C baú de lenha, G baú que enche, M minerador, X sensor de baú, f farol. Da defesa: O olho que vê monstro, H ampulheta de 10 s, T torre, K costuradeira, D baú de material; peça grande tem a letra só no canto de cima. Em todas há fio embaixo, menos nas de `SEM_FIO`.
import { ITENS, PECAS } from '../nucleo/dados/itens.js';
import { PONTINHO } from '../nucleo/dados/pontinhos.js';
import { novo } from '../nucleo/bolsa.js';
import { chaveDe } from '../nucleo/terreno.js';

const CERCADO = ['....#####', '....#...#', '%---p...#', '....#...#', '....#####'];
const com = (quem) => CERCADO.map((l) => l.replace('%', quem));
export const MONTAGENS = {
  portao: com('A'),
  noite: com('S'),
  porta: ['A--|-'],
  luzes: ['A--L--L--L'],
  susto: ['P-L'],
  // ao anoitecer os portões (que o sensor mantém abertos de dia) fecham, e o nó acende as luzes e toca o sino
  anoitecer: [
    '.#######....',
    '.#t...r#....',
    '.#q###q#....',
    'S------.....',
    '-...........',
    '--N--L--L--B',
  ],
  // a linha dos Pontinhos: minerador, Novelo, fornalha (com Pavio), Novelo e baú. Quando o baú enche, o sensor e o nó param o minerador
  pontinhos: [
    '..E..F...C..',
    '............',
    '.......f....',
    'G........M..',
    'X--N------..',
  ],
  // o olho vê o monstro, a ampulheta segura dez segundos, e com ela ligados as luzes, o sino e a Torre. Atrás, a Costuradeira faz
  // flechas com o material do baú, e um Novelo abastece a Torre
  defesa: [
    '.D....E..',
    '......f..',
    '...K.....',
    '.........',
    'L--T--L-B',
    '-........',
    'H........',
    'O........',
  ],
};
const LETRAS = { A: 'alavanca', P: 'placaPisar', S: 'sensorSol', L: 'luzRedstone', p: 'portao', '|': 'portaMadeira', '#': 'cerca',
  N: 'noAvesso', B: 'sino', q: 'portao', t: 'tochaPosta', r: 'tochaResistentePosta',
  E: 'cestinho', F: 'fornalha', C: 'bau', G: 'bau', M: 'mineradorPedra', X: 'sensorBau', f: 'farol',
  O: 'olhoBotao', H: 'ampulheta', T: 'torreAgulhas', K: 'costuradeira', D: 'bau' };
const SEM_FIO = '#trEFCGMfKD';
// o que cada peça já tem dentro: [item, quantos] por espaço
const DENTRO = {
  M: [['minerioFerro', 20], ['minerioFerro', 20], ['minerioFerro', 20]],
  C: [['carvao', 40], ['tora', 20]],
  K: [['graveto', 20], ['silex', 10]],
  T: [['flecha', 8]],
  D: [['graveto', 40], ['graveto', 40], ['silex', 40]],
  G: Array.from({ length: 15 }, () => ['pedra', ITENS.pedra.pilha]),
};
// quem mora no cestinho e o que faz: [tipo, nome, origem, destino], pelas letras; vale quem acha as duas pontas na cena
const MORAM = [['novelo', 'Pompom', 'D', 'K'], ['novelo', 'Tufo', 'K', 'T'], ['novelo', 'Bolota', 'M', 'F'], ['novelo', 'Fofo', 'F', 'G'], ['pavio', 'Faísca', 'C', 'F']];

// monta a cena com o canto em (x, z). Devolve as peças, pelo tipo
export function montar(m, nome, x, z) {
  const t = m.terreno;
  const linhas = MONTAGENS[nome];
  const largo = linhas[0].length;
  const feitas = {};
  const porLetra = {};
  const poe = (tipo, a, b, letra) => {
    const p = { id: `${chaveDe(a, b)}|c${m.prox++}`, tipo, x: a, z: b, vida: PECAS[tipo].vida };
    if (tipo === 'portao' || tipo === 'portaMadeira') p.g = letra === 'q' ? 0 : 1;
    if (tipo === 'noAvesso') p.g = 0;
    if (tipo === 'ampulheta') Object.assign(p, { g: 3, k: 2 }); // para cima, segurando 10 s
    if (tipo === 'olhoBotao') p.k = 1;
    if (tipo === 'costuradeira') p.faz = 'flecha';
    const { luz, guarda, minera, costura } = PECAS[tipo];
    if (guarda) p.itens = Array.from({ length: guarda }, (_, k) => (DENTRO[letra]?.[k] ? novo(...DENTRO[letra][k]) : null));
    if (minera || costura) p.desde = m.tempo;
    if (luz && !luz.sempre && !luz.fio) p.fogo = { r: luz.nasce, em: m.tempo };
    t.por(p);
    (feitas[tipo] ??= []).push(p);
    porLetra[letra] = p;
  };
  for (let b = z - 1; b <= z + linhas.length; b++)
    for (let a = x - 1; a <= x + largo; a++) {
      if (t.coisaEm(a, b)) t.tirar(a, b, -1);
      if (t.naAgua(a + 0.5, b + 0.5)) poe('chaoTabua', a, b);
    }
  linhas.forEach((l, j) =>
    [...l].forEach((letra, i) => {
      if (letra === '.') return;
      if (!SEM_FIO.includes(letra)) poe('fio', x + i, z + j);
      if (LETRAS[letra]) poe(LETRAS[letra], x + i, z + j, letra);
    }),
  );
  const { E: casa } = porLetra;
  if (casa) {
    casa.comida = { trigo: 10, resina: 10, semente: 10 };
    casa.pontinhos = MORAM.filter(([, , de, para]) => porLetra[de] && porLetra[para]).map(([tipo, nome, de, para]) => ({
      id: `t${m.prox++}`, tipo, nome, carga: [], farto: PONTINHO.come, onde: casa.id, de: porLetra[de].id, para: porLetra[para].id,
    }));
    m.linhasVelhas = true;
  }
  return feitas;
}
