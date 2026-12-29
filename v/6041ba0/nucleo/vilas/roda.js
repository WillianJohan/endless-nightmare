// O traçado 'roda': o fogo no meio, ruas retas até a borda, cabanas em volta, o que há entre elas e a cerca.
import { PECAS } from '../dados/itens.js';
import { porta } from '../lugares/moldes.js';
import { LADOS, AO_REDOR, k } from './grade.js';
import { canto, celasDe, levantar, noGiro } from './predio.js';

const LUZ_CAMA = 12.3; // até onde uma cama fica da luz do fogo (o raio dele é 13)

export function roda(o) {
  const { ficha, cx, cz, raio, sorte, seco, entre, um, obst, caminho, planta, longe, livre, peca } = o;
  // ---- o meio: o fogo (2x2) e a praça livre em volta
  const { fogo, praca, assentos, quantos } = ficha.centro;
  const lareira = (o.lareira = { x: cx - 1, z: cz - 1 });
  peca(fogo, lareira.x, lareira.z);
  for (const [a, b] of [[0, 0], [1, 0], [0, 1], [1, 1]]) obst.add(k(lareira.x + a, lareira.z + b));
  for (let z = cz - 5; z < cz + 5; z++)
    for (let x = cx - 5; x < cx + 5; x++) if (longe(x, z) <= praca && !obst.has(k(x, z)) && seco(x, z)) caminho.add(k(x, z));

  // ---- as entradas: ruas retas, de duas larguras, da praça até a borda, pelo rumo menos molhado
  const nEntradas = entre(...ficha.entorno.entradas);
  const rua = (a) => {
    const celas = new Map();
    for (let t = 2; t <= raio + 1; t += 0.25)
      for (const l of [-0.5, 0.5]) {
        const x = Math.floor(cx + Math.cos(a) * t - Math.sin(a) * l);
        const z = Math.floor(cz + Math.sin(a) * t + Math.cos(a) * l);
        celas.set(k(x, z), [x, z]);
      }
    return [...celas.values()];
  };
  let melhor = null;
  for (let t = 0; t < 8; t++) {
    const base = sorte() * Math.PI * 2;
    const rumos = Array.from({ length: nEntradas }, (_, i) => base + (i / nEntradas) * Math.PI * 2 + (sorte() - 0.5) * 0.5);
    const molhado = rumos.reduce((s, a) => s + rua(a).filter(([x, z]) => !seco(x, z)).length, 0);
    if (!melhor || molhado < melhor.molhado) melhor = { rumos, molhado };
  }
  const portoes = new Set();
  for (const a of melhor.rumos) {
    for (const [x, z] of rua(a)) {
      if (obst.has(k(x, z)) || !seco(x, z) || longe(x, z) > raio) continue;
      caminho.add(k(x, z));
      portoes.add(k(x, z));
    }
    planta.entradas.push({ x: cx + Math.cos(a) * (raio + 1.5), z: cz + Math.sin(a) * (raio + 1.5) });
  }

  // ---- cabanas, uma por fatia da roda
  const n = entre(...ficha.casas.quantas);
  const base = sorte() * Math.PI * 2;
  for (let i = 0; i < n; i++)
    for (let t = 0; t < 40; t++) {
      const a = base + (i / n) * Math.PI * 2 + (sorte() - 0.5) * (0.4 + t * 0.05);
      const [de, ate] = ficha.casas.distancia;
      const d = de + sorte() * (ate - de);
      if (cabana(o, um(ficha.casas.moldes), Math.round(cx + Math.cos(a) * d), Math.round(cz + Math.sin(a) * d), a)) break;
    }
  // o que não falta, e depois uns extras sorteados
  const extras = Array.from({ length: entre(...ficha.extras.quantos) }, () => um(ficha.extras.lista));
  for (const nome of [...ficha.sempre, ...extras]) modulo(o, ficha.modulos[nome]);
  // um lampião em cada entrada, e mais alguns pela vila
  const lampiao = { pecas: [[0, 0, ficha.lampiao]] };
  for (const e of planta.entradas) modulo(o, lampiao, Math.atan2(e.z - cz, e.x - cx), [raio - 4, raio - 2]);
  for (let i = entre(...ficha.lampioes); i > 0; i--) modulo(o, lampiao);

  // ---- os assentos em volta do fogo, fora das ruas
  for (let n = entre(...quantos), t = 0; n > 0 && t < 40; t++) {
    const a = sorte() * Math.PI * 2;
    const [x, z] = [Math.floor(cx + Math.cos(a) * 2.8), Math.floor(cz + Math.sin(a) * 2.8)];
    if (portoes.has(k(x, z)) || obst.has(k(x, z)) || !seco(x, z) || AO_REDOR.some(([i, j]) => obst.has(k(x + i, z + j)))) continue;
    obst.add(k(x, z));
    caminho.delete(k(x, z));
    peca(um(assentos), x, z);
    n--;
  }

  // ---- a volta: cerca na borda, com portão aberto onde passa rua
  const lim = Math.ceil(raio);
  for (let z = cz - lim; z <= cz + lim; z++)
    for (let x = cx - lim; x <= cx + lim; x++) {
      if (longe(x, z) > raio || !LADOS.some(([a, b]) => longe(x + a, z + b) > raio)) continue;
      if (portoes.has(k(x, z))) peca(ficha.entorno.portao, x, z, { aberto: true });
      else if (seco(x, z) && !obst.has(k(x, z))) peca(ficha.entorno.cerca, x, z);
    }

  // ---- os postos de guarda, dos dois lados de cada entrada, por dentro
  melhor.rumos.forEach((a, entrada) => {
    for (const lado of [-2.2, 2.2])
      for (let t = raio - 2.5; t > 3; t -= 1) {
        const x = Math.floor(cx + Math.cos(a) * t - Math.sin(a) * lado);
        const z = Math.floor(cz + Math.sin(a) * t + Math.cos(a) * lado);
        if (!livre(x, z, 1.2)) continue;
        planta.guardas.push({ x: x + 0.5, z: z + 0.5, entrada });
        break;
      }
  });
}

