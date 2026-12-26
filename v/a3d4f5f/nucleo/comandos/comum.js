// O que vários comandos usam para conferir um pedido.
import { GENTE, BANCADA_PERTO } from '../dados/regras.js';
import { ITENS, PECAS } from '../dados/itens.js';
import { distPeca } from '../terreno.js';
import { tirar, por, novo, temTudo } from '../bolsa.js';

export const num = (v) => typeof v === 'number' && Number.isFinite(v);
export const vaga = (lista, k) => Number.isInteger(k) && k >= 0 && k < lista.length;
export const perto = (j, x, z, d = GENTE.alcanceMao) => Math.hypot(j.x - x, j.z - z) <= d;
export const alcanca = (j, p) => distPeca(p, j.x, j.z) <= GENTE.alcanceMao - 0.4;

// há a construção pedida por perto? Fornalha só serve acesa (`tempo` é preciso para saber)
export const temBancada = (terreno, j, qual = 'bancada', tempo = 0) => {
  const r = BANCADA_PERTO + 2;
  for (let z = -r; z <= r; z++) {
    for (let x = -r; x <= r; x++) {
      const p = terreno.celas.get(`${Math.floor(j.x) + x},${Math.floor(j.z) + z}`);
      if (p?.tipo === qual && distPeca(p, j.x, j.z) <= BANCADA_PERTO && (!PECAS[qual].luz || terreno.acesa(p, tempo))) return true;
    }
  }
  return false;
};
// o mesmo para a tela mostrar: de cada construção pedida, 'perto' se serve agora ou 'apagada' se está ali sem fogo
export function oficinasPerto(terreno, j, quais, tempo) {
  const achou = {};
  const r = BANCADA_PERTO + 2;
  for (let z = -r; z <= r; z++) {
    for (let x = -r; x <= r; x++) {
      const p = terreno.celas.get(`${Math.floor(j.x) + x},${Math.floor(j.z) + z}`);
      if (!p || !quais.includes(p.tipo) || distPeca(p, j.x, j.z) > BANCADA_PERTO) continue;
      if (!PECAS[p.tipo].luz || terreno.acesa(p, tempo)) achou[p.tipo] = 'perto';
      else achou[p.tipo] ??= 'apagada';
    }
  }
  return achou;
}
// `banca: true` é a bancada; um nome é a construção com esse nome
export const temOficina = (m, j, d) => !d.banca || temBancada(m.terreno, j, d.banca === true ? 'bancada' : d.banca, m.tempo);

// a receita pode usar o que está na mão ou no corpo
export const tudoDe = (j) => [...j.bolsa, j.mao, j.corpo];
export function pagar(j, receita) {
  for (let [i, n] of Object.entries(receita)) {
    const naBolsa = j.bolsa.reduce((s, e) => s + (e?.i === i ? e.n : 0), 0);
    tirar(j.bolsa, i, Math.min(n, naBolsa));
    n -= naBolsa;
    for (const l of ['mao', 'corpo']) {
      if (n <= 0 || j[l]?.i !== i) continue;
      const leva = Math.min(n, j[l].n);
      j[l].n -= leva;
      n -= leva;
      if (!j[l].n) j[l] = null;
    }
  }
}
// o que dá para pagar e fabricar agora, mas não cabe na bolsa: sairia caindo no chão. Para a interface avisar antes
export function semVaga(j) {
  return Object.keys(ITENS).filter((i) => {
    const d = ITENS[i];
    const receita = d.receita && [d.receita, ...(d.outras ?? [])].find((r) => temTudo(tudoDe(j), r));
    if (!receita) return false;
    const copia = { bolsa: j.bolsa.map((e) => e && { ...e }), mao: j.mao && { ...j.mao }, corpo: j.corpo && { ...j.corpo } };
    pagar(copia, receita);
    return !!por(copia.bolsa, novo(i, d.rende ?? 1));
  });
}
