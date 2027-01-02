// O traçado 'ruas': o muro com torres e portões, a praça com o poço, as ruas, os prédios de porta para a rua, as luzes e os
// quintais. As ruas saem todas primeiro e se encontram: o que se ergue depois nunca cai nelas.
import { PECAS } from '../dados/itens.js';
import { girar } from '../lugares/moldes.js';
import { LADOS, AO_REDOR, k } from './grade.js';
import { canto, celasDe, levantar, noGiro } from './predio.js';

const RUMOS = [[1, 0], [0, 1], [-1, 0], [0, -1]];
// o travesseiro para o fundo do cômodo (g da cama: 0 norte, 1 oeste, 2 sul, 3 leste)
const CABECEIRA = [0, 3, 2, 1];

export function ruas(o) {
  const { ficha, cx, cz, raio, sorte, seco, entre, um, obst, caminho, planta, peca } = o;
  const entreReais = ([a, b]) => a + sorte() * (b - a);

  // ---- a forma: um retângulo de cantos cortados dentro do círculo
  const meiaX = raio * entreReais(ficha.forma.meio);
  const meiaZ = raio * entreReais(ficha.forma.meio);
  const corte = (meiaX + meiaZ) * entreReais(ficha.forma.corte);
  const dentro = (x, z) => {
    const [u, v] = [Math.abs(x + 0.5 - cx), Math.abs(z + 0.5 - cz)];
    return u <= meiaX && v <= meiaZ && u + v <= corte && Math.hypot(u, v) <= raio - 0.5;
  };
  const muro = new Set();
  const miolo = []; // o de dentro do muro, seco
  const lim = Math.ceil(raio);
  for (let z = cz - lim; z <= cz + lim; z++)
    for (let x = cx - lim; x <= cx + lim; x++) {
      if (!dentro(x, z)) continue;
      if (AO_REDOR.some(([a, b]) => !dentro(x + a, z + b))) muro.add(k(x, z));
      else if (seco(x, z)) miolo.push([x, z]);
    }
  const noMiolo = new Set(miolo.map(([x, z]) => k(x, z)));

  // ---- as ruas: a praça, uma de cada portão até ela, uma de cada lado dela e a que acompanha o muro
  const P = entre(...ficha.praca);
  planta.praca = { x: cx, z: cz, raio: P };
  const quantas = entre(...ficha.entorno.entradas);
  const lados = [0, 1, 2, 3].map((d) => [sorte(), d]).sort((a, b) => a[0] - b[0]).slice(0, quantas).map(([, d]) => d).sort();
  const portoes = lados.map((d) => ({ d, desvio: entre(-3, 3) }));
  const segunda = [0, 1, 2, 3].map(() => P + entre(...ficha.quarteirao));
  // quanto o bloco anda para o lado `d` e quanto está deslocado dele, em blocos a partir do centro
  const rumo = (x, z, d) => {
    const [u, v] = [x + 0.5 - cx, z + 0.5 - cz];
    const [dx, dz] = RUMOS[d];
    return [u * dx + v * dz, dx ? v : u];
  };
  const noPortao = (x, z, { d, desvio }) => {
    const [vai, lado] = rumo(x, z, d);
    return vai > 0 && Math.abs(lado - desvio - 0.5) < 1.5;
  };
  for (const [x, z] of miolo) {
    const praca = Math.abs(x + 0.5 - cx) < P && Math.abs(z + 0.5 - cz) < P;
    const larga = segunda.some((s, d) => {
      const [vai] = rumo(x, z, d);
      return vai > s && vai < s + 2;
    });
    const aoMuro = () => {
      for (let j = -2; j <= 2; j++) for (let i = -2; i <= 2; i++) if (muro.has(k(x + i, z + j))) return true;
      return false;
    };
    if (praca || larga || portoes.some((q) => noPortao(x, z, q)) || aoMuro()) caminho.add(k(x, z));
  }

  // ---- o muro: portão onde a rua sai, torre dos lados dele e nas quinas
  const abertos = new Map(); // bloco do muro -> índice da entrada
  for (const c of muro) {
    const [x, z] = c.split(',').map(Number);
    const e = portoes.findIndex((q) => noPortao(x, z, q));
    if (e >= 0 && seco(x, z)) abertos.set(c, e);
  }
  const torres = new Set();
  const doMuro = [...muro].map((c) => c.split(',').map(Number)).filter(([x, z]) => seco(x, z) && !abertos.has(k(x, z)));
  for (const [x, z] of doMuro) if (portoes.some(({ d, desvio }) => rumo(x, z, d)[0] > P && Math.abs(Math.abs(rumo(x, z, d)[1] - desvio - 0.5) - 2) < 0.5)) torres.add(k(x, z));
  for (let n = 0; n < 8; n++) {
    const a = ((n + 0.5) * Math.PI) / 4;
    const vale = ([x, z]) => (x + 0.5 - cx) * Math.cos(a) + (z + 0.5 - cz) * Math.sin(a);
    const quina = doMuro.reduce((m, p) => (!m || vale(p) > vale(m) ? p : m), null);
    if (quina && ![...torres].some((t) => Math.hypot(...t.split(',').map((v, i) => v - quina[i])) < 6)) torres.add(k(...quina));
  }
  for (const [x, z] of doMuro) peca(torres.has(k(x, z)) ? ficha.entorno.torre : ficha.entorno.cerca, x, z);
  for (const [c, e] of abertos) {
    const [x, z] = c.split(',').map(Number);
    // `g`: a linha do muro ali corre em x (0) ou em z (1)
    peca(ficha.entorno.portao, x, z, { aberto: true, g: RUMOS[portoes[e].d][0] ? 1 : 0 });
    caminho.add(c);
  }
  portoes.forEach(({ d, desvio }, entrada) => {
    const [dx, dz] = RUMOS[d];
    // o ponto a `vai` blocos do centro, na linha do portão, `lado` blocos para o lado
    const ponto = (vai, lado = 0) => {
      const l = desvio + 0.5 + lado;
      return dx ? { x: cx + dx * vai, z: cz + l } : { x: cx + l, z: cz + dz * vai };
    };
    let fim = P;
    while (fim < raio && !abertos.has(k(Math.floor(ponto(fim + 0.5).x), Math.floor(ponto(fim + 0.5).z)))) fim++;
    planta.entradas.push(ponto(fim + 2.5));
    // um guarda de cada lado do portão, por dentro
    for (const lado of [-1, 1]) {
      const p = ponto(fim - 1.5, lado);
      if (caminho.has(k(Math.floor(p.x), Math.floor(p.z)))) planta.guardas.push({ ...p, entrada });
    }
  });

  // ---- a praça: o poço ou a fonte, as bancas da feira e uma luz em cada canto
  const luzes = [];
  // peça solta no meio da rua: ocupa o lugar e sai do caminho
  const naRua = (tipo, x, z) => {
    const { w, h } = PECAS[tipo];
    const celas = Array.from({ length: w * h }, (_, i) => [x + (i % w), z + Math.floor(i / w)]);
    if (!celas.every(([a, b]) => noMiolo.has(k(a, b)) && !obst.has(k(a, b)))) return null;
    for (const [a, b] of celas) {
      obst.add(k(a, b));
      caminho.delete(k(a, b));
    }
    return peca(tipo, x, z);
  };
  const acender = (x, z) => {
    if (naRua(ficha.luz.peca, x, z) !== null) luzes.push([x, z]);
  };
  const fonte = um(ficha.centro);
  const idFonte = naRua(fonte, cx - 1, cz - 1);
  if (idFonte !== null) planta.trabalhos.push({ tipo: 'poco', x: cx + 0.5, z: cz + 1.5, peca: idFonte });
  for (const x of [cx - P, cx + P - 1]) for (const z of [cz - P, cz + P - 1]) acender(x, z);
  const bancas = [[-1, -1], [1, -1], [-1, 1], [1, 1]].map((q) => [sorte(), q]).sort((a, b) => a[0] - b[0]).slice(0, entre(...ficha.bancas));
  for (const [, [sx, sz]] of bancas) {
    const [x, z] = [cx + sx * (P - 3) - 1, cz + sz * (P - 3) - (sz > 0 ? 1 : 0)];
    const id = naRua('bancaFeira', x, z);
    if (id !== null) planta.trabalhos.push({ tipo: 'feira', x: x + 1, z: z + 1.5, peca: id });
  }

  // ---- os prédios, cada um com a porta numa rua
  const portas = []; // [quadrado de rua, giro]: onde uma porta pode dar
  for (const c of caminho) {
    const s = c.split(',').map(Number);
    if (!abertos.has(c)) for (let giro = 0; giro < 4; giro++) portas.push({ s, giro, q: sorte() });
  }
  const enfileirar = (vale) => [...portas].sort((a, b) => vale(a) - vale(b));
  const meio = ({ s }) => Math.hypot(s[0] + 0.5 - cx, s[1] + 0.5 - cz);
  const aoPortao = ({ s }) => Math.min(...planta.entradas.map((e) => Math.hypot(s[0] - e.x, s[1] - e.z)));

  // tenta erguer um cômodo de `m` com a porta dando em `s`; devolve { no, vao } ou null
  function erguer(m, { s, giro }, estilo, teto) {
    if (!caminho.has(k(...s))) return null;
    const vao = (m.w - 1) >> 1;
    const [ax, az] = girar(vao - (m.w >> 1), m.h - (m.h >> 1), giro);
    const no = noGiro(m, s[0] - ax, s[1] - az, giro);
    const celas = celasDe(no, m);
    if (!celas.every(([x, z]) => noMiolo.has(k(x, z))) || !o.cabe(celas)) return null;
    celas.forEach((p) => obst.add(k(...p)));
    levantar(o, no, m, vao, estilo, teto);
    return { no, vao };
  }
  // um móvel no lugar dele; o que tem mais de um quadrado ocupa os vizinhos de fundo (a cama) ou de lado e fundo
  function mobiliar(no, giro, i, j, tipo) {
    const { w, h, camas } = PECAS[tipo];
    const celas = Array.from({ length: w * h }, (_, n) => no(i + (n % w), j + Math.floor(n / w)));
    return peca(tipo, ...canto(celas), camas ? { g: CABECEIRA[giro] } : {});
  }
  function anotar(papel, { no, vao }, m, ids) {
    const soleira = no(vao, m.h);
    const dentroDaPorta = no(vao, m.h - 2);
    const celas = celasDe(no, m);
    const [x0, z0] = canto(celas);
    const predio = {
      papel,
      x: dentroDaPorta[0] + 0.5,
      z: dentroDaPorta[1] + 0.5,
      porta: { x: soleira[0] + 0.5, z: soleira[1] + 0.5 },
      area: { x: x0, z: z0, w: Math.max(...celas.map((c) => c[0])) - x0 + 1, h: Math.max(...celas.map((c) => c[1])) - z0 + 1 },
      camas: ids.filter((id) => PECAS[planta.pecas[id].tipo].camas),
    };
    planta.predios.push(predio);
    return predio;
  }
  const placas = new Set();

  for (const m of ficha.predios) {
    for (const porta of enfileirar(m.perto === 'portao' ? (p) => aoPortao(p) + p.q * 6 : (p) => meio(p) + p.q * 6)) {
      const feito = erguer(m, porta, ficha.estilos[m.estilo], m.teto);
      if (!feito) continue;
      const ids = m.moveis.map(([i, j, tipo]) => mobiliar(feito.no, porta.giro, i, j, tipo));
      anotar(m.papel, feito, m, ids);
      const [a, b] = feito.no(m.trabalho.i, m.trabalho.j);
      planta.trabalhos.push({ tipo: m.papel, x: a + 0.5, z: b + 0.5, peca: ids[m.trabalho.movel], predio: planta.predios.length - 1 });
      // a placa do ofício, na rua, ao lado da porta
      for (const i of [feito.vao + 1, feito.vao - 1]) {
        const c = feito.no(i, m.h);
        if (!caminho.has(k(...c)) || placas.has(k(...c))) continue;
        placas.add(k(...c));
        peca(m.placa, ...c);
        break;
      }
      break;
    }
  }

  let faltam = entre(...ficha.casas.quantas);
  for (const porta of enfileirar((p) => p.q)) {
    if (!faltam) break;
    if (placas.has(k(...porta.s))) continue;
    const m = um(ficha.casas.moldes);
    const teto = um(ficha.telhados);
    const feito = erguer(m, porta, ficha.estilos.reboco, teto);
    if (!feito) continue;
    faltam--;
    const { no } = feito;
    // uma ou duas camas nos cantos do fundo
    const lado = sorte() < 0.5 ? 0 : m.w - 1;
    const cantos = m.w > 3 && sorte() < 0.6 ? [lado, m.w - 1 - lado] : [lado];
    const ids = cantos.map((i) => mobiliar(no, porta.giro, i, 0, ficha.cama));
    if (cantos.length === 1 && sorte() < ficha.casas.bau) peca(ficha.bau, ...no(m.w - 1 - lado, 0));
    for (const i of [0, m.w - 1]) if (sorte() < 0.6) peca(um(ficha.casas.enfeites), ...no(i, m.h - 1));
    const { x, z, porta: p, camas } = anotar('moradia', feito, m, ids);
    planta.casas.push({ x, z, porta: p, camas });
  }

  // ---- as luzes: na beira das ruas, espalhadas, e mais onde sobrar cama ou rua no escuro
  const beiraDeRua = miolo.filter(([x, z]) => !obst.has(k(x, z)) && !caminho.has(k(x, z)) && LADOS.some(([a, b]) => caminho.has(k(x + a, z + b))));
  const longeDaLuz = (x, z) => luzes.reduce((m, [a, b]) => Math.min(m, Math.hypot(a - x, b - z)), Infinity);
  const porLuz = ([x, z]) => {
    if (obst.has(k(x, z))) return;
    obst.add(k(x, z));
    peca(ficha.luz.peca, x, z);
    luzes.push([x, z]);
  };
  for (const [, p] of beiraDeRua.map((p) => [sorte(), p]).sort((a, b) => a[0] - b[0])) if (longeDaLuz(...p) >= ficha.luz.espaco) porLuz(p);
  const alcance = PECAS[ficha.luz.peca].luz.raio - 0.5;
  const camas = planta.predios.flatMap((p) => p.camas).map((id) => [planta.pecas[id].x, planta.pecas[id].z]);
  const escuros = [...camas, ...[...caminho].map((c) => c.split(',').map(Number))];
  for (const [x, z] of escuros) {
    if (longeDaLuz(x, z) <= alcance) continue;
    const perto = beiraDeRua.filter((p) => !obst.has(k(...p))).sort((a, b) => Math.hypot(a[0] - x, a[1] - z) - Math.hypot(b[0] - x, b[1] - z))[0];
    if (perto && Math.hypot(perto[0] - x, perto[1] - z) <= alcance) porLuz(perto);
  }

  // ---- os quintais, nos cantos que sobraram e que dão para a rua
  let quintais = entre(...ficha.quintais.quantos);
  for (const [, [x, z]] of miolo.map((p) => [sorte(), p]).sort((a, b) => a[0] - b[0])) {
    if (!quintais) break;
    const m = um(ficha.quintais.lista);
    const celas = m.pecas.flatMap(([dx, dz, tipo]) => {
      const { w, h } = PECAS[tipo];
      return Array.from({ length: w * h }, (_, i) => [x + dx + (i % w), z + dz + Math.floor(i / w)]);
    });
    if (!celas.every(([a, b]) => noMiolo.has(k(a, b))) || !o.cabe(celas)) continue;
    const posto = celas.flatMap(([i, j]) => LADOS.map(([a, b]) => [i + a, j + b])).find((p) => caminho.has(k(...p)));
    if (!posto) continue;
    quintais--;
    celas.forEach((p) => obst.add(k(...p)));
    const ids = m.pecas.map(([dx, dz, tipo]) => peca(tipo, x + dx, z + dz));
    if (m.trabalho) planta.trabalhos.push({ tipo: m.trabalho, x: posto[0] + 0.5, z: posto[1] + 0.5, peca: ids[0] });
  }
}
