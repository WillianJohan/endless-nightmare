// Os andares da casa. Como a caverna, cada andar é outro pedaço do mesmo mapa: mesmo x, e z somado de ANDAR por andar. Assim luz,
// golpe, construção, salvar e rede valem lá em cima sem conta nova. Só se pisa e se constrói onde há telhado embaixo.
import { ladoDeCa as outroLado, naCaverna } from './cavernas.js';
import { CHUNK } from './dados/regras.js';

export const ANDAR = 1536 * 2000; // múltiplo de CHUNK, como o FUNDO das cavernas
export const ANDARES = 2; // quantos cabem em cima do térreo

// 'caverna', ou o número do andar: 0 é o térreo
export const camadaDe = (z) => (naCaverna(z) ? 'caverna' : Math.min(ANDARES, Math.max(0, Math.round(z / ANDAR))));
export const noAlto = (z) => camadaDe(z) > 0;
// o mesmo ponto visto do térreo
export const noTerreo = (z) => (noAlto(z) ? z - camadaDe(z) * ANDAR : z);

// ---- chunks: o mesmo lugar em outro andar conta como perto
export function andaresDoChunk(z) {
  const daqui = Math.floor(z / CHUNK);
  if (camadaDe(z) === 'caverna') return [daqui];
  const base = Math.floor(noTerreo(z) / CHUNK);
  return [daqui, ...Array.from({ length: ANDARES + 1 }, (_, n) => base + (n * ANDAR) / CHUNK).filter((c) => c !== daqui)];
}
export const longeDoChunk = (cx, cz, o) =>
  Math.max(Math.abs(cx - Math.floor(o.x / CHUNK)), Math.min(...andaresDoChunk(o.z).map((pz) => Math.abs(cz - pz))));

const chave = (x, z) => `${Math.floor(x)},${Math.floor(z)}`;
// o telhado que serve de chão para este ponto de um andar de cima
export const lajeDe = (terreno, x, z) => (noAlto(z) ? terreno.tetos.get(chave(x, z - ANDAR)) : undefined);
// a escada que chega neste ponto, vinda do andar de baixo
export function vaoEm(terreno, x, z) {
  if (!noAlto(z)) return null;
  const p = terreno.celas.get(chave(x, z - ANDAR));
  return p?.tipo === 'escada' ? p : null;
}

// ---- a escada, por onde só gente passa. Ela ocupa o mesmo lugar nos dois andares, e quem passa do meio dela já está no outro
const RUMO = [[0, -1], [-1, 0], [0, 1], [1, 0]]; // para onde ela sobe, pelo `g`
const PASSA = 0.35; // até onde o corpo sai do meio dela, para os lados
// a escada que está neste ponto, seja a que sobe daqui ou a que chega aqui
const escadaEm = (terreno, x, z) => {
  const p = terreno.celas.get(chave(x, z));
  return p?.tipo === 'escada' ? p : vaoEm(terreno, x, z);
};
// onde o ponto está nela: `u` de 0 (o pé) a 2 (o alto), `v` para o lado, e se ela é vista de cima
function naEscada(p, x, z) {
  const [rx, rz] = RUMO[(p.g ?? 0) & 3];
  const emX = p.g & 1;
  const decima = camadaDe(z) > camadaDe(p.z);
  const dx = x - p.x - (emX ? 1 : 0.5);
  const dz = z - p.z - (emX ? 0.5 : 1) - (decima ? ANDAR : 0);
  return { u: dx * rx + dz * rz + 1, v: dz * rx - dx * rz, decima, rx, rz };
}
// sem telhado em cima dela não há aonde chegar
export const escadaLeva = (terreno, p) => terreno.tetos.has(chave(p.x, p.z));
// o ponto está no caminho da escada: subindo, descendo ou entrando pela ponta certa
export function passaNaEscada(terreno, p, x, z, raio) {
  if (!escadaLeva(terreno, p)) return false;
  const { u, v, decima } = naEscada(p, x, z);
  return Math.abs(v) <= PASSA && (decima ? 2 - u : u) < 2 - raio;
}
// quem vem para a boca da escada um pouco de lado desliza para o meio dela: o passo, ou null
export function rumoDaEscada(terreno, corpo, dx, dz, raio) {
  const passo = Math.hypot(dx, dz);
  for (let j = -1; j <= 1; j++)
    for (let i = -1; i <= 1; i++) {
      const p = escadaEm(terreno, corpo.x + i, corpo.z + j);
      if (!p || !escadaLeva(terreno, p)) continue;
      const { u, v, decima, rx, rz } = naEscada(p, corpo.x, corpo.z);
      const longe = decima ? u - 2 : -u;
      const entra = (dx * rx + dz * rz) * (decima ? -1 : 1);
      if (longe < -0.1 || longe > raio + 0.15 || Math.abs(v) > 0.8 || entra < passo * 0.6) continue;
      const lado = -Math.sign(v) * Math.min(passo, Math.abs(v));
      return { x: -rz * lado, z: rx * lado };
    }
  return null;
}
// quanto de um andar se subiu neste ponto: até 0.5 no andar de baixo, e de -0.5 a 0 no de cima
export function alturaNaEscada(terreno, x, z) {
  const p = escadaEm(terreno, x, z);
  if (!p || !escadaLeva(terreno, p)) return 0;
  const { u, decima } = naEscada(p, x, z);
  return Math.min(1, Math.max(0, u / 2)) - (decima ? 1 : 0);
}
// passou do meio da escada: o corpo vai para o outro andar, no mesmo lugar
export function trocarDeAndar(terreno, corpo) {
  const p = escadaEm(terreno, corpo.x, corpo.z);
  if (!p || !escadaLeva(terreno, p)) return false;
  const { u, decima } = naEscada(p, corpo.x, corpo.z);
  if (decima ? u >= 1 : u <= 1) return false;
  corpo.z += decima ? -ANDAR : ANDAR;
  return true;
}
function mudarDeAndar(m, j, vai) {
  Object.assign(j, { x: vai.x, z: vai.z, salto: (j.salto ?? 0) + 1, folga: 2, dorme: null, recarga: 0.4 });
  j.v++; // leva o `salto` novo a quem está de visita
  m.chunksVivos();
}

