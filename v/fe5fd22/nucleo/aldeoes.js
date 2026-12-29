// Quem mora na vila de duendes (bicho `duende` com `aldeao`, o id da vila): passeia pelos caminhos, para nas bancas e nas portas,
// conversa e troca coisas, a qualquer hora e sem precisar de ninguém. De quem quebrou a trégua foge, ou tenta roubar. Quem os faz
// aparecer e sumir é sistemas/aldeias.js.
import { PASSO } from './dados/regras.js';
import { BICHOS } from './dados/bichos.js';
import { ALDEIA } from './dados/aldeias.js';
import { aldeiaEm, devendo } from './tregua.js';
import { fugir, maisPerto, rumar } from './andar.js';
import { JEITO, temNaBolsa } from './monstrinhos.js';

const dist = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
const entre = (m, [a, b]) => a + m.sorte() * (b - a);
const um = (m, l) => l[Math.floor(m.sorte() * l.length)];
const olhar = (b, p) => (b.a = Math.atan2(p.z - b.z, p.x - b.x));

// de onde está até o destino, pelos caminhos da vila: [{ x, z }]
function rota(v, de, ate) {
  const chave = (x, z) => `${x},${z}`;
  const livres = new Set(v.caminhos.map(([x, z]) => chave(x, z)));
  const maisJunto = (p) => v.caminhos.reduce((m, c) => (!m || Math.hypot(c[0] + 0.5 - p.x, c[1] + 0.5 - p.z) < Math.hypot(m[0] + 0.5 - p.x, m[1] + 0.5 - p.z) ? c : m), null);
  const [a, z] = [maisJunto(de), maisJunto(ate)];
  if (!a || !z) return [];
  const veio = new Map([[chave(...a), null]]);
  const fila = [a];
  for (const p of fila) {
    if (p[0] === z[0] && p[1] === z[1]) break;
    for (const [i, j] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const c = chave(p[0] + i, p[1] + j);
      if (!livres.has(c) || veio.has(c)) continue;
      veio.set(c, p);
      fila.push([p[0] + i, p[1] + j]);
    }
  }
  const saida = [];
  for (let q = z; q; q = veio.get(chave(...q))) saida.unshift({ x: q[0] + 0.5, z: q[1] + 0.5 });
  return saida;
}

// o próximo lugar: uma banca, uma porta ou um canto do terreiro. `olha`: para onde se vira ao chegar
function escolher(m, b, v) {
  const s = m.sorte();
  const banca = um(m, v.trabalhos.filter((t) => t.tipo === 'feira'));
  let alvo;
  let olha = null;
  if (banca && s < 0.5) {
    alvo = { x: banca.x + (m.sorte() - 0.5), z: banca.z };
    olha = { x: alvo.x, z: banca.z - 1 };
  } else if (s < 0.7 && v.casas.length) alvo = um(m, v.casas).porta;
  else {
    const praca = v.caminhos.filter(([x, z]) => Math.hypot(x + 0.5 - v.x, z + 0.5 - v.z) <= v.praca.raio);
    const [x, z] = um(m, praca.length ? praca : v.caminhos);
    alvo = { x: x + 0.5, z: z + 0.5 };
  }
  Object.assign(b, { faz: 'vai', rota: rota(v, b, alvo), olha, t: 14 });
}

function parar(m, b, seg = entre(m, ALDEIA.para)) {
  Object.assign(b, { faz: 'para', t: seg, rota: null });
}

// alguém chegou à banca: o morador mais perto dela vem atender
export function atender(m, v, banca, j) {
  let quem = null;
  for (const b of m.bichos.values())
    if (b.aldeao === v.id && !(b.bravo > 0) && !b.golpe && !b.arisco && (!quem || dist(b, banca) < dist(quem, banca))) quem = b;
  if (!quem) return;
  if (dist(quem, banca) < 2) {
    parar(m, quem);
    olhar(quem, j);
  } else Object.assign(quem, { faz: 'vai', rota: rota(v, quem, banca), olha: { x: j.x, z: j.z }, t: 14 });
}

