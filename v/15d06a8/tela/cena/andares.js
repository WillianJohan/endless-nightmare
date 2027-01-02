// Os andares na cena. Nas regras cada andar é outro pedaço do mapa (nucleo/andares.js); aqui ele volta para cima do térreo, na
// altura das paredes. Também decide o que some: os andares de cima de quem está dentro da casa, ou atrás dela.
import { ANDAR, ANDARES, alturaNaEscada } from '../../nucleo/andares.js';
import { ladosDa } from '../../nucleo/casa.js';

export const ALTO = 1.9; // de um piso ao outro, em blocos na tela: a altura da parede
const DURA = 0.25;
const LONGE = 18; // blocos: daí para fora nem o andar mais alto tampa quem joga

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
// o telhado com escada chegando nele ou do lado, com algo em cima ou emendado num chão de lá, é o piso do andar de cima
function ehPiso(t, celas) {
  if (andarDe(celas[0][1]) >= ANDARES) return false;
  return celas.some(([x, z]) => {
    if ([[0, 0], ...VIZINHOS].some(([a, b]) => t.celas.get(`${x + a},${z + b}`)?.tipo === 'escada' || t.pisos.has(`${x + a},${z + b + ANDAR}`))) return true;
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
    this.laje = 0; // o andar em que se constrói de outro: nele todo telhado é piso
    this.pisos = new Set(); // quadrados de telhado que são piso
    this.cobertas = new Set(); // quadrados do térreo com telhado ou chão em cima
    this.altas = new Set(); // quadrados dos andares de cima com parede do lado ou móvel
    this.lista = []; // cada casa uma vez
    this.casas = new Map(); // quadrado do térreo -> { celas, some: quanto cada andar já sumiu }
  }
  #contar(t) {
    const chave = `${t.obras}|${t.tetos?.size}|${t.pisos?.size}|${t.beiras?.size}|${this.laje}`;
    if (chave === this.visto) return;
    this.visto = chave;
    this.pisos.clear();
    const antes = this.casas;
    this.casas = new Map();
    this.lista = [];
    if (!t.tetos) return;
    for (const celas of grupos(new Set(t.tetos.keys()))) if (andarDe(celas[0][1]) === this.laje - 1 || ehPiso(t, celas)) for (const c of celas) this.pisos.add(String(c));
    // a planta da casa vista do térreo: o que tem telhado, ou chão construído em cima
    const planta = new Set();
    for (const camada of [t.tetos, t.pisos])
      for (const k of camada.keys()) {
        const [x, z] = k.split(',').map(Number);
        if (camada === t.tetos || andarDe(z)) planta.add(`${x},${chaoDe(z)}`);
      }
    this.cobertas = new Set(planta);
    // e o que foi posto lá em cima sem chão nenhum
    this.altas.clear();
    const alta = (x, z) => {
      if (!andarDe(z)) return;
      this.altas.add(`${x},${z}`);
      planta.add(`${x},${chaoDe(z)}`);
    };
    for (const k of t.celas.keys()) alta(...k.split(',').map(Number));
    for (const p of t.beiras.values()) for (const [x, z] of ladosDa(p.x, p.z, p.g)) alta(x, z);
    if (!planta.size) return;
    for (const celas of grupos(planta)) {
      const velha = celas.map((c) => antes.get(String(c))).find(Boolean);
      const lados = celas.map((c) => c[0]);
      const fundos = celas.map((c) => c[1]);
      // por andar, os quadrados em que há algo lá em cima: só eles podem tampar
      const altos = Array.from({ length: ANDARES + 1 }, (_, m) =>
        m ? celas.filter(([x, z]) => t.tetos.has(`${x},${z + (m - 1) * ANDAR}`) || t.pisos.has(`${x},${z + m * ANDAR}`) || this.altas.has(`${x},${z + m * ANDAR}`)) : []);
      const casa = { celas, altos, caixa: [Math.min(...lados), Math.max(...lados), Math.min(...fundos), Math.max(...fundos)], some: velha?.some ?? Array(ANDARES + 1).fill(0) };
      for (const c of celas) this.casas.set(String(c), casa);
    }
    this.lista = [...new Set(this.casas.values())];
  }
  // `obra`: com uma peça na mão, o que está em cima não some de todo para quem está fora
  // `sobe`: quantos andares o da obra (`quem` já está nele) fica acima de quem joga
  passo(t, quem, camera, dt, obra = false, sobe = 0) {
    this.laje = sobe ? andarDe(quem.z) : 0;
    this.#contar(t);
    const n = andarDe(quem.z);
    const [qx, qz] = [quem.x, chaoDe(quem.z)];
    const { F, R, seno } = camera;
    const aqui = `${Math.floor(qx)},${Math.floor(qz)}`;
    const minha = this.cobertas.has(aqui) ? this.casas.get(aqui) : null; // do lado de uma parede alta não é dentro
    for (const casa of this.lista) {
      const [x0, x1, z0, z1] = casa.caixa;
      const longe = qx < x0 - LONGE || qx > x1 + LONGE || qz < z0 - LONGE || qz > z1 + LONGE;
      let some = false;
      for (let m = n + 1; m <= ANDARES; m++) {
        some ||= casa === minha || (!longe && casa.altos[m].some(([x, z]) => {
          const [dx, dz] = [x + 0.5 - qx, z + 0.5 - qz];
          const d = -(dx * F.x + dz * F.z);
          const pe = (m - n) * ALTO - d * seno; // onde o piso dele fica na tela, a partir do pé da pessoa
          return d > -0.5 && Math.abs(dx * R.x + dz * R.z) < 1.1 && pe < 1.7 && pe + ALTO + 0.6 > 0.2;
        }));
        const quer = !some ? 0 : sobe < 0 ? 0.75 : obra && casa !== minha ? 0.6 : 1;
        casa.some[m] = casa.some[m] < quer ? Math.min(quer, casa.some[m] + dt / DURA) : Math.max(quer, casa.some[m] - dt / DURA);
      }
      // construindo cá de baixo, o piso de cima da própria pessoa deixa ver por onde ela anda
      const fica = sobe > 0 && casa === minha ? 0.35 : 0;
      for (let m = 1; m <= n; m++) casa.some[m] = casa.some[m] < fica ? Math.min(fica, casa.some[m] + dt / DURA) : Math.max(fica, casa.some[m] - dt / DURA);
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
