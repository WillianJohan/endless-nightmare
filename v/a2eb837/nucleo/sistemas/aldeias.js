// A vila de duendes no mundo: os moradores aparecem quando há gente por perto e somem sem ela (não são guardados: o que um deles
// roubou está em `m.roubos`), e a trégua abre com o mundo e vai no cabeçalho salvo.
import { ALDEIA } from '../dados/aldeias.js';
import { BICHOS } from '../dados/bichos.js';
import { camadaDe } from '../andares.js';
import { chaveDe } from '../terreno.js';
import { lembrarRoubo } from '../roubos.js';
import { limparTreguas } from '../salvo/mundo/treguas.js';
import { limparFeiras } from '../salvo/mundo/feiras.js';
import { diaDe } from '../dados/regras.js';

function povoar(m, v) {
  const casa = chaveDe(v.x, v.z);
  if (!m.terreno.chunks.has(casa)) return;
  const [min, max] = ALDEIA.moradores;
  const quantos = Math.min(max, Math.max(min, v.casas.length + 1));
  for (let k = 0; k < quantos; k++) {
    // no formato dos ids de morador, numa faixa que o gerador não usa
    const id = `${v.x}_${v.z}_${9000 + k}`;
    if (m.bichos.has(id) || m.aldeoesFora.get(id) > m.tempo) continue;
    m.aldeoesFora.delete(id);
    const [x, z] = v.caminhos[Math.floor(m.sorte() * v.caminhos.length)];
    const b = {
      id, area: 'aldeia', tipo: 'duende', aldeao: v.id, roupa: ALDEIA.roupas[k % ALDEIA.roupas.length], casa, cx: v.x, cz: v.z,
      x: x + 0.5, z: z + 0.5, a: m.sorte() * Math.PI * 2, virou: false, vida: BICHOS.duende.dia.vida, faz: 'para', t: m.sorte() * 4, espera: 0,
    };
    lembrarRoubo(m, b);
    m.bichos.set(id, b);
  }
}

export const aldeias = {
  nome: 'aldeias',
  iniciar(m, dados) {
    m.treguas = new Map(Object.entries(limparTreguas(dados.treguas)).map(([v, l]) => [v, new Set(l)]));
    m.feiras = new Map(Object.entries(limparFeiras(dados.feiras))); // vila -> { dia, feitas: { oferta: vezes } }, em comandos/feira.js
    m.aldeoesFora = new Map(); // id de quem caiu -> quando volta
  },
  passo(m) {
    if (m.passos % 20 !== 0) return;
    for (const j of m.presentes)
      if (camadaDe(j.z) === 0) for (const v of m.terreno.vilasPerto(j.x, j.z, ALDEIA.perto)) if (v.tipo === ALDEIA.tipo) povoar(m, v);
    for (const b of m.bichos.values())
      if (b.aldeao && !m.presentes.some((j) => Math.hypot(j.x - b.cx, j.z - b.cz) < ALDEIA.perto + ALDEIA.folga + 14)) m.bichos.delete(b.id);
  },
  cabecalho(m) {
    const hoje = [...m.feiras].filter(([, f]) => f.dia === diaDe(m.tempo) && Object.keys(f.feitas).length);
    return {
      ...(m.treguas.size && { treguas: Object.fromEntries([...m.treguas].map(([v, q]) => [v, [...q]])) }),
      ...(hoje.length && { feiras: Object.fromEntries(hoje) }),
    };
  },
};
