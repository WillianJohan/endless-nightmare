// As casas caídas: quais blocos de parede formam cada uma, a cor do pano e quais paredes estão baixas agora. Com a pessoa dentro
// da casa, ou tampada por uma parede, o lado da câmera desce até o rodapé. É só desenho: a parede continua barrando igual.
import { DIRS } from './cercas.js';
import { PANOS } from './arte/desenhos/muros.js';

const ALTO = { muro: 1.95, murete: 0.55 };
export const MURO = new Set(Object.keys(ALTO));
export const RODAPE = 0.3;
const DURA = 0.2; // segundos para descer ou subir
const PERTO = 14; // até onde se segue uma casa, em blocos
// Cada regra tem dois limites, o de descer e o de continuar embaixo: na beira entre um e outro a parede não fica indo e voltando.
// `vira`: quanto o lado de fora olha para a câmera (0 de perfil, 1 de frente)
const VIRA = [0.3, 0.18];
const DENTRO = [0, 0.35]; // folga em volta da casa
const COBRE = { lado: [0.62, 0.9], sobra: [0.35, 0.1] };

const tipoEm = (t, x, z) => {
  const c = t.coisaEm(x, z);
  return c && !c.tirado && MURO.has(c.tipo) ? c.tipo : null;
};
// altura de cada bloco: aqui e ali a parede perdeu um pedaço do alto
function alturaCheia(t, x, z, tipo) {
  const q = t.sorte(x, z, 110);
  if (tipo === 'murete') return ALTO.murete + (q < 0.2 ? 0.16 : 0);
  return ALTO.muro - (q < 0.13 ? 0.34 : 0);
}
const estado = () => ({ baixo: false, k: 0 });

// os blocos ligados a (x, z) por passos de até `passo` blocos, entre os que `serve` aceita
function ligados(x, z, passo, serve) {
  const visto = new Map([[`${x},${z}`, [x, z]]]);
  for (const [a, b] of visto.values())
    for (let dz = -passo; dz <= passo; dz++)
      for (let dx = -passo; dx <= passo; dx++) {
        const p = [a + dx, b + dz];
        if (!visto.has(p.join()) && serve(...p)) visto.set(p.join(), p);
      }
  return visto;
}

// { pano, x0, z0, x1, z1, blocos, lados, divisorias }. Um vão de um bloco ainda é a mesma casa, para a divisória solta de dentro
// entrar. Cada bloco guarda em `partes` o que manda na altura dele: os lados da casa de que faz parte (na ordem de DIRS) ou a
// divisória
export function montarCasa(t, x, z) {
  const perto = (a, b) => Math.abs(a - x) <= PERTO && Math.abs(b - z) <= PERTO;
  const celas = ligados(x, z, 2, (a, b) => perto(a, b) && tipoEm(t, a, b));
  const l = [...celas.values()];
  const xs = l.map((p) => p[0]);
  const zs = l.map((p) => p[1]);
  const casa = {
    x0: Math.min(...xs), x1: Math.max(...xs), z0: Math.min(...zs), z1: Math.max(...zs),
    blocos: new Map(), lados: DIRS.map(estado), divisorias: [], t: null
  };
  // o pano sai do bloco mais ao norte
  const [a, b] = l.reduce((m, p) => (p[1] < m[1] || (p[1] === m[1] && p[0] < m[0]) ? p : m));
  casa.pano = Math.floor(t.sorte(a, b, 111) * PANOS.length) % PANOS.length;
  for (const [k, [i, j]] of celas) {
    const beira = [i === casa.x1, j === casa.z1, i === casa.x0, j === casa.z0];
    const alto = alturaCheia(t, i, j, tipoEm(t, i, j));
    casa.blocos.set(k, { x: i, z: j, alto, partes: casa.lados.filter((_, q) => beira[q]), viz: null });
  }
  const { blocos } = casa;
  for (const o of blocos.values()) {
    o.viz = DIRS.map(([dx, dz]) => blocos.get(`${o.x + dx},${o.z + dz}`) ?? null);
    if (o.partes.length) continue;
    const d = estado();
    const juntos = ligados(o.x, o.z, 1, (i, j) => blocos.get(`${i},${j}`)?.partes.length === 0);
    const meus = [...juntos.keys()].map((k) => blocos.get(k));
    for (const p of meus) p.partes = [d];
    d.x = meus.reduce((s, p) => s + p.x + 0.5, 0) / meus.length;
    d.z = meus.reduce((s, p) => s + p.z + 0.5, 0) / meus.length;
    casa.divisorias.push(d);
  }
  return casa;
}

