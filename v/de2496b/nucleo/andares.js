// Os andares da casa. Como a caverna, cada andar é outro pedaço do mesmo mapa: mesmo x, e z somado de ANDAR por andar. Assim luz,
// golpe, construção, salvar e rede valem lá em cima sem conta nova. Constrói-se em qualquer lugar, sem apoio nenhum; só se pisa onde há
// chão: o telhado de baixo, o chão construído ou o alto da escada.
import { ladoDeCa as outroLado, naCaverna } from './cavernas.js';
import { CHUNK } from './dados/regras.js';
import { PECAS } from './dados/itens.js';
import { comodo } from './casa.js';

export const ANDAR = 1536 * 2000; // múltiplo de CHUNK, como o FUNDO das cavernas
export const ANDARES = 2; // quantos o mapa guarda em cima do térreo: há mundo salvo com casa de três pisos
export const ALTO_DA_OBRA = 1; // até que andar se constrói hoje: a casa tem o térreo e mais um, com telhado em cima

// 'caverna', ou o número do andar: 0 é o térreo
export const camadaDe = (z) => (naCaverna(z) ? 'caverna' : Math.min(ANDARES, Math.max(0, Math.round(z / ANDAR))));
export const noAlto = (z) => camadaDe(z) > 0;
// alto demais para construir? O que já estava acima do limite (`menos`) ainda se vira e se arruma por lá
export const altoDemais = (z, menos = null) =>
  noAlto(z) && camadaDe(z) > ALTO_DA_OBRA && !(menos && camadaDe(menos.z) === camadaDe(z));
// o mesmo ponto visto do térreo
export const noTerreo = (z) => (noAlto(z) ? z - camadaDe(z) * ANDAR : z);
// quem está em `de`, visto da altura de `z`. Só vale um andar para cima ou para baixo: dali se alcança com a mão
export function naAltura(de, z) {
  const [a, b] = [camadaDe(de.z), camadaDe(z)];
  return a === b || a === 'caverna' || b === 'caverna' || Math.abs(a - b) > 1 ? de : { x: de.x, z: de.z + (b - a) * ANDAR };
}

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
const VOLTA = [[1, 0], [-1, 0], [0, 1], [0, -1]];
// o telhado escolhido lá em cima, onde não há chão, é posto no andar de baixo e vira o chão; onde já há, cobre a cabeça
// O quarto com paredes e algum piso se fecha por cima mesmo mirando um buraco no chão dele
export const zDoTelhado = (terreno, x, z) => (noAlto(z) && !temChao(terreno, x, z) && !quartoSemTelhado(terreno, x, z) ? z - ANDAR : z);
// o que há de piso de verdade neste quadrado: a escada sozinha não faz o andar
const temPisoOuLaje = (terreno, x, z) => !!lajeDe(terreno, x, z) || terreno.temPiso(x, z);
// um quadrado ainda descoberto do quarto fechado e com piso, do andar de cima, em volta deste ponto; ou null
export function quartoSemTelhado(terreno, x, z) {
  const celas = comodo(terreno, x, z);
  return celas?.some(([a, b]) => temPisoOuLaje(terreno, a, b)) ? (celas.find((c) => !terreno.tetos.has(String(c))) ?? null) : null;
}
// Onde fica o telhado mirado neste quadrado: { x, z }. Lá em cima, por fora da parede mas rente a ela, é o quarto que ele fecha: quem está
// dentro mira a beirada, e quem aponta o alto da parede acerta atrás dela. Cômodo aberto logo abaixo da mira vem antes
const RENTE = 2; // quadrados
export function lugarDoTelhado(terreno, x, z) {
  const la = { x, z: zDoTelhado(terreno, x, z) };
  if (la.z === z || comodo(terreno, x, la.z)?.some((c) => !terreno.tetos.has(String(c)))) return la;
  const perto = [];
  for (let j = -RENTE; j <= RENTE; j++)
    for (let i = -RENTE; i <= RENTE; i++) {
      const [a, b] = [x + i, z + j];
      if (temPisoOuLaje(terreno, a, b) && !terreno.tetos.has(chave(a, b))) perto.push([i * i + j * j, a, b]);
    }
  for (const [, a, b] of perto.sort((p, q) => p[0] - q[0])) if (quartoSemTelhado(terreno, a, b)) return { x: a, z: b };
  return la;
}
// os quadrados de um andar de cima em que se pisa por causa desta peça: [[x, z]]
export function pisaEm(p) {
  if (camadaDe(p.z) === 'caverna') return [];
  if (p.celas) return p.celas.map(([a, b]) => [p.x + a, p.z + b + ANDAR]);
  if (p.tipo === 'escada') return [[p.x, p.z + ANDAR], p.g & 1 ? [p.x + 1, p.z + ANDAR] : [p.x, p.z + 1 + ANDAR]];
  return PECAS[p.tipo].piso && noAlto(p.z) ? [[p.x, p.z]] : [];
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

// ---- o chão que sai. As construções ficam onde estão, mesmo no ar; quem estava em cima e o que estava largado caem
// até onde uma coisa solta neste ponto cai
export function ateOChao(terreno, x, z) {
  while (noAlto(z) && !temChao(terreno, x, z)) z -= ANDAR;
  return z;
}
export function cairDe(m, quadrados) {
  const t = m.terreno;
  const dele = new Set(quadrados.filter(([x, z]) => !temChao(t, x, z)).map(String));
  if (!dele.size) return;
  cairDoAndar(m, Object.values(m.jogadores).filter((j) => dele.has(chave(j.x, j.z))));
  const chunks = new Set([...dele].map((k) => k.split(',').map((n) => Math.floor(n / CHUNK)).join()));
  descerSoltos(m, [...chunks].flatMap((k) => Object.values(t.registros.get(k)?.soltos ?? {})).filter((s) => dele.has(chave(s.x, s.z))));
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
// cada um desce um andar, e segue caindo se lá também não houver chão
export function cairDoAndar(m, gente) {
  for (const j of gente) {
    mudarDeAndar(m, j, { x: j.x, z: ateOChao(m.terreno, j.x, j.z - ANDAR) });
    m.desencaixar(j);
    m.evento('despencou', j.x, j.z, { j: j.id });
  }
}
// o que estava largado no chão de lá também desce, e a trouxa continua marcada no mapa do dono
function descerSoltos(m, soltos) {
  for (const s of soltos) {
    m.tirarSolto(s);
    const { id, x, z, ...coisa } = s;
    const novo = m.largar(coisa, x, z, 0);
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
