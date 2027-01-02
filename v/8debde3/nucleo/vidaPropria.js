// O amigo solto cuida da própria vida: passeia, cata, caça, descansa, e de noite fica no fogo (acende o dele se não houver).
// Quando se cansa, vai embora; quem o traz de volta é nucleo/amizade.js.
import { CHUNK, PASSO, ehNoite } from './dados/regras.js';
import { voltaDe } from './volta.js';
import { BICHOS } from './dados/bichos.js';
import { COISAS } from './dados/biomas.js';
import { ESTOQUE, AMIZADE as A, TROCAS, VIAJANTE as V } from './dados/viajantes.js';
import { PECAS } from './dados/itens.js';
import { ehAmigo, reconhecer } from './amizade.js';
import { ameacas, brigar, entre, fogoPerto, ir, longe, maisPerto, olhar, partir, um } from './viajantes.js';

const curar = (v, vezes = 1) => {
  v.vida = Math.min(V.vida[v.humor], v.vida + V.cura * vezes * PASSO);
};

// ---- a noite
function acender(m, v) {
  if (m.tempo < (v.tentaFogo ?? 0)) return false;
  v.tentaFogo = m.tempo + 3;
  const { luz, vida } = PECAS.fogueira;
  for (let k = 0; k < 8; k++) {
    const x = Math.floor(v.x + Math.cos((k * Math.PI) / 4) * 1.6);
    const z = Math.floor(v.z + Math.sin((k * Math.PI) / 4) * 1.6);
    const meio = { x: x + 0.5, z: z + 0.5 };
    // longe de construção, para não se meter na casa de ninguém, e sem ninguém no lugar
    if (m.terreno.pecaPerto(x, z, 2) || !m.terreno.cabe('fogueira', x, z, m.tempo)) continue;
    if ([...m.vivos, ...m.bichos.values(), v].some((o) => longe(o, meio) < 0.9)) continue;
    const p = { id: `${Math.floor(x / CHUNK)},${Math.floor(z / CHUNK)}|c${m.prox++}`, tipo: 'fogueira', x, z, vida, fogo: { r: luz.nasce, em: m.tempo } };
    m.terreno.por(p);
    v.fogo = p.id;
    m.evento('construiu', meio.x, meio.z, { v: v.id, tipo: p.tipo });
    return true;
  }
  return false;
}
// a fogueira dele não apaga enquanto ele estiver ao lado
function reacender(m, v) {
  const p = v.fogo && m.terreno.peca(v.fogo);
  if (!p?.fogo || m.terreno.resta(p, m.tempo) > 20 || longe(v, p) > 4) return;
  p.fogo = { r: PECAS.fogueira.luz.nasce, em: m.tempo };
  m.terreno.pecaMudou(p);
  m.evento('abasteceu', p.x + 0.5, p.z + 0.5);
}
function passarNoite(m, v) {
  v.faz = null;
  reacender(m, v);
  const fogo = fogoPerto(m, v, 22);
  if (fogo) {
    if (longe(v, fogo) > 2.2) return ir(m, v, fogo.x, fogo.z, V.vel.passeio);
    curar(v);
    return olhar(v, fogo);
  }
  // sem lugar para acender aqui, procura outro
  if (!acender(m, v)) passear(m, v, (v.rota ??= umLugar(m, v)));
}

