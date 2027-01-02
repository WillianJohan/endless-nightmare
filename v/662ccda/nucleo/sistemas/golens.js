// Os golens no mundo: aparecem com o lugar que guardam (uma vila, ou o altar da base), somem com ele e são guardados com ele.
import { PECAS } from '../dados/itens.js';
import { GOLEM, GOLEM_DE_BASE, GOLEM_DE_VILA } from '../dados/golem.js';
import { camadaDe } from '../andares.js';
import { chaveDe } from '../terreno.js';
import { anotar, passoGolens } from '../golem.js';
import { perdoar } from '../lado.js';

const PERTO = 34; // a quantos blocos da cerca alguém faz o golem da vila aparecer
const FOLGA = 20; // e quanto mais longe ele some

const base = (m, g) => ({ golem: true, a: Math.PI / 2, espera: 0, golpe: null, alvo: null, hostil: false, preso: 0, descansa: m.sorte() * 3, postos: [], ...g });
// o ponto livre mais perto
function livre(m, x, z) {
  for (let d = 0; d < 9; d += 0.75)
    for (let k = 0; k < (d ? 12 : 1); k++) {
      const p = { x: x + Math.cos((k * Math.PI) / 6) * d, z: z + Math.sin((k * Math.PI) / 6) * d };
      if (!m.terreno.solido(p.x, p.z, 0.45, m.tempo)) return p;
    }
  return { x, z };
}

function daVila(m, v) {
  const f = GOLEM_DE_VILA[v.tipo];
  if (!f || !m.terreno.chunks.has(chaveDe(v.x, v.z))) return;
  for (let k = 0; k < f.quantos; k++) {
    const lugar = `${v.id}/${k}`;
    const id = `g:${lugar}`;
    if (m.golens.has(id)) continue;
    const s = m.golensDeVila.get(lugar);
    if (s?.volta > m.tempo) continue;
    if (s?.volta) m.golensDeVila.delete(lugar);
    const a = (k / f.quantos) * Math.PI * 2 + 0.8;
    const onde = livre(m, v.x + Math.cos(a) * 4.5, v.z + Math.sin(a) * 4.5);
    m.golens.set(id, base(m, {
      id, lugar, vila: v.id, casa: { x: v.x, z: v.z }, territorio: f.territorio ?? v.raio + f.folga, ronda: 5, passo: k,
      postos: f.territorio ? [] : v.guardas.map(({ x, z }) => ({ x, z })), ...onde, cheia: f.vida, vida: f.vida * (s?.v ?? 1), sara: f.sara, volta: f.volta,
    }));
  }
}
function daBase(m, p) {
  const id = `g:${p.id}`;
  const casa = { x: p.x + 0.5, z: p.z + 0.5 };
  const ja = m.golens.get(id);
  if (ja) return void (ja.casa = casa); // o altar pode ter mudado de lugar
  const s = p.golem;
  const la = s && Math.hypot(s.x - casa.x, s.z - casa.z) < GOLEM_DE_BASE.territorio + GOLEM.sai ? s : { x: casa.x, z: casa.z + 1.3 };
  const g = base(m, {
    id, peca: p.id, casa, territorio: GOLEM_DE_BASE.territorio, ronda: GOLEM_DE_BASE.ronda, ...livre(m, la.x, la.z),
    cheia: GOLEM_DE_BASE.vida, vida: GOLEM_DE_BASE.vida * (s?.v ?? 1),
  });
  m.golens.set(id, g);
  if (s) return;
  anotar(m, g);
  m.evento('golemAcordou', g.x, g.z, { b: id });
}
function tirar(m, g) {
  anotar(m, g);
  m.golens.delete(g.id);
}
function conferir(m) {
  for (const g of [...m.golens.values()]) {
    if (g.vila) {
      if (!m.presentes.some((j) => Math.hypot(j.x - g.casa.x, j.z - g.casa.z) < g.territorio + PERTO + FOLGA)) tirar(m, g);
    } else if (!m.terreno.peca(g.peca)) m.golens.delete(g.id); // desmontado, movido para outro chunk ou quebrado
  }
  for (const j of m.presentes) if (camadaDe(j.z) === 0) for (const v of m.terreno.vilasPerto(j.x, j.z, PERTO)) daVila(m, v);
  for (const chave of m.terreno.chunks.keys())
    for (const p of Object.values(m.terreno.registros.get(chave)?.pecas ?? {})) if (PECAS[p.tipo].golem) daBase(m, p);
}

export const golens = {
  nome: 'golens',
  iniciar(m, dados) {
    m.golens = new Map();
    m.golensDeVila = new Map(Object.entries(dados.golens ?? {})); // só os machucados ({ v }) e os caídos ({ volta })
    m.culpas = new Map(); // por vila, quem a atacou (lado.js)
  },
  passo(m) {
    if (m.passos % 20 === 0) {
      perdoar(m);
      conferir(m);
    }
    if (m.golens.size) passoGolens(m);
  },
  aoSoltarChunk(m, c) {
    for (const g of [...m.golens.values()]) if ((g.peca ? g.peca.split('|')[0] : chaveDe(g.casa.x, g.casa.z)) === c.chave) tirar(m, g);
  },
  guardar(m) {
    for (const g of m.golens.values()) anotar(m, g);
  },
  cabecalho(m) {
    // o que já teria voltado não precisa ficar no arquivo
    const lista = [...m.golensDeVila].filter(([, s]) => s.v || s.volta > m.tempo);
    return lista.length ? { golens: Object.fromEntries(lista) } : {};
  },
};