// Uma cabana de `w` por `h` por dentro, com a porta virada para o fogo: paredes nas beiradas, telhado, cama e baú. Devolve se coube
function cabana(o, m, x, z, rumo) {
  const { ficha, sorte, um, planta, obst, lareira } = o;
  const { w, h } = m;
  const c = ficha.casas;
  // o giro em que a porta (embaixo, no desenho de origem) mais olha para o centro
  let giro = 0;
  let melhor = -2;
  for (let g = 0; g < 4; g++) {
    const [px, pz] = porta(g);
    const v = -(px * Math.cos(rumo) + pz * Math.sin(rumo));
    if (v > melhor) [melhor, giro] = [v, g];
  }
  const no = noGiro(m, x, z, giro);
  const celas = celasDe(no, m);
  if (!o.cabe(celas)) return false;
  // a cama fica num canto do fundo e o baú no outro; o vão da porta é no meio da frente
  const vao = (w - 1) >> 1;
  const lado = sorte() < 0.5 ? 0 : w - 1;
  const cama = [no(lado, 0), no(lado, 1)];
  if (cama.some(([a, b]) => Math.hypot(a - lareira.x, b - lareira.z) > LUZ_CAMA)) return false;
  const soleira = no(vao, h);
  const rua = o.atehCaminho(soleira, new Set(celas.map((p) => k(...p))));
  if (!rua) return false;
  o.reservar(rua);
  celas.forEach((p) => obst.add(k(...p)));

  levantar(o, no, m, vao, c, c.teto);
  const idCama = o.peca(c.cama, ...canto(cama), { g: giro & 1 });
  o.peca(c.bau, ...no(w - 1 - lado, 0));
  // um ou dois enfeites nos cantos da frente, que a porta nunca ocupa
  for (const i of [0, w - 1]) if (sorte() < 0.6) o.peca(um(c.enfeites), ...no(i, h - 1));
  const meio = no(vao, h - 2);
  planta.casas.push({
    x: meio[0] + 0.5,
    z: meio[1] + 0.5,
    porta: { x: soleira[0] + 0.5, z: soleira[1] + 0.5 },
    camas: [idCama],
  });
  return true;
}

// Um conjunto de peças no chão aberto, com um bloco livre de um lado para quem vai trabalhar nele
function modulo(o, m, rumo = null, faixa = [4.5, o.raio - 3]) {
  const { cx, cz, sorte, planta, obst } = o;
  const celasEm = (x, z) =>
    m.pecas.flatMap(([dx, dz, tipo]) => {
      const { w, h } = PECAS[tipo];
      return Array.from({ length: w * h }, (_, i) => [x + dx + (i % w), z + dz + Math.floor(i / w)]);
    });
  for (let t = 0; t < 60; t++) {
    const a = rumo === null ? sorte() * Math.PI * 2 : rumo + (sorte() - 0.5) * 0.9;
    const d = faixa[0] + sorte() * (faixa[1] - faixa[0]);
    const [x, z] = [Math.floor(cx + Math.cos(a) * d), Math.floor(cz + Math.sin(a) * d)];
    const celas = celasEm(x, z);
    if (!o.cabe(celas)) continue;
    // onde se dorme fica na luz do fogo
    if (m.pecas.some((q) => PECAS[q[2]].camas) && celas.some(([i, j]) => Math.hypot(i - o.lareira.x, j - o.lareira.z) > LUZ_CAMA)) continue;
    // o bloco de serviço: o encostado mais perto do fogo que se alcança
    const dele = new Set(celas.map((p) => k(...p)));
    const beiras = celas
      .flatMap(([i, j]) => LADOS.map(([a, b]) => [i + a, j + b]))
      .filter((p) => !dele.has(k(...p)))
      .sort((p, q) => Math.hypot(p[0] - cx, p[1] - cz) - Math.hypot(q[0] - cx, q[1] - cz));
    let rua = null;
    for (const p of beiras) if ((rua = o.atehCaminho(p, dele))) break;
    if (!rua) continue;
    o.reservar(rua);
    celas.forEach((p) => obst.add(k(...p)));
    const ids = m.pecas.map(([dx, dz, tipo]) => o.peca(tipo, x + dx, z + dz));
    const posto = rua.at(-1); // a busca devolve do caminho até o ponto de partida
    if (m.trabalho) planta.trabalhos.push({ tipo: m.trabalho, x: posto[0] + 0.5, z: posto[1] + 0.5, peca: ids[0] });
    for (const id of ids) if (PECAS[planta.pecas[id].tipo].camas) planta.casas.push({ x: posto[0] + 0.5, z: posto[1] + 0.5, porta: { x: posto[0] + 0.5, z: posto[1] + 0.5 }, camas: [id] });
    return true;
  }
  return false;
}