// As casas já montadas de um terreno. Quando chega ou sai um chunk a conta recomeça, e a casa refeita herda as alturas de agora
const indices = new WeakMap();
export function casaEm(t, x, z) {
  let g = indices.get(t);
  if (g?.chunks !== t.chunks.size) indices.set(t, (g = { chunks: t.chunks.size, de: new Map(), antes: g?.de }));
  const chave = `${x},${z}`;
  let casa = g.de.get(chave);
  if (!casa) {
    casa = montarCasa(t, x, z);
    const velha = g.antes?.get(chave);
    if (velha) {
      casa.t = velha.t;
      velha.lados.forEach((s, i) => Object.assign(casa.lados[i], s));
      if (velha.divisorias.length === casa.divisorias.length)
        velha.divisorias.forEach(({ baixo, k }, i) => Object.assign(casa.divisorias[i], { baixo, k }));
    }
    for (const k of casa.blocos.keys()) if (!g.de.has(k)) g.de.set(k, casa);
  }
  return casa;
}

const lim = (par, s) => par[s.baixo ? 1 : 0];
// o bloco { x, z, alto } está na frente da pessoa e sobe até o corpo dela? `lado`: até onde ele conta para os lados
export function cobre(o, s, { F, R, seno }, quem, lado = COBRE.lado) {
  const dx = o.x + 0.5 - quem.x;
  const dz = o.z + 0.5 - quem.z;
  const d = -(dx * F.x + dz * F.z);
  return d > 0 && Math.abs(dx * R.x + dz * R.z) < lim(lado, s) && o.alto - d * seno > lim(COBRE.sobra, s);
}
export const andar = (s, dt) => (s.k = s.baixo ? Math.min(1, s.k + dt / DURA) : Math.max(0, s.k - dt / DURA));

// decide o que fica baixo para quem está em `quem`, com a câmera { F, R, seno }
export function escolher(casa, camera, quem) {
  const { F } = camera;
  const dentro = (s) => {
    const f = lim(DENTRO, s);
    return quem.x > casa.x0 - f && quem.x < casa.x1 + 1 + f && quem.z > casa.z0 - f && quem.z < casa.z1 + 1 + f;
  };
  const tampa = new Set();
  for (const o of casa.blocos.values()) for (const s of o.partes) if (!tampa.has(s) && cobre(o, s, camera, quem)) tampa.add(s);
  casa.lados.forEach((s, i) => {
    const vira = -(DIRS[i][0] * F.x + DIRS[i][1] * F.z);
    s.quer = tampa.has(s) || (vira > lim(VIRA, s) && dentro(s));
  });
  for (const s of casa.divisorias) {
    const frente = -((s.x - quem.x) * F.x + (s.z - quem.z) * F.z);
    s.quer = tampa.has(s) || (frente > (s.baixo ? -0.4 : 0) && dentro(s));
  }
  for (const s of [...casa.lados, ...casa.divisorias]) s.baixo = s.quer;
}

// uma vez por quadro: escolhe e anda com as alturas
export function passoDaCasa(casa, camera, quem, t) {
  if (casa.t === t) return;
  const dt = casa.t === null ? 0 : Math.max(0, t - casa.t);
  casa.t = t;
  const partes = [...casa.lados, ...casa.divisorias];
  const longe = !quem || quem.x < casa.x0 - 5 || quem.x > casa.x1 + 6 || quem.z < casa.z0 - 5 || quem.z > casa.z1 + 6;
  if (longe) for (const s of partes) s.baixo = false;
  else escolher(casa, camera, quem);
  for (const s of partes) andar(s, dt);
}

// a altura de um bloco agora. No canto manda o lado mais alto: a parede de trás termina inteira
export function alturaAgora(o) {
  let k = 1;
  for (const s of o.partes) k = Math.min(k, s.k);
  if (k === 0 || o.alto <= RODAPE) return o.alto;
  return k === 1 ? RODAPE : o.alto + (RODAPE - o.alto) * k * k * (3 - 2 * k);
}
