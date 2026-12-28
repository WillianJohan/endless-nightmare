// Os andares da casa. Como a caverna, cada andar é outro pedaço do mesmo mapa: mesmo x, e z somado de ANDAR por andar. Assim luz,
// golpe, construção, salvar e rede valem lá em cima sem conta nova. Só se pisa e se constrói onde há chão: o telhado de baixo, o chão
// construído que se apoia em algo, ou o alto da escada.
import { ladoDeCa as outroLado, naCaverna } from './cavernas.js';
import { CHUNK } from './dados/regras.js';
import { beirasDe, chaveBeira } from './casa.js';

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

// há onde pisar neste ponto de um andar de cima?
export const temChao = (terreno, x, z) => !!lajeDe(terreno, x, z) || terreno.temPiso(x, z) || !!vaoEm(terreno, x, z);
// ---- o chão construído sem telhado embaixo: ele se segura numa parede de baixo, na escada, num telhado, ou no chão vizinho que se segure
const VOLTA = [[1, 0], [-1, 0], [0, 1], [0, -1]];
// `menos`: a peça que vai sair não conta
function seSegura(terreno, x, z, menos) {
  const vale = (p) => !!p && p.id !== menos?.id;
  if (vale(lajeDe(terreno, x, z))) return true;
  if (beirasDe(x, z - ANDAR).some(([a, b, g]) => vale(terreno.beiras.get(chaveBeira(a, b, g))))) return true;
  return VOLTA.some(([a, b]) => vale(vaoEm(terreno, x + a, z + b)) || vale(lajeDe(terreno, x + a, z + b)));
}
export const apoiado = (terreno, x, z, menos = null) =>
  seSegura(terreno, x, z, menos) ||
  VOLTA.some(([a, b]) => {
    const p = terreno.pisos.get(chave(x + a, z + b));
    return p && p.id !== menos?.id;
  });
