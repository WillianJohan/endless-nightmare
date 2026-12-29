// Onde cai cada número de dano: os que saem juntos no mesmo lugar se espalham para os lados e, depois, para cima.
export const DURA = 0.75;
const PERTO = 1.5;
const LADOS = [0, 1, -1, 2, -2];

// `vivos` é a lista dos que ainda estão na tela (a função a mantém); devolve o desvio em blocos
export function lugarDoNumero(vivos, x, z, t) {
  let n = 0;
  for (const v of vivos) if (t - v.t < DURA && t >= v.t) vivos[n++] = v;
  vivos.length = n;
  const usados = new Set(vivos.filter((v) => Math.hypot(v.x - x, v.z - z) < PERTO).map((v) => v.k));
  let k = 0;
  while (usados.has(k)) k++;
  vivos.push({ x, z, t, k });
  return { lado: LADOS[k % LADOS.length], alto: Math.floor(k / LADOS.length) * 0.6 };
}
