// Quem se acha no caminho: surge fora da vista, atravessa o mapa, conversa, briga e, se quiser, vem junto. Golpe, dano, luz,
// linha de visão e movimento são os mesmos dos outros; aqui só mora o que cada um decide.
import { CHUNK, DIA, GENTE, PASSO, CORPO_FOLGA, diaDe, ehNoite, faseDe } from './dados/regras.js';
import { ITENS, PECAS } from './dados/itens.js';
import { BICHOS } from './dados/bichos.js';
import { ARMAS_VIAJANTE, ESTOQUE, FALAS, HUMORES, OFERTAS, SAQUE, TROCAS, VIAJANTE as V } from './dados/viajantes.js';
import { medidas } from './terreno.js';
import { camadaDe } from './andares.js';
import { naCaverna } from './cavernas.js';
import { novo } from './bolsa.js';
import { ferirBicho, raioDoAlvo } from './golpes.js';

const longe = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
const rumo = (de, para) => Math.atan2(para.z - de.z, para.x - de.x);
const um = (m, lista) => lista[Math.floor(m.sorte() * lista.length)];
const entre = (m, [de, ate]) => de + m.sorte() * (ate - de);
const maisPerto = (v, lista, ate) => {
  let achou = null;
  for (const o of lista) {
    const d = longe(v, o);
    if (d < ate) [ate, achou] = [d, o];
  }
  return achou;
};

export const donoPresente = (m, v) => !v.dono || !!m.jogadores[v.dono]?.on;
// os que estão no mundo agora: o aliado de quem saiu espera fora dele
export const viajantesNoMundo = (m) => (m.viajantes?.size ? [...m.viajantes.values()].filter((v) => donoPresente(m, v)) : []);
export const aliadoDe = (m, id) => [...m.viajantes.values()].find((v) => v.dono === id) ?? null;

export function ofertas(m) {
  const sobra = TROCAS.map((_, k) => k);
  return Array.from({ length: OFERTAS }, () => [sobra.splice(Math.floor(m.sorte() * sobra.length), 1)[0], Math.round(entre(m, ESTOQUE))]);
}
export function criarViajante(m, humor, x, z, destino = { x, z }) {
  const forte = humor !== 'amigo' && diaDe(m.tempo) >= ARMAS_VIAJANTE.forte.dia;
  const v = {
    id: `v${m.prox++}`,
    viajante: true,
    humor: HUMORES.includes(humor) ? humor : 'amigo',
    skin: `viajante_${humor}`,
    arma: um(m, forte ? ARMAS_VIAJANTE.forte.lista : ARMAS_VIAJANTE[humor]),
    x,
    z,
    a: rumo({ x, z }, destino),
    vida: V.vida[humor],
    destino,
    dono: null,
    confia: [],
    ofertas: humor === 'amigo' ? ofertas(m) : [],
    fala: Math.floor(m.sorte() * FALAS.amigo.length),
    hostil: false,
    espera: 0,
  };
  m.viajantes.set(v.id, v);
  return v;
}

// o retrato que a vista e a rede levam
export const viajantePublico = (v) => ({
  id: v.id,
  humor: v.humor,
  skin: v.skin,
  x: Math.round(v.x * 100) / 100,
  z: Math.round(v.z * 100) / 100,
  a: Math.round(v.a * 100) / 100,
  vida: Math.ceil((v.vida / V.vida[v.humor]) * 100),
  arma: v.arma,
  hostil: v.hostil,
  golpe: v.golpe ? 1 : 0,
  dono: v.dono,
  fala: v.fala,
  confia: [...v.confia],
  ofertas: v.ofertas.map((o) => [...o]),
});