// ---- o dia
function umLugar(m, v) {
  for (let k = 0; k < 10; k++) {
    const a = m.sorte() * Math.PI * 2;
    const d = 3 + m.sorte() * (A.anda - 3);
    const p = { x: v.casa.x + Math.cos(a) * d, z: v.casa.z + Math.sin(a) * d };
    if (!m.terreno.naAgua(p.x, p.z) && !m.terreno.solido(p.x, p.z, V.raio, m.tempo)) return p;
  }
  return { x: v.x, z: v.z };
}
function passear(m, v, p) {
  if (longe(v, p) < 0.8 || v.preso > 3) {
    v.rota = null;
    v.preso = 0;
    return true;
  }
  ir(m, v, p.x, p.z, V.vel.passeio);
  return false;
}
// planta ou coisa solta na natureza, longe de construção: o que está na horta ou no quintal de alguém fica
function oQueCatar(m, v) {
  const achou = [];
  const [vx, vz] = [Math.floor(v.x), Math.floor(v.z)];
  for (let z = vz - A.procura; z <= vz + A.procura; z++)
    for (let x = vx - A.procura; x <= vx + A.procura; x++) {
      const o = m.terreno.coisaEm(x, z);
      if (o && !o.tirado && COISAS[o.tipo].da && !COISAS[o.tipo].abre && !COISAS[o.tipo].passagem) achou.push({ x: x + 0.5, z: z + 0.5 });
    }
  const livre = achou.filter((p) => !m.terreno.pecaPerto(Math.floor(p.x), Math.floor(p.z), 3));
  return maisPerto(v, livre, A.procura);
}
const presas = (m) => [...m.bichos.values()].filter((b) => {
  const f = BICHOS[b.tipo];
  return !b.sumido && !b.morreu && !b.virou && f.dia.foge && f.larga.carne && !f.voa && !m.terreno.naAgua(b.x, b.z);
});
// cada coisa que ele faz: `acha` diz com que começa (null: não dá agora) e `segue` devolve se terminou
const FAZERES = {
  passear: { acha: umLugar, segue: passear },
  catar: {
    acha: oQueCatar,
    segue(m, v, f) {
      if (longe(v, f) > 1.2) return ir(m, v, f.x, f.z, V.vel.passeio), v.preso > 3;
      const o = m.terreno.coisaEm(f.x, f.z);
      if (!o || o.tirado) return true;
      olhar(v, f);
      m.terreno.tirar(o.x, o.z, m.tempo + voltaDe(o.tipo));
      // o que ele acha vira mercadoria
      const oferta = um(m, v.ofertas.filter(([t]) => !TROCAS[t].de)); // as trocas só do tipo dele não se refazem catando
      if (oferta) oferta[1] = Math.min(ESTOQUE[1], oferta[1] + 1);
      m.evento('catou', f.x, f.z, { v: v.id });
      return true;
    },
  },
  cacar: {
    acha: (m, v) => {
      const b = maisPerto(v, presas(m), A.procura);
      return b && { id: b.id };
    },
    segue(m, v, f) {
      const b = m.bichos.get(f.id);
      if (!b || b.morreu || b.sumido || b.virou || longe(v, b) > A.procura * 1.6) return true;
      brigar(m, v, b, V.vel.segue);
      return false;
    },
  },
  descansar: {
    acha: () => ({}),
    segue(m, v) {
      curar(v, 3);
      return false;
    },
  },
};
function escolher(m, v) {
  const opcoes = Object.entries(A.faz).filter(([t]) => t !== v.fez);
  let s = m.sorte() * opcoes.reduce((n, [, [peso]]) => n + peso, 0);
  let [t] = opcoes.find(([, [peso]]) => (s -= peso) < 0) ?? opcoes[0];
  let que = FAZERES[t].acha(m, v);
  if (!que) [t, que] = ['passear', umLugar(m, v)];
  v.preso = 0;
  v.fez = t;
  v.faz = { t, x: que.x, z: que.z, id: que.id, ate: m.tempo + entre(m, [0.7, 1]) * A.faz[t][1] };
}

export function vidaPropria(m, v, gente) {
  const amigos = gente.filter((j) => ehAmigo(v, j.id));
  const j = maisPerto(v, amigos, 9);
  const noite = ehNoite(m.tempo);
  if (j) reconhecer(m, v, amigos);
  // bicho ou bandido em cima do amigo: ajuda, se não estiver bravo com ele
  const perigo = j && !noite && !v.bravo[j.id] && maisPerto(v, ameacas(m, v, j), 9);
  if (perigo) return brigar(m, v, perigo, V.vel.segue);
  if (j && v.conversa > m.tempo && longe(v, j) < V.conversa + 1) return olhar(v, j);
  if (noite) return passarNoite(m, v);
  if (v.indo || m.tempo > (v.ficaAte ?? 0)) {
    v.faz = null;
    v.indo = true;
    return partir(m, v, gente);
  }
  curar(v);
  // de quem ele está bravo, se afasta; para o outro, dá uma paradinha
  if (j && v.bravo[j.id] && longe(v, j) < 5) {
    v.faz = null;
    return ir(m, v, v.x * 2 - j.x, v.z * 2 - j.z, V.vel.passeio);
  }
  const junto = j && longe(v, j) < 3.2;
  v.parado = junto ? Math.min(A.paradinha * 2, (v.parado ?? 0) + PASSO) : Math.max(0, (v.parado ?? 0) - PASSO);
  if (junto && v.parado < A.paradinha && v.faz?.t !== 'cacar') {
    v.faz = null;
    return olhar(v, j);
  }
  if (!v.faz) escolher(m, v);
  if (m.tempo > v.faz.ate || FAZERES[v.faz.t].segue(m, v, v.faz)) v.faz = null;
}