// puxa assunto com quem estiver ao lado; às vezes vira troca
function prosear(m, b) {
  const c = ALDEIA.prosa;
  let o = null;
  for (const q of m.bichos.values())
    if (q !== b && q.aldeao === b.aldeao && !(q.prosaEm > m.tempo) && !(q.bravo > 0) && !q.golpe && dist(q, b) < c.perto) o = q;
  if (!o) return;
  parar(m, b, 4);
  parar(m, o, 4);
  olhar(b, o);
  olhar(o, b);
  b.prosaEm = m.tempo + entre(m, c.cada);
  o.prosaEm = m.tempo + entre(m, c.cada);
  // `k`: 0 conversa, 1 troca; `n`: qual; `f`: o fecho da troca
  const k = m.sorte() < c.escambo ? 1 : 0;
  const n = Math.floor(m.sorte() * (k ? c.trocas : c.falas).length);
  m.evento('prosa', b.x, b.z, { b: b.id, com: o.id, k, n });
  o.responde = { t: c.responde, k, n, ...(k && { f: Math.floor(m.sorte() * c.fecho.length) }) };
}

export function aldear(m, b, gente) {
  const f = BICHOS[b.tipo].dia;
  b.dor = Math.max(0, (b.dor ?? 0) - PASSO);
  b.espera = Math.max(0, (b.espera ?? 0) - PASSO);
  b.bravo = Math.max(0, (b.bravo ?? 0) - PASSO);
  b.imune = Math.max(0, (b.imune ?? 0) - PASSO);
  if (b.atordoado > 0) return void (b.atordoado -= PASSO);
  // o bote já armado vai até o fim
  if (b.golpe) return void JEITO.duende(m, b, f, gente);

  const centro = { x: b.cx, z: b.cz };
  const casa = aldeiaEm(m, centro);
  if (!casa) return;
  const v = m.terreno.vilas.dados(casa);

  // apanhou: corre de quem bateu por uns segundos
  const agressor = b.bravo > 8 && gente.find((j) => j.id === b.alvo);
  const devedor = agressor || maisPerto(b, gente.filter((j) => !(j.paz > 0) && devendo(m, b.aldeao, j) && aldeiaEm(m, j)), f.ve);
  if (devedor && dist(b, centro) < v.raio + 2) {
    if (!agressor && !b.leva && !(b.espera > 0) && !(b.bravo > 0) && temNaBolsa(devedor)) {
      b.arisco = true;
      return void JEITO.duende(m, b, f, [devedor]);
    }
    b.est = undefined;
    b.rodeia = null;
    if (dist(b, devedor) < ALDEIA.foge || agressor) {
      b.arisco = true;
      b.rota = null;
      return fugir(m, b, Math.atan2(b.z - devedor.z, b.x - devedor.x), f.vel * 0.8);
    }
  }
  if (b.arisco) {
    Object.assign(b, { arisco: false, est: undefined, rodeia: null });
    parar(m, b, 1);
  }
  // fugindo, pode ter saído: volta para casa
  if (dist(b, centro) > v.raio && !b.rota?.length) Object.assign(b, { faz: 'vai', rota: rota(v, b, v.praca), olha: null, t: 14 });

  if (b.responde && (b.responde.t -= PASSO) <= 0) {
    const { k, n, f: fim } = b.responde;
    b.responde = null;
    m.evento('prosa', b.x, b.z, { b: b.id, k, n, r: 1, ...(k && { f: fim }) });
  }
  b.t -= PASSO;
  if (b.faz === 'vai') {
    const p = b.rota?.[0];
    if (p && dist(b, p) < 0.45) b.rota.shift();
    if (!b.rota?.length || b.t < 0) {
      if (b.olha) olhar(b, b.olha);
      parar(m, b);
    } else rumar(m, b, b.rota[0].x, b.rota[0].z, f.vel * ALDEIA.anda);
    return;
  }
  if (b.t < 0) return escolher(m, b, v);
  if (!(b.prosaEm > m.tempo) && m.passos % 10 === 0) prosear(m, b);
}
