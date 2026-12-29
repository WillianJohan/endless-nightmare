// As cenas prontas do modo de teste (`monte=`, em modoTeste.js): um circuito de cada uso, já montado ao lado de quem joga.
// Letra: A alavanca, P placa de pisar, S sensor de sol, L luz, p portão, | porta de casa, # cerca, - só o fio. Em todas menos # há fio embaixo.
import { PECAS } from '../nucleo/dados/itens.js';
import { chaveDe } from '../nucleo/terreno.js';

const CERCADO = ['....#####', '....#...#', '%---p...#', '....#...#', '....#####'];
const com = (quem) => CERCADO.map((l) => l.replace('%', quem));
export const MONTAGENS = {
  portao: com('A'),
  noite: com('S'),
  porta: ['A--|-'],
  luzes: ['A--L--L--L'],
  susto: ['P-L'],
};
const LETRAS = { A: 'alavanca', P: 'placaPisar', S: 'sensorSol', L: 'luzRedstone', p: 'portao', '|': 'portaMadeira', '#': 'cerca' };

// monta a cena com o canto em (x, z). Devolve as peças, pelo tipo
export function montar(m, nome, x, z) {
  const t = m.terreno;
  const linhas = MONTAGENS[nome];
  const largo = linhas[0].length;
  const feitas = {};
  const poe = (tipo, a, b) => {
    const p = { id: `${chaveDe(a, b)}|c${m.prox++}`, tipo, x: a, z: b, vida: PECAS[tipo].vida };
    if (tipo === 'portao' || tipo === 'portaMadeira') p.g = 1;
    t.por(p);
    (feitas[tipo] ??= []).push(p);
  };
  for (let b = z - 1; b <= z + linhas.length; b++)
    for (let a = x - 1; a <= x + largo; a++) {
      if (t.coisaEm(a, b)) t.tirar(a, b, -1);
      if (t.naAgua(a + 0.5, b + 0.5)) poe('chaoTabua', a, b);
    }
  linhas.forEach((l, j) =>
    [...l].forEach((letra, i) => {
      if (letra === '.') return;
      if (letra !== '#') poe('fio', x + i, z + j);
      if (LETRAS[letra]) poe(LETRAS[letra], x + i, z + j);
    }),
  );
  return feitas;
}
