// Até onde vai a cidade de quem joga: cada Carretel soma um círculo, e a cidade é a união deles. Toda pergunta de "está na cidade" e "a que
// distância dela" passa por aqui. `c` pode ser a cidade (`m.cidade`), o lugar por onde se anda (`lugarDa`), o que o terreno sabe
// (`terreno.cidade`) ou o retrato dela: todos têm `x, z` do Carretel principal e `outros: [{ x, z }]`.
import { CIDADE_SUA as C } from '../dados/cidade.js';
import { camadaDe, noTerreo } from '../andares.js';

const raioDe = (c) => c.raio ?? C.raio;
// todos os Carretéis, o principal primeiro
export const carreteisDe = (c) => (c.outros?.length ? [c, ...c.outros] : [c]);
// o que, mudando, muda a área
export const marcaDaArea = (c) => carreteisDe(c).map((o) => `${o.x},${o.z}`).join(';');

const ate = (c, x, z) => carreteisDe(c).reduce((d, o) => Math.min(d, Math.hypot(x - o.x, z - o.z)), Infinity);
// do ponto ao Carretel mais perto. Andar de cima conta como o térreo; caverna não é cidade
export const distanciaAte = (c, p) => (camadaDe(p.z) === 'caverna' ? Infinity : ate(c, p.x, noTerreo(p.z)));
// está na cidade? `folga`: ou a até tantos blocos da beira dela
export const naCidade = (c, p, folga = 0) => distanciaAte(c, p) <= raioDe(c) + folga;
export const carretelPerto = (c, p) => carreteisDe(c).reduce((a, o) => (Math.hypot(p.x - o.x, p.z - o.z) < Math.hypot(p.x - a.x, p.z - a.z) ? o : a));

// Pontos em volta da cidade, a `folga` blocos da beira: oito por Carretel, a começar pelo mais perto de `de`, sem os que caem dentro do
// círculo de outro
export function beirada(c, folga, a0, de = c) {
  const todos = carreteisDe(c);
  const r = raioDe(c) + folga;
  const ordem = todos.length > 1 ? [...todos].sort((a, b) => Math.hypot(a.x - de.x, a.z - de.z) - Math.hypot(b.x - de.x, b.z - de.z)) : todos;
  return ordem.flatMap((o) =>
    Array.from({ length: 8 }, (_, k) => {
      const a = a0 + (k * Math.PI) / 4;
      return { x: Math.floor(o.x + Math.cos(a) * r), z: Math.floor(o.z + Math.sin(a) * r), a, o };
    }).filter((p) => todos.every((q) => q === o || Math.hypot(p.x - q.x, p.z - q.z) >= r - 1)),
  );
}
// o retângulo que cabe a cidade inteira, com `folga` em volta: { x0, z0, L, H }
export function caixaDe(c, folga = 0) {
  const todos = carreteisDe(c);
  const r = raioDe(c) + folga;
  const [xs, zs] = [todos.map((o) => o.x), todos.map((o) => o.z)];
  const [x0, z0] = [Math.min(...xs) - r, Math.min(...zs) - r];
  return { x0, z0, L: Math.max(...xs) + r - x0 + 1, H: Math.max(...zs) + r - z0 + 1 };
}

// ---- onde cabe um Carretel. `menos`: o que está sendo mudado de lugar
// null, ou o que impede: 'cidadeLonge' (caiu o último, e o novo vai por perto), 'cidadeSolta' (o círculo não encosta na cidade),
// 'cidadeCheia' (Carretéis demais) ou 'cidadeComprida' (de ponta a ponta passa do que se consegue cuidar)
export function semLugarNaCidade(c, x, z, menos = null) {
  if (!c) return null;
  if (c.falta) return ate({ x: c.x, z: c.z }, x, z) > raioDe(c) ? 'cidadeLonge' : null;
  const fica = carreteisDe(c).filter((o) => !(menos && o.x === menos.x && o.z === menos.z));
  if (!fica.length) return null; // é o único: vai para onde quiserem
  if (!menos && fica.length >= C.max.carreteis) return 'cidadeCheia';
  const [a, ...outros] = fica;
  const resto = { x: a.x, z: a.z, raio: raioDe(c), outros };
  if (ate(resto, x, z) > 2 * raioDe(c)) return 'cidadeSolta';
  const { L, H } = caixaDe({ ...resto, outros: [...outros, { x, z }] });
  return Math.max(L, H) > C.comprida ? 'cidadeComprida' : null;
}
// quanto cabe de `qual` (uma lista de `max`): cada Carretel a mais traz um tanto
export const tetoDe = (c, qual) => C.max[qual] + (carreteisDe(c).length - 1) * (C.porCarretel[qual] ?? 0);
