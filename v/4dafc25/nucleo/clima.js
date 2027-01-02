// O tempo que faz. Sai da semente e da hora, como o terreno: nada é salvo nem mandado pela rede, e todo mundo na sala vê o mesmo.
// O que ele causa está em sistemas/clima.js.
import { naCaverna } from './cavernas.js';
import { APAGA } from './dados/clima.js';
import { PECAS } from './dados/itens.js';
import { ehNoite } from './dados/regras.js';

// Um sorteio a cada `vez` segundos: com `chance`, algo começa entre `começa` segundos depois e dura `dura`. Dá perto de dois
// por dia do jogo (10 minutos), com dois a seis minutos de céu limpo entre um e outro. A primeira vez é sempre limpa.
export const CLIMA = { vez: 240, chance: 0.72, comeca: [15, 90], dura: [65, 115], sobe: 10, raio: 11 };
const TIPOS = [['neblina', 0.3], ['chuva', 0.4], ['temporal', 0.3]];
// o mesmo céu vira outra coisa conforme o chão
const LOCAL = {
  nevado: { chuva: 'neve', temporal: 'nevasca' },
  costa: { neblina: 'redemoinho', temporal: 'areia' },
  cinzas: { neblina: 'redemoinho', chuva: 'redemoinho', temporal: 'areia' },
};
export const DE_AREIA = new Set(['costa', 'cinzas']);
export const AVISOS = {
  neblina: 'Neblina subindo: os bichos enxergam menos, e você também.',
  chuva: 'Vem chuva: fogueira e tocha gastam mais rápido.',
  temporal: 'Vem temporal! Saia de onde o chão brilhar: vai cair raio.',
  neve: 'Começou a nevar: a fome aperta.',
  nevasca: 'Vem nevasca! Fique perto do fogo ou vista algo quente.',
  areia: 'Tempestade de areia! Proteja a cabeça.',
  redemoinho: 'Redemoinhos na areia! O olho deles machuca.',
};
const entre = ([a, b], k) => a + (b - a) * k;

// o que o céu faz agora: null ou { tipo, forca de 0 a 1, id }
export function ceu(terreno, tempo) {
  const fixo = terreno.climaFixo; // só o modo de teste usa
  if (fixo) return fixo === 'limpo' ? null : { tipo: fixo, forca: 1, id: 0 };
  const id = Math.floor(tempo / CLIMA.vez);
  if (id < 1) return null;
  const s = (sal) => terreno.sorte(id, 7, sal);
  if (s(701) >= CLIMA.chance) return null;
  const de = entre(CLIMA.comeca, s(702));
  const ate = de + entre(CLIMA.dura, s(703));
  const t = tempo - id * CLIMA.vez;
  if (t <= de || t >= ate) return null;
  let r = s(704);
  let [tipo] = TIPOS.find(([, p]) => (r -= p) < 0) ?? TIPOS[0];
  if (tipo === 'temporal' && id < 3) tipo = 'chuva'; // a primeira noite já é difícil
  return { tipo, forca: Math.min(1, (t - de) / CLIMA.sobe, (ate - t) / CLIMA.sobe), id };
}
// o que isso é no lugar onde se está
export function climaEm(terreno, tempo, x, z) {
  const c = naCaverna(z) ? null : ceu(terreno, tempo);
  if (!c) return null;
  const bioma = terreno.bioma(x, z);
  return { ...c, tipo: LOCAL[bioma]?.[c.tipo] ?? c.tipo, bioma };
}
// ---- o fogo no tempo ruim
// quantos segundos a mais o céu come deste fogo por segundo, agora; 0 se nada
export function comeDoFogo(terreno, p, tempo) {
  if (!PECAS[p.tipo].cozinha || p.vila || terreno.coberto(p.x, p.z)) return 0;
  const c = climaEm(terreno, tempo, p.x, p.z);
  return c ? (APAGA[c.tipo] ?? 0) * c.forca : 0;
}
// quanto o fogo dura de verdade: { s, molha }. Conta só o tempo que já está fazendo, até ele passar; `molha` é o tipo dele, ou null
export function quantoDura(terreno, p, tempo) {
  let resta = terreno.resta(p, tempo);
  if (!(resta > 0) || resta === Infinity || !comeDoFogo(terreno, p, tempo)) return { s: resta, molha: null };
  const { id } = ceu(terreno, tempo);
  const { tipo: molha } = climaEm(terreno, tempo, p.x, p.z);
  let s = 0;
  for (;;) {
    const c = ceu(terreno, tempo + s);
    if (c?.id !== id) return { s: s + resta, molha }; // passou: daqui em diante, o gasto de sempre
    const gasta = 1 + APAGA[molha] * c.forca;
    if (resta <= gasta) return { s: s + resta / gasta, molha };
    resta -= gasta;
    s++;
  }
}
// tempestade de areia e nevasca seguram o passo
export const passoNoClima = (c) => (c && (c.tipo === 'areia' || c.tipo === 'nevasca') ? 1 - 0.2 * c.forca : 1);