// ---- apanhar
function hostilizar(v, quem) {
  v.hostil = true;
  v.magoado = true;
  v.foge = false;
  v.ameaca = 0;
  v.confia = [];
  v.ofertas = [];
  if (quem) v.alvo = quem.id;
}
// quem foi mexido demais parte para cima ou corre
export function revidar(m, v, quem) {
  if (m.sorte() < 0.5) {
    hostilizar(v, quem);
    m.evento('ameacou', v.x, v.z, { v: v.id, n: Math.floor(m.sorte() * FALAS.revide.length), revide: true });
  } else {
    v.foge = true;
    v.magoado = true;
    v.confia = [];
  }
}
// `quem` é uma pessoa, um viajante ou null (bicho)
export function ferirViajante(m, v, dano, quem, { nivel = 0, empurra = 0, a } = {}) {
  if (v.vida <= 0 || !donoPresente(m, v)) return;
  const pessoa = quem && !quem.viajante;
  if (pessoa) {
    quem.paz = 0;
    if (v.dono) return; // golpe de gente não pega em aliado
  }
  v.vida -= dano;
  m.evento('acertou', v.x, v.z, { b: v.id, n: Math.round(dano), j: quem?.id, forte: nivel > 0 });
  if (v.vida <= 0) return cair(m, v);
  if (empurra && a !== undefined) v.emp = { x: (Math.cos(a) * empurra) / 0.15, z: (Math.sin(a) * empurra) / 0.15, t: 0.15 };
  if (nivel > 0 && !(v.imune > 0)) {
    v.atordoado = nivel === 2 ? 0.7 : 0.3;
    v.imune = v.atordoado + 2;
    v.golpe = null;
  }
  if (quem && !v.dono) {
    if (v.hostil) v.alvo = quem.id;
    else if (v.humor === 'desconfiado') revidar(m, v, quem);
    else if (pessoa || v.humor === 'bandido') hostilizar(v, quem);
  }
  if (v.hostil && v.fugiu === undefined && v.vida < V.vida[v.humor] * V.foge.vida) {
    v.fugiu = m.sorte() < V.foge.chance;
    if (v.fugiu) Object.assign(v, { foge: true, hostil: false, golpe: null });
  }
}
export function cair(m, v) {
  const larga = v.humor === 'bandido' ? [um(m, SAQUE.bandido), um(m, SAQUE.bandido)] : SAQUE.outros;
  for (const [i, n] of larga) m.largar(novo(i, n), v.x, v.z, 0.8);
  if (v.humor === 'bandido') {
    const arma = novo(v.arma);
    arma.u = Math.ceil(arma.u * (0.3 + m.sorte() * 0.4));
    m.largar(arma, v.x, v.z, 0.5);
  }
  m.viajantes.delete(v.id);
  m.evento('caiuViajante', v.x, v.z, { v: v.id, humor: v.humor, dono: v.dono });
}

// ---- andar
function andar(m, v, ang, vel) {
  const { x, z } = v;
  const meio = v.dono || m.terreno.naAgua(x, z) ? 'nada' : 'terra';
  m.terreno.mover(v, Math.cos(ang) * vel * PASSO, Math.sin(ang) * vel * PASSO, V.raio, m.tempo, meio);
  v.a = ang;
  return Math.hypot(v.x - x, v.z - z) > vel * PASSO * 0.3;
}
// vai na direção e, se travar, contorna por um lado durante um tempo
function ir(m, v, x, z, vel) {
  if (v.desvia > 0) v.desvia -= PASSO;
  if (andar(m, v, rumo(v, { x, z }) + (v.desvia > 0 ? v.lado * 1.3 : 0), vel)) {
    v.preso = Math.max(0, (v.preso ?? 0) - PASSO * 0.5);
    return;
  }
  v.preso = (v.preso ?? 0) + PASSO;
  v.lado = v.desvia > 0 ? -v.lado : m.sorte() < 0.5 ? 1 : -1;
  v.desvia = 0.7;
}
const olhar = (v, o) => {
  v.a = rumo(v, o);
};
// deixa o mundo quando ninguém mais vê
function partir(m, v, gente) {
  const j = maisPerto(v, gente, Infinity);
  if (!j || longe(v, j) > 30) return m.viajantes.delete(v.id);
  v.partindo = (v.partindo ?? 0) + PASSO;
  // seguido por muito tempo, some no escuro
  if (v.partindo > 30 && longe(v, j) > 14 && !m.terreno.luzForte(v.x, v.z, m.tempo)) return m.viajantes.delete(v.id);
  ir(m, v, v.x * 2 - j.x, v.z * 2 - j.z, V.vel.passeio);
}