// ---- o que se apoia num telhado
// as peças e as pessoas do andar de cima que perdem o chão se este telhado sair
export function emCimaDo(m, teto) {
  const pecas = new Set();
  const t = m.terreno;
  if (camadaDe(teto.z) === ANDARES || camadaDe(teto.z) === 'caverna') return { pecas: [], gente: [], soltos: [] };
  const dele = new Set();
  for (const [a, b] of teto.celas) {
    const [x, z] = [teto.x + a, teto.z + b + ANDAR];
    dele.add(`${x},${z}`);
    for (const p of [t.celas.get(`${x},${z}`), t.pisos.get(`${x},${z}`), t.tetos.get(`${x},${z}`)]) if (p) pecas.add(p);
    // a parede fica enquanto o outro lado dela tiver chão
    for (const [g, bx, bz, vx, vz] of [[0, x, z, x, z - 1], [1, x, z, x - 1, z], [0, x, z + 1, x, z + 1], [1, x + 1, z, x + 1, z]]) {
      const p = t.beiras.get(`${g}:${bx},${bz}`);
      const outro = t.tetos.get(`${vx},${vz - ANDAR}`);
      if (p && (!outro || outro === teto)) pecas.add(p);
    }
  }
  const gente = Object.values(m.jogadores).filter((j) => dele.has(chave(j.x, j.z)));
  const chunks = new Set([...dele].map((k) => k.split(',').map((n) => Math.floor(n / CHUNK)).join()));
  const soltos = [...chunks].flatMap((k) => Object.values(t.registros.get(k)?.soltos ?? {})).filter((s) => dele.has(chave(s.x, s.z)));
  return { pecas: [...pecas], gente, soltos };
}
// quem está no andar de cima e só tem esta escada para descer
export function gentePresaPor(m, p) {
  const teto = m.terreno.tetos.get(chave(p.x, p.z));
  if (!teto) return [];
  const outra = teto.celas.some(([a, b]) => {
    const q = m.terreno.celas.get(chave(teto.x + a, teto.z + b));
    return q?.tipo === 'escada' && q.id !== p.id;
  });
  return outra ? [] : emCimaDo(m, teto).gente;
}
export const seguraAndar = (m, teto) => {
  const { pecas, gente } = emCimaDo(m, teto);
  return pecas.length > 0 || gente.some((j) => j.on);
};
// o chão saiu: quem estava em cima cai `desce` (mais de um andar, se o de baixo também caiu)
export function cairDoAndar(m, gente, desce = ANDAR) {
  for (const j of gente) {
    const vai = { x: j.x, z: j.z - desce };
    mudarDeAndar(m, j, vai);
    m.desencaixar(j);
    m.evento('despencou', j.x, j.z, { j: j.id });
  }
}
// o que estava largado no chão de lá também desce, e a trouxa continua marcada no mapa do dono
export function descerSoltos(m, soltos, desce) {
  for (const s of soltos) {
    m.tirarSolto(s);
    const { id, x, z, ...coisa } = s;
    const novo = m.largar(coisa, x, z - desce, 0);
    for (const j of Object.values(m.jogadores)) {
      const k = j.trouxas.findIndex((t) => t.id === id);
      if (k < 0) continue;
      j.trouxas[k] = { id: novo.id, x: novo.x, z: novo.z };
      j.v++;
    }
  }
}

// Um lugar visto de onde se está. No andar de cima vale o rumo do térreo, sem mudar de andar
export function ladoDeCa(terreno, de, alvo) {
  const vai = outroLado(terreno, { x: de.x, z: noTerreo(de.z) }, { ...alvo, z: noTerreo(alvo.z) });
  return { ...vai, z: vai.z + de.z - noTerreo(de.z) };
}
// o que se vê, passado para o térreo: é o que o mapa desenha
export function vistaNoTerreo(v) {
  const desce = (o) => o && (noAlto(o.z) ? { ...o, z: noTerreo(o.z) } : o);
  const { eu } = v;
  return { ...v, eu: { ...desce(eu), cama: desce(eu.cama), trouxas: eu.trouxas.map(desce) }, jogadores: v.jogadores.map(desce) };
}
