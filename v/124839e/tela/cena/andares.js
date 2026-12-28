// Os andares na cena. Nas regras cada andar é outro pedaço do mapa (nucleo/andares.js); aqui ele volta para cima do térreo, na
// altura das paredes. Também decide o que some: os andares de cima de quem está dentro da casa, ou atrás dela.
import { ANDAR, ANDARES, alturaNaEscada } from '../../nucleo/andares.js';

export const ALTO = 1.9; // de um piso ao outro, em blocos na tela: a altura da parede
const DURA = 0.25;

const CAVERNA = ANDAR * (ANDARES + 0.5);
// 0 no térreo (e na caverna, que não tem andares)
export const andarDe = (z) => (z < ANDAR / 2 || z > CAVERNA ? 0 : Math.round(z / ANDAR));
export const chaoDe = (z) => z - andarDe(z) * ANDAR;
// a altura do piso neste ponto, contando o degrau de quem está na escada
export const alturaEm = (t, x, z) => (andarDe(z) + (t?.celas ? alturaNaEscada(t, x, z) : 0)) * ALTO;

const VIZINHOS = [[1, 0], [-1, 0], [0, 1], [0, -1]];
// os grupos de quadrados encostados
function grupos(quadrados) {
  const vistas = new Set();
  const lista = [];
  for (const chave of quadrados) {
    if (vistas.has(chave)) continue;
    const celas = [];
    const fila = [chave.split(',').map(Number)];
    vistas.add(chave);
    while (fila.length) {
      const [x, z] = fila.pop();
      celas.push([x, z]);
      for (const [dx, dz] of VIZINHOS) {
        const k = `${x + dx},${z + dz}`;
        if (!quadrados.has(k) || vistas.has(k)) continue;
        vistas.add(k);
        fila.push([x + dx, z + dz]);
      }
    }
    lista.push(celas);
  }
  return lista;
}
// o telhado com escada chegando nele, ou com algo em cima, é o piso do andar de cima
function ehPiso(t, celas) {
  if (andarDe(celas[0][1]) >= ANDARES) return false;
  return celas.some(([x, z]) => {
    if (t.celas.get(`${x},${z}`)?.tipo === 'escada') return true;
    const k = `${x},${z + ANDAR}`;
    return t.celas.has(k) || t.pisos.has(k) || t.tetos.has(k) || t.beiras.has(`0:${k}`) || t.beiras.has(`1:${k}`);
  });
}

export class Andares {
  constructor() {
    this.limpar();
  }
  limpar() {
    this.visto = null;
    this.pisos = new Set(); // quadrados de telhado que são piso
    this.casas = new Map(); // quadrado do térreo -> { celas, some: quanto cada andar já sumiu }
  }
  #contar(t) {
    const chave = `${t.obras}|${t.tetos?.size}|${t.pisos?.size}|${t.beiras?.size}`;
    if (chave === this.visto) return;
    this.visto = chave;
    this.pisos.clear();
    const antes = this.casas;
    this.casas = new Map();
    if (!t.tetos) return;
    for (const celas of grupos(new Set(t.tetos.keys()))) if (ehPiso(t, celas)) for (const c of celas) this.pisos.add(String(c));
    // a planta da casa vista do térreo: o que tem telhado, ou chão construído em cima
    const planta = new Set();
    for (const camada of [t.tetos, t.pisos])
      for (const k of camada.keys()) {
        const [x, z] = k.split(',').map(Number);
        if (camada === t.tetos || andarDe(z)) planta.add(`${x},${chaoDe(z)}`);
      }
    if (!planta.size) return;
    for (const celas of grupos(planta)) {
      const velha = celas.map((c) => antes.get(String(c))).find(Boolean);
      const casa = { celas, some: velha?.some ?? Array(ANDARES + 1).fill(0) };
      for (const c of celas) this.casas.set(String(c), casa);
    }
  }
  passo(t, quem, camera, dt) {
    this.#contar(t);
    const n = andarDe(quem.z);
    const [qx, qz] = [quem.x, chaoDe(quem.z)];
    const { F, R, seno } = camera;
    const minha = this.casas.get(`${Math.floor(qx)},${Math.floor(qz)}`);
    for (const casa of new Set(this.casas.values())) {
      let some = false;
      for (let m = n + 1; m <= ANDARES; m++) {
        some ||= casa === minha || casa.celas.some(([x, z]) => {
          if (!t.tetos.has(`${x},${z + (m - 1) * ANDAR}`) && !t.pisos.has(`${x},${z + m * ANDAR}`)) return false;
          const [dx, dz] = [x + 0.5 - qx, z + 0.5 - qz];
          const d = -(dx * F.x + dz * F.z);
          const pe = (m - n) * ALTO - d * seno; // onde o piso dele fica na tela, a partir do pé da pessoa
          return d > -0.5 && Math.abs(dx * R.x + dz * R.z) < 1.1 && pe < 1.7 && pe + ALTO + 0.6 > 0.2;
        });
        casa.some[m] = some ? Math.min(1, casa.some[m] + dt / DURA) : Math.max(0, casa.some[m] - dt / DURA);
      }
      for (let m = 1; m <= n; m++) casa.some[m] = Math.max(0, casa.some[m] - dt / DURA);
    }
  }
  // de 0 a 1, quanto já sumiu o que está neste ponto
  some(x, z) {
    const n = andarDe(z);
    if (!n) return 0;
    const c = z - n * ANDAR;
    // a parede da beira fica na linha: o quadrado dela pode ser o do lado
    for (const [dx, dz] of [[0, 0], [-0.5, 0], [0, -0.5], [0.5, 0], [0, 0.5]]) {
      const casa = this.casas.get(`${Math.floor(x + dx)},${Math.floor(c + dz)}`);
      if (casa) return casa.some[n];
    }
    return 0;
  }
}
