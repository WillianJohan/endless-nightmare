// Uma construção em que se entra: os quadrados de dentro, as paredes nas beiradas e o telhado.
import { girar } from '../lugares/moldes.js';

// o quadrado do mundo da coluna `i`, fileira `j` de um cômodo de `w` por `h` virado em `giro`, com o meio em (x, z)
export const noGiro = ({ w, h }, x, z, giro) => (i, j) => {
  const [a, b] = girar(i - (w >> 1), j - (h >> 1), giro);
  return [x + a, z + b];
};
export const celasDe = (no, { w, h }) => Array.from({ length: w * h }, (_, n) => no(n % w, Math.floor(n / w)));
export const canto = (l) => [Math.min(...l.map((p) => p[0])), Math.min(...l.map((p) => p[1]))];

// as paredes (com a porta no meio da frente, na coluna `vao`) e o telhado. `estilo`: { parede, porta, janela, janelas }
export function levantar({ peca, sorte }, no, { w, h }, vao, estilo, teto) {
  // uma beirada entre o bloco de dentro e o de fora dele
  const beira = (tipo, [ax, az], [bx, bz]) => peca(tipo, Math.max(ax, bx), Math.max(az, bz), { g: ax === bx ? 0 : 1 });
  const parede = () => (sorte() < estilo.janelas ? estilo.janela : estilo.parede);
  for (let i = 0; i < w; i++) {
    beira(parede(), no(i, 0), no(i, -1));
    beira(i === vao ? estilo.porta : parede(), no(i, h - 1), no(i, h));
  }
  for (let j = 0; j < h; j++) {
    beira(parede(), no(0, j), no(-1, j));
    beira(parede(), no(w - 1, j), no(w, j));
  }
  const celas = celasDe(no, { w, h });
  const [tx, tz] = canto(celas);
  peca(teto, tx, tz, {
    w: Math.max(...celas.map((p) => p[0])) - tx + 1,
    h: Math.max(...celas.map((p) => p[1])) - tz + 1,
    celas: celas.map(([a, b]) => [a - tx, b - tz]),
  });
}