// ---- o golpe
const fichaArma = (v) => ITENS[v.arma].mao;
const regraDe = (v) => V.golpe[v.hostil ? 'bandido' : 'aliado'];
const alcance = (v) => fichaArma(v).alcance;
function brigar(m, v, alvo, vel) {
  const d = longe(v, alvo);
  if (d > alcance(v) * 0.85 || !m.terreno.ve(v, alvo, m.tempo)) return ir(m, v, alvo.x, alvo.z, vel);
  olhar(v, alvo);
  if (v.espera > 0) return;
  v.golpe = { t: regraDe(v).prepara, a: v.a };
  m.evento('avisa', v.x, v.z, { v: v.id, em: v.golpe.t, a: v.a, raio: alcance(v), alvo: alvo.id });
}
function golpear(m, v) {
  const g = v.golpe;
  if ((g.t -= PASSO) > 0) return;
  const regra = regraDe(v);
  const arma = fichaArma(v);
  v.golpe = null;
  v.espera = regra.ritmo;
  m.evento('brandiu', v.x, v.z, { v: v.id, a: g.a, arma: v.arma });
  const noArco = (o, raio) =>
    longe(v, o) <= alcance(v) + raio && (Math.cos(rumo(v, o) - g.a) > 0.3 || longe(v, o) < 0.7) && m.terreno.ve(v, o, m.tempo);
  const dano = arma.dano * regra.dano;
  if (v.hostil) {
    const gente = [...m.vivos.filter((j) => !j.dorme && !(j.paz > 0)), ...viajantesNoMundo(m).filter((o) => o !== v && o.dono)];
    const alvo = gente.find((o) => noArco(o, 0.35));
    if (alvo) m.ferir(alvo, dano, 'bandido');
    return;
  }
  const golpe = { empurra: arma.empurra, a: g.a };
  for (const b of [...m.bichos.values()]) if (!b.sumido && !b.morreu && noArco(b, raioDoAlvo(b))) ferirBicho(m, b, dano, v, golpe);
  for (const o of viajantesNoMundo(m)) if (o !== v && o.hostil && noArco(o, 0.3)) ferirViajante(m, o, dano, v, golpe);
}

