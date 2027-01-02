// O golem da natureza: guarda um lugar (a vila, ou a base de quem o construiu), ronda, vai até quem ameaça e bate em arco. Mora em
// `m.golens`, não em `m.bichos`: nada do que caça bicho o confunde com caça. Quem ele defende e ataca está em lado.js; os números, em
// dados/golem.js; nascer, sair e salvar, em sistemas/golens.js.
import { marcarAutor } from './derrotas.js';
import { CHUNK, GENTE, PASSO, ehNoite } from './dados/regras.js';
import { GOLEM } from './dados/golem.js';
import { ferirBicho, raioDoAlvo } from './golpes.js';
import { irAte } from './contornar.js';
import { maisDano } from './elementos.js';
import { agrediu, lado, noTerritorio, seres } from './lado.js';
import { ferirViajante, longe, olhar, rumo } from './viajantes.js';
import { novo } from './bolsa.js';

// o retrato que a vista e a rede levam
const cent = (v) => Math.round(v * 100) / 100;
export const golemPublico = (g) => ({
  id: g.id,
  golem: 1,
  tipo: g.vida < g.cheia * GOLEM.ferido ? 'golemRachado' : 'golem',
  x: cent(g.x),
  z: cent(g.z),
  a: cent(g.a),
  vida: Math.ceil((g.vida / g.cheia) * 100),
  ...(g.vila && { vila: 1 }),
  ...(g.golpe && { golpe: 1 }),
  ...(g.estados && { estados: g.estados }),
  ...(g.hostil && { contra: g.alvo }), // a pessoa que ele persegue
});

// ---- apanhar
const emLuta = (m, g) => !g.hostil && seres(m).some((o) => longe(o, g) < 9 && !m.jogadores[o.id] && lado(m, g, o) === 'ataca');
// o golpe de gente só pega no da vila, e nunca no meio de uma luta: quem está ajudando não o acerta sem querer
export const golemApanhaDeGente = (m, g) => !!g.vila && !emLuta(m, g);
// `quem` é uma pessoa, um viajante ou null (bicho, raio)
export function ferirGolem(m, g, dano, quem = null) {
  if (g.vida <= 0) return;
  if (quem && !quem.viajante) {
    quem.paz = 0;
    if (!golemApanhaDeGente(m, g)) return;
    agrediu(m, g.vila, quem);
  }
  marcarAutor(m, g, quem);
  dano *= maisDano(m, g);
  g.vida -= dano;
  g.calma = 8;
  m.evento('acertou', g.x, g.z, { b: g.id, n: Math.round(dano), j: quem?.id ?? null });
  if (g.vida > 0) return anotar(m, g);
  m.golens.delete(g.id);
  m.derrotou(g, 'golpe');
  m.evento('golemCaiu', g.x, g.z, { b: g.id, ...(g.vila && { vila: 1 }) });
  if (g.vila) m.golensDeVila.set(g.lugar, { volta: m.tempo + g.volta });
  else {
    // o da base se perde de vez: o altar racha junto, e sobra um pouco de entulho
    m.largar(novo('pedra', 8), g.x, g.z, 0.8);
    m.largar(novo('tora', 2), g.x, g.z, 0.8);
    const p = m.terreno.peca(g.peca);
    if (p) m.derrubar(p);
  }
}
// o que se guarda dele, onde ele mora: o da base no altar, o da vila no cabeçalho do mundo
export function anotar(m, g) {
  const v = Math.max(0.01, Math.round((g.vida / g.cheia) * 100) / 100);
  if (g.vila) {
    if (v < 1) m.golensDeVila.set(g.lugar, { v });
    else m.golensDeVila.delete(g.lugar);
    return;
  }
  const p = m.terreno.peca(g.peca);
  if (!p) return;
  p.golem = { v, x: Math.round(g.x * 10) / 10, z: Math.round(g.z * 10) / 10 };
  m.terreno.sujos.add(p.id.split('|')[0]); // grava, mas não manda o chunk pela rede: quem mostra o golem é o retrato dele
}

