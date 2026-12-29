// A trégua da vila de duendes: lá dentro nenhum duende rouba, nem o que veio atrás. Quem bate num duende lá dentro a perde, só
// naquela vila e só ela, até fazer as pazes. Fica em `m.treguas` (vila -> ids de quem quebrou), que é salvo com o mundo.
import { ALDEIA } from './dados/aldeias.js';

const BEIRA = 2; // quanto para fora da cerca ainda é a vila

// a vila de duendes em que o ponto está, ou null
export const aldeiaEm = (m, o) => m.terreno.vilas.perto(o.x, o.z, BEIRA).find((v) => v.ficha.tipo === ALDEIA.tipo) ?? null;
export const devendo = (m, vila, j) => !!m.treguas.get(vila)?.has(j.id);
// o duende `b` está proibido de roubar `j`? Vale se qualquer um dos dois estiver numa vila em que `j` não deve nada
export function emTregua(m, b, j) {
  const v = aldeiaEm(m, j) ?? aldeiaEm(m, b);
  return !!v && !devendo(m, v.id, j);
}
// `j` acertou o duende `b`
export function bateuEmDuende(m, b, j) {
  const v = aldeiaEm(m, b) ?? aldeiaEm(m, j);
  if (!v || devendo(m, v.id, j)) return;
  if (!m.treguas.has(v.id)) m.treguas.set(v.id, new Set());
  m.treguas.get(v.id).add(j.id);
  m.evento('tregua', j.x, j.z, { j: j.id, v: v.id });
}
// o comércio chama quando a pessoa paga. Devolve false se ela não devia nada ali
export function fazerPazes(m, vila, j) {
  const quem = m.treguas.get(vila);
  if (!quem?.delete(j.id)) return false;
  if (!quem.size) m.treguas.delete(vila);
  for (const b of m.bichos.values()) if (b.tipo === 'duende' && b.alvo === j.id) Object.assign(b, { alvo: null, bravo: 0, golpe: null, rodeia: null, est: undefined });
  m.evento('pazes', j.x, j.z, { j: j.id, v: vila });
  return true;
}