// ---- cada jeito de viver
// o que ameaça o aliado ou o dono
function ameacas(m, v, dono) {
  const lista = viajantesNoMundo(m).filter((o) => o.hostil && longe(o, dono) < 10);
  for (const b of m.bichos.values()) {
    if (b.sumido || b.morreu || b.recua > 0 || longe(b, dono) > 9) continue;
    if (b.virou || (b.bravo > 0 && (b.alvo === dono.id || b.alvo === v.id) && BICHOS[b.tipo].dia.dano)) lista.push(b);
  }
  return lista.filter((o) => m.terreno.ve(v, o, m.tempo));
}
// a luz forte mais perto (só fogo, para quem quer um lugar onde ficar)
function fogoPerto(m, v, ate) {
  const fogos = [];
  for (const p of m.terreno.luzes.values()) {
    if (!PECAS[p.tipo].cozinha || !m.terreno.acesa(p, m.tempo)) continue;
    const d = medidas(p);
    fogos.push({ x: p.x + d.w / 2, z: p.z + d.h / 2 });
  }
  return maisPerto(v, fogos, ate);
}
function companheiro(m, v) {
  const dono = m.jogadores[v.dono];
  if (m.tempo >= v.ate) return soltar(m, v);
  // com o dono caído, só se defende onde está
  if (dono.morto) {
    const perto = maisPerto(v, ameacas(m, v, { id: dono.id, x: v.x, z: v.z }), 5);
    if (perto) brigar(m, v, perto, V.vel.segue);
    return;
  }
  const d = longe(v, dono);
  if (d > 18) return chamarParaPerto(m, v, dono);
  // de noite, com o dono na luz, não sai dela
  const luz = (ehNoite(m.tempo) || naCaverna(dono.z)) && m.terreno.luzForte(dono.x, dono.z, m.tempo);
  const antes = { x: v.x, z: v.z };
  const alvo = d < 9 && maisPerto(v, ameacas(m, v, dono), 9);
  if (alvo) brigar(m, v, alvo, V.vel.segue);
  else {
    v.vida = Math.min(V.vida[v.humor], v.vida + V.cura * PASSO);
    if (d > 2.6 || (luz && !m.terreno.luzForte(v.x, v.z, m.tempo))) ir(m, v, dono.x, dono.z, d > 7 ? V.vel.corre : V.vel.segue);
    else if (d < 2) olhar(v, dono);
  }
  if (luz && m.terreno.luzForte(antes.x, antes.z, m.tempo) && !m.terreno.luzForte(v.x, v.z, m.tempo)) Object.assign(v, antes);
}
// ficou para trás (ou o dono renasceu longe): aparece atrás dele
function chamarParaPerto(m, v, dono) {
  for (let k = 0; k < 16; k++) {
    const a = dono.a + Math.PI + (k % 2 ? 1 : -1) * Math.ceil(k / 2) * (Math.PI / 8);
    const x = dono.x + Math.cos(a) * 2.5;
    const z = dono.z + Math.sin(a) * 2.5;
    if (!m.terreno.solido(x, z, V.raio, m.tempo)) return Object.assign(v, { x, z, golpe: null });
  }
  Object.assign(v, { x: dono.x, z: dono.z, golpe: null });
}
export function soltar(m, v) {
  const dono = m.jogadores[v.dono];
  v.dono = null;
  v.confia = [];
  v.indo = true;
  v.golpe = null;
  m.evento('partiu', v.x, v.z, { v: v.id, j: dono?.id, n: Math.floor(m.sorte() * FALAS.partiu.length) });
}
function hostil(m, v) {
  const gente = [...m.vivos.filter((j) => !j.dorme && !(j.paz > 0)), ...viajantesNoMundo(m).filter((o) => o.dono)];
  let alvo = gente.find((o) => o.id === v.alvo);
  if (!alvo || longe(v, alvo) > V.desiste) alvo = maisPerto(v, gente, V.ve);
  if (!alvo) {
    // venceu ou perdeu de vista: vai embora
    Object.assign(v, { hostil: false, indo: true, alvo: null });
    return;
  }
  v.alvo = alvo.id;
  brigar(m, v, alvo, V.vel.caca);
}
// o bandido, antes da briga: chega perto, encara, ameaça e só então ataca
function tocaia(m, v, gente) {
  if (v.ameaca > 0) {
    const j = m.jogadores[v.alvo];
    if (!j?.on || j.morto || longe(v, j) > V.desiste) {
      v.ameaca = 0;
      return true;
    }
    olhar(v, j);
    if ((v.ameaca -= PASSO) <= 0) v.hostil = true;
    return true;
  }
  const j = maisPerto(v, gente.filter((o) => !(o.paz > 0) && !o.dorme), V.ve);
  if (!j || !m.terreno.ve(v, j, m.tempo)) return false;
  v.alvo = j.id;
  if (longe(v, j) > 6) ir(m, v, j.x, j.z, V.vel.passeio);
  else {
    v.ameaca = V.ameaca;
    olhar(v, j);
    m.evento('ameacou', v.x, v.z, { v: v.id, n: Math.floor(m.sorte() * FALAS.ameaca.length) });
  }
  return true;
}
// o desconfiado para e observa; perseguido ou apertado demais, ataca ou foge
function desconfiar(m, v, gente) {
  const j = maisPerto(v, gente, v.indo ? 5 : 8);
  if (!j) return false;
  const falando = v.conversa > m.tempo;
  if (v.indo) {
    v.segue = (v.segue ?? 0) + PASSO;
    if (v.segue > 6) revidar(m, v, j);
    return false;
  }
  olhar(v, j);
  if (falando) return true;
  v.aperto = longe(v, j) < 1.6 ? (v.aperto ?? 0) + PASSO : 0;
  if (v.aperto > 6) revidar(m, v, j);
  if ((v.olhando = (v.olhando ?? 0) + PASSO) > 20) v.indo = true;
  return true;
}
function decidir(m, v, gente) {
  if (v.hostil) return hostil(m, v);
  if (v.foge) return fugir(m, v, gente);
  // bicho em cima: se defende
  const bicho = maisPerto(v, [...m.bichos.values()].filter((b) => !b.sumido && !b.morreu && b.alvo === v.id && b.bravo > 0), 3);
  if (bicho) return brigar(m, v, bicho, V.vel.passeio);
  if (v.humor === 'bandido' && !v.indo && tocaia(m, v, gente)) return;
  if (ehNoite(m.tempo)) {
    const fogo = fogoPerto(m, v, 22);
    if (!fogo) return partir(m, v, gente);
    if (longe(v, fogo) > 2.2) ir(m, v, fogo.x, fogo.z, V.vel.passeio);
    else olhar(v, fogo);
    return;
  }
  if (v.conversa > m.tempo) {
    const j = maisPerto(v, gente, V.conversa + 1);
    if (j) return olhar(v, j);
  }
  if (v.humor === 'desconfiado' && desconfiar(m, v, gente)) return;
  if (v.humor === 'amigo' && !v.indo) {
    // para quando alguém chega, por um tempo
    const j = maisPerto(v, gente, 3.2);
    if (j && (v.parado ?? 0) < 25) {
      v.parado = (v.parado ?? 0) + PASSO;
      return olhar(v, j);
    }
  }
  if (v.indo || longe(v, v.destino) < 1 || v.preso > 3) {
    v.indo = true;
    return partir(m, v, gente);
  }
  ir(m, v, v.destino.x, v.destino.z, V.vel.passeio);
}
function fugir(m, v, gente) {
  const j = maisPerto(v, gente, Infinity);
  if (!j || longe(v, j) > 30) return m.viajantes.delete(v.id);
  ir(m, v, v.x * 2 - j.x, v.z * 2 - j.z, V.vel.foge);
}

