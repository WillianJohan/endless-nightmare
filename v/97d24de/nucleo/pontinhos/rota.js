// O caminho do Pontinho: de quadrado em quadrado, em volta de tudo o que é sólido. Ele é baixinho e passa por baixo de porta e portão.
// Um não atrapalha o outro. `noCaminho` serve também para a tela, que só recebe a rota e as horas de saída e de chegada.
import { COISAS } from '../dados/biomas.js';
import { PECAS } from '../dados/itens.js';
import { beirasDe, chaveBeira } from '../casa.js';
import { distPeca, medidas } from '../terreno.js';

const FOLGA = 12; // até onde a volta pode passar do retângulo entre os dois
const VISITA = 1400; // quadrados olhados antes de desistir

function livre(t, x, z) {
  if (t.naAgua(x + 0.5, z + 0.5) || t.fechado(x + 0.5, z + 0.5)) return false;
  const p = t.celas.get(`${x},${z}`);
  if (p && !PECAS[p.tipo].passa && !PECAS[p.tipo].porta && !p.aberto) return false;
  const c = t.coisaEm(x, z);
  return !c || c.tirado || !COISAS[c.tipo].solido;
}
const parede = (t, x, z, k) => {
  const [a, b, g] = beirasDe(x, z)[k];
  const p = t.beiras.get(chaveBeira(a, b, g));
  return !!p && !PECAS[p.tipo].porta;
};
const VAO = [[1, 0], [0, 1], [-1, 0], [0, -1]]; // na mesma ordem de `beirasDe`

// de um ponto até encostar na peça: [[x, z], ...], ou null se não há por onde. O começo pode ser dentro de alguma coisa
export function rota(terreno, de, peca) {
  const x0 = Math.floor(de.x);
  const z0 = Math.floor(de.z);
  const perto = (x, z) => distPeca(peca, x + 0.5, z + 0.5) <= 0.55;
  const [xa, xb] = [Math.min(x0, peca.x) - FOLGA, Math.max(x0, peca.x) + FOLGA];
  const [za, zb] = [Math.min(z0, peca.z) - FOLGA, Math.max(z0, peca.z) + FOLGA];
  const k0 = `${x0},${z0}`;
  const vistos = new Map([[k0, { x: x0, z: z0, g: 0, de: null, feito: false }]]);
  const fila = [vistos.get(k0)];
  const falta = (n) => distPeca(peca, n.x + 0.5, n.z + 0.5);
  fila[0].f = falta(fila[0]);
  for (let conta = 0; fila.length && conta < VISITA; conta++) {
    let i = 0;
    for (let k = 1; k < fila.length; k++) if (fila[k].f < fila[i].f) i = k;
    const n = fila[i];
    fila[i] = fila.at(-1);
    fila.pop();
    n.feito = true;
    if (perto(n.x, n.z)) return enxuta(n, de);
    VAO.forEach(([dx, dz], k) => {
      const [x, z] = [n.x + dx, n.z + dz];
      if (x < xa || x > xb || z < za || z > zb) return;
      const chave = `${x},${z}`;
      const ja = vistos.get(chave);
      const g = n.g + 1;
      if (ja && (ja.feito || ja.g <= g)) return;
      if (parede(terreno, n.x, n.z, k) || (!ja && !livre(terreno, x, z))) return;
      const novo = ja ?? { x, z, feito: false };
      Object.assign(novo, { g, de: n });
      novo.f = g + falta(novo) * 1.001;
      if (ja) return;
      vistos.set(chave, novo);
      fila.push(novo);
    });
  }
  return null;
}
// um lugar livre encostado na peça: de onde sai quem nunca andou, e onde para quem trabalhou sem ninguém ver
export function beira(terreno, peca) {
  const { w, h } = medidas(peca);
  const volta = [];
  for (let i = 0; i < w; i++) volta.push([peca.x + i, peca.z + h]);
  for (let j = h - 1; j >= 0; j--) volta.push([peca.x + w, peca.z + j], [peca.x - 1, peca.z + j]);
  for (let i = 0; i < w; i++) volta.push([peca.x + i, peca.z - 1]);
  const [x, z] = volta.find(([a, b]) => livre(terreno, a, b)) ?? volta[0];
  return { x: x + 0.5, z: z + 0.5 };
}
// quantos blocos há entre uma peça e outra
export function vaoEntre(a, b) {
  const [da, db] = [medidas(a), medidas(b)];
  return Math.hypot(Math.max(0, b.x - a.x - da.w, a.x - b.x - db.w), Math.max(0, b.z - a.z - da.h, a.z - b.z - db.h));
}
// só as pontas e as curvas
function enxuta(fim, de) {
  const pontos = [];
  for (let n = fim; n; n = n.de) pontos.unshift([n.x + 0.5, n.z + 0.5]);
  pontos[0] = [Math.round(de.x * 100) / 100, Math.round(de.z * 100) / 100];
  if (pontos.length === 1) return pontos;
  return pontos.filter(([x, z], k) => {
    const [a, b] = [pontos[k - 1], pontos[k + 1]];
    return !a || !b || (x - a[0]) * (b[1] - z) !== (z - a[1]) * (b[0] - x);
  });
}
export const comprimento = (r) => r.slice(1).reduce((s, [x, z], k) => s + Math.hypot(x - r[k][0], z - r[k][1]), 0);
// onde está quem anda por esta rota, com `f` de 0 a 1: { x, z, a }
export function noCaminho(r, f) {
  let falta = comprimento(r) * Math.max(0, Math.min(1, f));
  for (let k = 1; k < r.length; k++) {
    const [[x, z], [u, w]] = [r[k - 1], r[k]];
    const d = Math.hypot(u - x, w - z);
    if (falta > d && k < r.length - 1) {
      falta -= d;
      continue;
    }
    const q = d ? Math.min(1, falta / d) : 1;
    return { x: x + (u - x) * q, z: z + (w - z) * q, a: Math.atan2(w - z, u - x) };
  }
  return { x: r[0][0], z: r[0][1], a: Math.PI / 2 };
}