// ---- redemoinhos: passeiam pela areia, no máximo um a cada pedaço de 22 blocos
const CASA = 22;
export const REDEMOINHO = { raio: 3, gira: 3.1, puxa: 0.9 };
export function redemoinhos(terreno, tempo, x, z, longe = 26) {
  const c = ceu(terreno, tempo);
  if (!c || c.forca < 0.15) return [];
  const lista = [];
  const n = Math.ceil(longe / CASA);
  const [cx, cz] = [Math.round(x / CASA), Math.round(z / CASA)];
  for (let i = cx - n; i <= cx + n; i++)
    for (let j = cz - n; j <= cz + n; j++) {
      if (terreno.sorte(i, j, 720 + (c.id % 50)) > 0.6) continue;
      const f = terreno.sorte(i, j, 721) * 6.283;
      const p = { x: i * CASA + Math.sin(tempo * 0.21 + f) * 8, z: j * CASA + Math.cos(tempo * 0.16 + f * 2) * 8 };
      if (Math.hypot(p.x - x, p.z - z) > longe) continue;
      const bioma = terreno.bioma(p.x, p.z);
      if (!DE_AREIA.has(bioma) || !['redemoinho', 'areia'].includes(LOCAL[bioma][c.tipo] ?? c.tipo) || terreno.margem(p.x, p.z) < 0.01) continue;
      lista.push({ ...p, id: `${i},${j}`, forca: c.forca, bioma });
    }
  return lista;
}
// para onde o redemoinho empurra quem está dentro, em blocos por segundo; é mais fraco que o passo, então sempre dá para sair
export function empurrao(terreno, tempo, x, z) {
  let vx = 0;
  let vz = 0;
  if (!DE_AREIA.has(terreno.bioma(x, z)) || terreno.coberto?.(x, z)) return null;
  for (const r of redemoinhos(terreno, tempo, x, z, REDEMOINHO.raio)) {
    const dx = r.x - x;
    const dz = r.z - z;
    const d = Math.hypot(dx, dz) || 1;
    const k = r.forca * Math.min(1, (REDEMOINHO.raio - d) / 1.2);
    vx += ((-dz / d) * REDEMOINHO.gira + (dx / d) * REDEMOINHO.puxa) * k;
    vz += ((dx / d) * REDEMOINHO.gira + (dz / d) * REDEMOINHO.puxa) * k;
  }
  return vx || vz ? { x: vx, z: vz } : null;
}

// ---- raios do temporal: a hora de cada um sai da semente. Devolve há quantos segundos caiu o último, ou null
export function raio(terreno, tempo) {
  const c = ceu(terreno, tempo);
  if (c?.tipo !== 'temporal' || c.forca < 0.6) return null;
  const k = Math.floor(tempo / CLIMA.raio);
  if (terreno.sorte(k, 9, 711) > 0.75) return null;
  const ha = tempo - (k + terreno.sorte(k, 9, 712) * 0.7) * CLIMA.raio;
  return ha >= 0 ? { ha, id: k, noite: ehNoite(tempo) } : null;
}