// os chãos construídos que ficariam no ar sem `menos`, a partir dos quadrados dados
function noAr(terreno, quadrados, menos) {
  const vistos = new Set();
  const caem = [];
  for (const [x0, z0] of quadrados) {
    const grupo = [];
    const fila = [[x0, z0]];
    let firme = false;
    while (fila.length) {
      const [x, z] = fila.pop();
      const k = chave(x, z);
      const p = terreno.pisos.get(k);
      if (vistos.has(k) || !p || p.id === menos?.id) continue;
      vistos.add(k);
      grupo.push([x, z]);
      firme ||= seSegura(terreno, x, z, menos);
      for (const [a, b] of VOLTA) fila.push([x + a, z + b]);
    }
    if (!firme) caem.push(...grupo);
  }
  return caem;
}
// os quadrados do andar de cima (ou do mesmo, para um chão de lá) que deixam de ter chão se `p` sair: [[x, z]]
export function perdem(terreno, p) {
  if (camadaDe(p.z) === 'caverna') return [];
  const { tipo } = p;
  const teto = !!p.celas;
  const escada = tipo === 'escada';
  const piso = noAlto(p.z) && terreno.pisos.get(chave(p.x, p.z))?.id === p.id;
  const beira = [0, 1].some((g) => terreno.beiras.get(chaveBeira(p.x, p.z, g))?.id === p.id);
  if (!teto && !escada && !piso && !beira) return [];
  if (!piso && camadaDe(p.z) === ANDARES) return [];
  const deitada = (p.g ?? 0) & 1;
  const dele = teto
    ? p.celas.map(([a, b]) => [p.x + a, p.z + b + ANDAR])
    : escada
      ? [[p.x, p.z + ANDAR], [p.x + (deitada ? 1 : 0), p.z + ANDAR + (deitada ? 0 : 1)]]
      : piso
        ? [[p.x, p.z]]
        : [[p.x, p.z + ANDAR], deitada ? [p.x - 1, p.z + ANDAR] : [p.x, p.z - 1 + ANDAR]];
  const perto = dele.flatMap(([x, z]) => [[x, z], ...VOLTA.map(([a, b]) => [x + a, z + b])]);
  const caem = noAr(terreno, perto, p);
  const saem = new Set(caem.map(String));
  // o próprio lugar da peça também perde o chão, se nada mais o segura
  const fica = (q) => !!q && q.id !== p.id;
  if (!beira)
    for (const [x, z] of dele) {
      const k = chave(x, z);
      if (saem.has(k) || fica(lajeDe(terreno, x, z)) || fica(vaoEm(terreno, x, z)) || fica(terreno.pisos.get(k))) continue;
      saem.add(k);
      caem.push([x, z]);
    }
  return caem;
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
// com ou sem telhado ela sobe; só não há aonde chegar do último andar, nem na caverna
export const escadaLeva = (terreno, p) => camadaDe(p.z) !== 'caverna' && camadaDe(p.z) < ANDARES;
// as duas pontas são planas por meio bloco: por ali se entra e se sai também pelos lados
const PLANO = 0.5;
// o ponto está no caminho da escada: subindo, descendo ou entrando por uma ponta
export function passaNaEscada(terreno, p, x, z, raio) {
  if (!escadaLeva(terreno, p)) return false;
  const { u, v, decima } = naEscada(p, x, z);
  const andou = decima ? 2 - u : u; // desde a ponta por onde se entra neste andar
  return andou < PLANO || (Math.abs(v) <= PASSA && andou < 2 - raio);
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
      if (longe < -PLANO - 0.1 || longe > raio + 0.15 || Math.abs(v) > 0.8 || entra < passo * 0.6) continue;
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
  return Math.min(1, Math.max(0, (u - PLANO + 0.05) / (2 - 2 * PLANO + 0.1))) - (decima ? 1 : 0);
}
// passou do meio da escada: o corpo vai para o outro andar, no mesmo lugar
export function trocarDeAndar(terreno, corpo, folga = 1e-5) {
  const p = escadaEm(terreno, corpo.x, corpo.z);
  if (!p || !escadaLeva(terreno, p)) return false;
  const { u, decima } = naEscada(p, corpo.x, corpo.z);
  // a folga cobre a conta quebrada de somar e tirar ANDAR: a tela e o mundo têm de decidir igual
  if (decima ? u > 1 - folga : u < 1 + folga) return false;
  corpo.z += decima ? -ANDAR : ANDAR;
  return true;
}
function mudarDeAndar(m, j, vai) {
  Object.assign(j, { x: vai.x, z: vai.z, salto: (j.salto ?? 0) + 1, folga: 2, dorme: null, recarga: 0.4 });
  j.v++; // leva o `salto` novo a quem está de visita
  m.chunksVivos();
}

// ---- o que se apoia no chão de um andar de cima
// as peças, as pessoas e o que está largado nos quadrados que perdem o chão
// `vaos`: as bocas de escada que estavam no telhado que caiu; a escada fica, mas não segura as paredes em volta delas
export function emCimaDe(m, quadrados, vaos = []) {
  const pecas = new Set();
  const t = m.terreno;
  const dele = new Set(quadrados.map(([x, z]) => `${x},${z}`));
  const semChao = new Set([...dele, ...vaos.map(String)]);
  for (const [x, z] of quadrados)
    for (const p of [t.celas.get(`${x},${z}`), t.pisos.get(`${x},${z}`), t.tetos.get(`${x},${z}`)]) if (p) pecas.add(p);
  for (const [x, z] of [...quadrados, ...vaos]) {
    // a parede fica enquanto o outro lado dela tiver chão
    for (const [bx, bz, g, vai] of beirasDe(x, z)) {
      const p = t.beiras.get(chaveBeira(bx, bz, g));
      if (p && (semChao.has(vai.join()) || !temChao(t, vai[0], vai[1]))) pecas.add(p);
    }
  }
  const gente = Object.values(m.jogadores).filter((j) => dele.has(chave(j.x, j.z)));
  const chunks = new Set([...dele].map((k) => k.split(',').map((n) => Math.floor(n / CHUNK)).join()));
  const soltos = [...chunks].flatMap((k) => Object.values(t.registros.get(k)?.soltos ?? {})).filter((s) => dele.has(chave(s.x, s.z)));
  return { pecas: [...pecas], gente, soltos };
}
// quem está no andar de cima e só tem esta escada para descer
export function gentePresaPor(m, p) {
  if (!escadaLeva(m.terreno, p)) return [];
  const deitada = (p.g ?? 0) & 1;
  const fila = [[p.x, p.z + ANDAR], [p.x + (deitada ? 1 : 0), p.z + ANDAR + (deitada ? 0 : 1)]];
  const vistos = new Set(fila.map(String));
  // anda por todo o chão ligado a ela, à procura de outra escada
  for (const [x, z] of fila) {
    const v = vaoEm(m.terreno, x, z);
    if (v && v.id !== p.id) return [];
    for (const [a, b] of VOLTA) {
      const k = `${x + a},${z + b}`;
      if (vistos.has(k) || vistos.size > 600 || !temChao(m.terreno, x + a, z + b)) continue;
      vistos.add(k);
      fila.push([x + a, z + b]);
    }
  }
  return Object.values(m.jogadores).filter((j) => vistos.has(chave(j.x, j.z)));
}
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