// ---- lutar
// o pior inimigo do território: o mais perto dele, com vantagem para quem está em cima de alguém
function escolher(m, g) {
  const todos = seres(m).filter((o) => noTerritorio(g, o, o.id === g.alvo ? GOLEM.sai : 0));
  const amigos = [];
  const inimigos = [];
  for (const o of todos) {
    const de = lado(m, g, o);
    if (de === 'ataca' && !(o.recua > 0) && !o.dorme && !(o.paz > 0) && !(g.desiste?.get(o.id) > m.tempo)) inimigos.push(o);
    else if (de === 'defende' && !o.golem) amigos.push(o);
  }
  let melhor = null;
  let nota = Infinity;
  for (const o of inimigos) {
    const n = longe(g, o) - (amigos.some((q) => longe(q, o) < GOLEM.protege) ? 8 : 0) - (o.id === g.alvo ? 1 : 0);
    if (n < nota) [nota, melhor] = [n, o];
  }
  return melhor;
}
const ehPessoa = (o) => !o.viajante && !o.golem && !o.tipo; // alguém que joga
const alcance = (o) => GOLEM.golpe.alcance + (ehPessoa(o) ? GENTE.raio : raioDoAlvo(o));
// não consegue chegar nele (cerca fechada, água): larga por um tempo, e procura outro
function desistir(m, g, o) {
  g.desiste ??= new Map();
  for (const [id, ate] of g.desiste) if (ate <= m.tempo) g.desiste.delete(id);
  g.desiste.set(o.id, m.tempo + 4);
  Object.assign(g, { alvo: null, hostil: false, preso: 0 });
}
function lutar(m, g, o) {
  const perto = alcance(o) * 0.85;
  if (longe(g, o) > perto || !m.terreno.ve(g, o, m.tempo)) {
    if (!irAte(m, g, { id: o.id, x: o.x, z: o.z, perto, ve: true }, GOLEM.vel.luta) || g.preso > 2.5) desistir(m, g, o);
    return;
  }
  olhar(g, o);
  if (g.espera > 0) return;
  g.golpe = { t: GOLEM.golpe.prepara, a: g.a };
  // só quem joga precisa do aviso no chão; contra monstro ele só ergue o braço
  if (g.hostil) m.evento('avisa', g.x, g.z, { b: g.id, em: g.golpe.t, r: GOLEM.golpe.alcance, alvo: o.id });
}
function bater(m, g) {
  const { a } = g.golpe;
  const { dano, gente, empurra, ritmo } = GOLEM.golpe;
  g.golpe = null;
  g.espera = ritmo;
  m.evento('golemBateu', g.x, g.z, { b: g.id, a: cent(a) });
  for (const o of seres(m)) {
    const d = longe(g, o);
    if (d > alcance(o) || (Math.cos(rumo(g, o) - a) < 0.25 && d > 0.8) || lado(m, g, o) !== 'ataca' || !m.terreno.ve(g, o, m.tempo)) continue;
    if (ehPessoa(o)) m.ferir(o, gente, 'golem', false, g);
    else if (o.viajante) ferirViajante(m, o, dano, g, { nivel: 1, empurra, a });
    else ferirBicho(m, o, dano, g, { nivel: 1, empurra, a });
  }
}

// ---- em paz
// de noite passa de posto em posto; de dia fica perto de casa. Na vila os postos são os dos portões
function rondar(m, g) {
  if (g.descansa > 0) {
    g.descansa -= PASSO;
    return;
  }
  const noite = ehNoite(m.tempo);
  if (!g.vai) {
    const pontos = noite && g.postos.length ? g.postos : null;
    g.passo = (g.passo ?? 0) + 1;
    const a = g.passo * 2.4;
    g.vai = pontos ? pontos[g.passo % pontos.length] : { x: g.casa.x + Math.cos(a) * g.ronda, z: g.casa.z + Math.sin(a) * g.ronda };
  }
  if (longe(g, g.vai) < 1 || g.preso > 2) {
    const [de, ate] = GOLEM.pausa;
    Object.assign(g, { vai: null, preso: 0, descansa: (de + m.sorte() * (ate - de)) * (noite ? 0.5 : 2) });
    return;
  }
  // este ponto ficou dentro de uma casa, ou atrás de um portão fechado: vai ao próximo
  if (!irAte(m, g, { id: `ronda ${g.vai.x},${g.vai.z}`, ...g.vai, perto: 0.9 }, GOLEM.vel.ronda)) Object.assign(g, { vai: null, preso: 0, descansa: 0.5 });
}

function viver(m, g) {
  // longe de todo mundo não gasta conta, como os bichos
  if (!m.vivos.some((j) => Math.abs(j.x - g.x) < CHUNK * 1.6 && Math.abs(j.z - g.z) < CHUNK * 1.6)) return;
  g.espera = Math.max(0, g.espera - PASSO);
  g.calma = Math.max(0, (g.calma ?? 0) - PASSO);
  if (g.sara && !g.calma && !ehNoite(m.tempo) && g.vida < g.cheia) g.vida = Math.min(g.cheia, g.vida + g.sara * PASSO);
  if (g.golpe) {
    if ((g.golpe.t -= PASSO) <= 0) bater(m, g);
    return;
  }
  // olhar em volta custa: quatro vezes por segundo, e quando perde o alvo
  let alvo = g.alvo && seres(m).find((o) => o.id === g.alvo);
  if (m.passos % 5 === 0 || (g.alvo && (!alvo || lado(m, g, alvo) !== 'ataca'))) alvo = escolher(m, g);
  g.alvo = alvo?.id ?? null;
  g.hostil = !!alvo && ehPessoa(alvo);
  if (alvo) {
    Object.assign(g, { vai: null, descansa: 0 });
    return lutar(m, g, alvo);
  }
  // foi longe demais atrás de alguém: volta
  if (!noTerritorio(g, g)) return void irAte(m, g, { id: 'casa', ...g.casa, perto: 2 }, GOLEM.vel.luta);
  rondar(m, g);
}
export function passoGolens(m) {
  for (const g of [...m.golens.values()]) if (m.golens.has(g.id)) viver(m, g);
}