function viver(m, v, gente) {
  if (!donoPresente(m, v)) return;
  if (!v.dono && !gente.some((j) => longe(v, j) <= V.some) && gente.length) return m.viajantes.delete(v.id);
  v.espera = Math.max(0, v.espera - PASSO);
  v.imune = Math.max(0, (v.imune ?? 0) - PASSO);
  if (v.emp) {
    m.terreno.mover(v, v.emp.x * PASSO, v.emp.z * PASSO, V.raio, m.tempo, v.dono ? 'nada' : 'terra');
    if ((v.emp.t -= PASSO) <= 1e-9) v.emp = null;
  }
  if (v.atordoado > 0) {
    v.atordoado -= PASSO;
    return;
  }
  if (v.golpe) return golpear(m, v);
  if (v.dono) companheiro(m, v);
  else decidir(m, v, gente);
  // corpos não se montam
  const min = GENTE.corpo * 2 - CORPO_FOLGA;
  for (const j of gente) {
    const d = longe(v, j);
    if (d < min) andar(m, v, d > 0.01 ? rumo(j, v) : v.a + Math.PI, Math.min(min - d, 4 * PASSO) / PASSO);
  }
}

// ---- quem chega
// um ponto fora da vista, em terra firme, e o destino que passa rente a `j`
function lugar(m, j) {
  for (let k = 0; k < 24; k++) {
    const a = m.sorte() * Math.PI * 2;
    const d = entre(m, V.nasce);
    const x = j.x + Math.cos(a) * d;
    const z = j.z + Math.sin(a) * d;
    if (!m.terreno.chunks.has(`${Math.floor(x / CHUNK)},${Math.floor(z / CHUNK)}`)) continue;
    if (m.terreno.naAgua(x, z) || m.terreno.solido(x, z, 0.5, m.tempo)) continue;
    if (m.presentes.some((o) => Math.hypot(o.x - x, o.z - z) < V.nasce[0] - 3)) continue;
    const lado = (m.sorte() < 0.5 ? 1 : -1) * (2 + m.sorte() * 2);
    const rente = { x: j.x - Math.sin(a) * lado, z: j.z + Math.cos(a) * lado };
    return { x, z, destino: { x: rente.x + (rente.x - x), z: rente.z + (rente.z - z) } };
  }
  return null;
}
function humorDaVez(m) {
  if (diaDe(m.tempo) === 1) return 'amigo';
  let s = m.sorte();
  return HUMORES.find((h) => (s -= V.chances[h]) < 0) ?? 'amigo';
}
function surgir(m) {
  // só de dia, e com tempo de atravessar antes de escurecer
  if (faseDe(m.tempo) !== 'dia' || DIA.claro - (m.tempo % DIA.total) < 30) return;
  const vistos = new Set();
  for (const j of m.vivos) {
    if (vistos.has(j.id) || camadaDe(j.z) !== 0) continue; // ninguém passeia embaixo da terra nem no andar de cima
    const grupo = m.vivos.filter((o) => longe(o, j) < V.grupo);
    for (const o of grupo) vistos.add(o.id);
    for (const o of grupo) if (!m.viajanteEm.has(o.id)) m.viajanteEm.set(o.id, Math.max(m.tempo, V.nada) + entre(m, V.primeiro));
    if (grupo.some((o) => m.viajanteEm.get(o.id) > m.tempo)) continue;
    if ([...m.viajantes.values()].filter((v) => !v.dono && longe(v, j) < V.grupo).length >= V.perto) continue;
    const onde = lugar(m, j);
    if (!onde) continue;
    criarViajante(m, humorDaVez(m), onde.x, onde.z, onde.destino);
    const proximo = m.tempo + entre(m, V.cada);
    for (const o of grupo) m.viajanteEm.set(o.id, proximo);
  }
}
export function passoViajantes(m) {
  if (m.comViajantes && m.passos % 20 === 0) surgir(m);
  if (!m.viajantes.size) return;
  const gente = m.vivos;
  for (const v of [...m.viajantes.values()]) if (m.viajantes.has(v.id)) viver(m, v, gente);
}
