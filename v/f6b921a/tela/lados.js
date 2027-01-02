// Para onde uma peça nova se vira sozinha, e para onde vai ao girar: a tocha encosta numa parede do quadrado (ou fica em pé, sem `g`) e o
// nó e a ampulheta apontam a saída.
import { PECAS } from '../nucleo/dados/itens.js';
import { RUMOS, paredesEmVolta } from '../nucleo/casa.js';

export const temLado = (tipo) => !!(PECAS[tipo].encosta || PECAS[tipo].logica);
export function proximoLado(terreno, { tipo, x, z, g }) {
  if (PECAS[tipo].logica) return ((g ?? 0) + 1) & 3;
  const lados = [undefined, ...paredesEmVolta(terreno, x, z)];
  return lados[(lados.indexOf(g) + 1) % lados.length];
}
// `mira`: o ponto exato que se aponta; `quem`: quem constrói
export function ladoSozinho(terreno, { tipo, x, z }, mira, quem) {
  const para = (g, dx, dz) => RUMOS[g][0] * dx + RUMOS[g][1] * dz;
  const longe = (g) => para(g, x + 0.5 - quem.x, z + 0.5 - quem.z) * 0.01;
  const melhor = (lados, nota) => lados.reduce((a, b) => (a === undefined || nota(b) > nota(a) ? b : a), undefined);
  if (PECAS[tipo].encosta) return melhor(paredesEmVolta(terreno, x, z), (g) => para(g, mira.x - x - 0.5, mira.z - z - 0.5) + longe(g));
  // com fio atrás e, melhor ainda, dos dois lados; no empate, a saída vai para longe da pessoa
  const ha = (g, s) => {
    const k = `${x + RUMOS[g][0] * s},${z + RUMOS[g][1] * s}`;
    const p = terreno.celas.get(k);
    return terreno.fios.has(k) || !!(p && (PECAS[p.tipo].aciona || PECAS[p.tipo].logica));
  };
  return melhor([0, 1, 2, 3], (g) => ha(g, -1) * 2 + ha(g, 1) + longe(g));
}
