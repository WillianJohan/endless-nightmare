// Quem uma missão põe no mundo: o procurado, que espera no canto dele, e quem se escolta, que anda com quem o levou. Os dois são viajantes
// com `missao`, o id dela, e nascem da ficha `gente` da missão: não são salvos como viajantes, e voltam dela quando alguém chega perto ou o
// mundo reabre. Como o procurado vive está em ../viajantes.js; o escoltado é um aliado como os outros, só que sem conversa.
import { ESCOLTA, PROCURADO } from '../dados/missoes.js';
import { CIDADE_SUA as C } from '../dados/cidade.js';
import { CHUNK } from '../dados/regras.js';
import { VIAJANTE as V } from '../dados/viajantes.js';
import { camadaDe } from '../andares.js';
import { nascer } from '../amizade.js';
import { distanciaAte } from '../cidade/area.js';
import { livrePerto } from '../cidade/gente.js';
import { anotarNoDiario, mexeu } from '../cidade/fundar.js';
import { sortearVizinho } from '../cidade/vizinhos.js';
import { DA_CIDADE } from './ofertas.js';
import { concluir } from './missoes.js';

const longe = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
const conhecido = (m, p) => m.terreno.chunks.has(`${Math.floor(p.x / CHUNK)},${Math.floor(p.z / CHUNK)}`);
function por(m, mi, onde, mais) {
  const { id, humor, nome, skin, arma, vida } = mi.gente;
  const v = nascer({ id, humor, nome, skin, arma, vida: vida ?? V.vida[humor], cheia: vida ?? V.vida[humor], x: onde.x, z: onde.z, intencao: null, ofertas: [], fala: 0, missao: mi.id, fugiu: false, ...mais });
  m.viajantes.set(id, v);
  return v;
}
function doProcurado(m, mi) {
  if (mi.feito >= mi.n || m.viajantes.has(mi.gente.id) || !conhecido(m, mi.vai)) return;
  if (!m.presentes.some((j) => camadaDe(j.z) === 0 && longe(j, mi.vai) < PROCURADO.aparece)) return;
  const onde = livrePerto(m, mi.vai.x, mi.vai.z, 9);
  if (onde) por(m, mi, onde, { malfeitor: true, casca: PROCURADO.casca, procurado: true });
}
function doEscoltado(m, mi) {
  const v = m.viajantes.get(mi.gente.id);
  // quem o levava saiu da sala: outra pessoa assume
  const dono = m.jogadores[v?.dono ?? mi.por];
  const quem = dono?.on ? dono : (m.vivos[0] ?? null);
  if (!quem || quem.morto) return;
  if (!v) return void por(m, mi, livrePerto(m, Math.floor(quem.x), Math.floor(quem.z), 4) ?? quem, { dono: quem.id, ate: mi.ate + 5 });
  v.dono = quem.id;
  const c = m.cidade;
  const la = mi.vai.id === DA_CIDADE ? c : mi.vai; // na cidade, serve qualquer Carretel
  if (la && distanciaAte(la, v) <= ESCOLTA.chega && distanciaAte(la, quem) <= ESCOLTA.chega * 2) chegou(m, mi, v, quem);
}
function chegou(m, mi, v, quem) {
  const c = m.cidade;
  // na cidade de quem joga ele gosta do lugar e pede para ficar, se houver quem o atenda; senão, paga como em qualquer vila
  const pede = mi.vai.id === DA_CIDADE && c.pedidos.length < C.max.pedidos && c.gente.length < C.max.gente;
  if (pede) mi.paga = { morada: 1 };
  if (!concluir(m, mi, quem)) return;
  if (!pede) return void Object.assign(v, { dono: null, missao: null, indo: true });
  const { x, z, humor, nome, skin } = v;
  m.viajantes.delete(v.id);
  c.pedidos.push({ ...sortearVizinho(m, humor), nome, skin, chega: m.tempo, ate: 0 });
  anotarNoDiario(m, 'trouxeram', nome);
  m.evento('chegouEscolta', x, z, { nome, todos: true });
  mexeu(m);
}

export function cuidarDaGente(m) {
  for (const mi of [...m.missoes.ativas]) {
    if (!mi.gente) continue;
    if (mi.tipo === 'procurado') doProcurado(m, mi);
    else doEscoltado(m, mi);
    const v = m.viajantes.get(mi.gente.id);
    if (v) mi.gente.vida = Math.max(1, Math.ceil(v.vida));
  }
}
