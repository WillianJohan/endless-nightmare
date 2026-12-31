// As cavernas. Cada quadra do mundo tem uma boca na superfície; por dentro ela é outro pedaço do mesmo mapa, muito ao sul, onde
// é sempre noite. Assim tudo o que já vale no mundo (luz, bicho, golpe, construção, salvar, rede) vale lá embaixo.
// Tudo sai da semente. O que muda (selo quebrado, veio minerado, rocha cavada) fica nos registros de chunk, como o resto.
// São três níveis, um embaixo do outro: mesmo x, e z somado de FUNDO por nível. O 1 tem as cavernas de sala e guardião, uma por quadra;
// o 2 e o 3 são galerias sem fim, sem boca nenhuma: só se chega por uma descida aberta por alguém (descida.js).
import { CHUNK } from './dados/regras.js';
import { FAUNA_DA_CAVERNA, FAUNA_DO_FUNDO } from './dados/bichos.js';
import { ACHADOS_DO_FUNDO, FILOES, DIAMANTE, FILOES_DO_FUNDO } from './dados/minerador.js';

export const QUADRA = 192; // uma caverna por quadra
export const FUNDO = 1536 * 20000; // de quanto para o sul começa o mundo de baixo; múltiplo de CHUNK, QUADRA e 512
const LIMITE = FUNDO / 2;
export const NIVEIS = 3; // o quarto passaria do maior z que o arquivo salvo aceita (LONGE, em salvo/comum.js)
const DIVISA = 3; // blocos de rocha que não se cavam na beira da quadra, para uma caverna não invadir a outra
const MANCHA = 3; // lado do quadrado em que um minério se junta
const CLAREIRA = 4; // o que se limpa em volta da boca
export const naCaverna = (z) => z > LIMITE;
// 0 é a superfície (e os andares das casas); 1 a NIVEIS, quanto mais fundo maior
export const nivelDe = (z) => (naCaverna(z) ? Math.min(NIVEIS, Math.round(z / FUNDO)) : 0);

const memoria = (max) => {
  const m = new Map();
  return (chave, fazer) => {
    if (!m.has(chave)) {
      if (m.size >= max) m.clear();
      m.set(chave, fazer());
    }
    return m.get(chave);
  };
};
const noSegmento = (x, z, a, b) => {
  const dx = b.x - a.x;
  const dz = b.z - a.z;
  const k = Math.max(0, Math.min(1, ((x - a.x) * dx + (z - a.z) * dz) / (dx * dx + dz * dz || 1)));
  return Math.hypot(x - a.x - dx * k, z - a.z - dz * k);
};
// as pedras que marcam a boca de longe
const ENTORNO = [[0, 0, 'bocaCaverna'], [-3, -1, 'rocha'], [3, -1, 'rocha'], [-2, 2, 'pedra'], [3, 2, 'pedra'], [-3, 1, 'carvaoSolto']];

// o veio de uma sala, pelo sorteio dela
const veioDaSala = (r) => (r < 0.22 ? 'veioPrata' : r > 0.8 ? 'veioRedstone' : 'veio');

// Envolve o gerador do mundo: em cima acrescenta as bocas, embaixo responde ele mesmo
export function comCavernas(g) {
  const memoB = memoria(400);
  const memoD = memoria(60);

  // ---- a boca, na superfície: { id, i, j, x, z }, ou null se a quadra não tem lugar
  function boca(i, j) {
    return memoB(`${i},${j}`, () => {
      const inicio = i === 0 && j === 0; // a do começo é garantida e fica a uma caminhada curta
      for (let k = 0; k < (inicio ? 120 : 24); k++) {
        const a = g.sorte(i * 31 + k, j, 1801) * Math.PI * 2;
        const d = 75 + g.sorte(i * 31 + k, j, 1802) * 40;
        const x = Math.floor(inicio ? Math.cos(a) * d : (i + 0.15 + g.sorte(i * 31 + k, j, 1803) * 0.7) * QUADRA);
        const z = Math.floor(inicio ? Math.sin(a) * d : (j + 0.15 + g.sorte(i * 31 + k, j, 1804) * 0.7) * QUADRA);
        if (Math.hypot(x, z) < 70) continue;
        const seco = [[0, 0], [4, 0], [-4, 0], [0, 4], [0, -4]].every(([p, q]) => g.margem(x + p, z + q) > 0.05);
        if (!seco || (g.trilha?.(x, z) ?? 0) > 0 || g.lugaresPerto?.(x, z, 10).length) continue;
        return { id: `${i},${j}`, i, j, x, z };
      }
      return null;
    });
  }
  // a do começo pode cair em qualquer quadra vizinha: entra sempre na conta
  function bocasPerto(x, z, r) {
    const l = [];
    for (let j = Math.floor((z - r) / QUADRA); j <= Math.floor((z + r) / QUADRA); j++)
      for (let i = Math.floor((x - r) / QUADRA); i <= Math.floor((x + r) / QUADRA); i++) if (i || j) l.push(boca(i, j));
    l.push(boca(0, 0));
    return l.filter((b) => b && Math.hypot(b.x - x, b.z - z) <= r);
  }

  // ---- por dentro: salas em fila, com túneis; a última é o covil, e atrás do selo dele fica a câmara do tesouro
  function dentro(i, j) {
    return memoD(`${i},${j}`, () => {
      const s = (k, sal) => g.sorte(i * 97 + k, j * 89 + sal, 1820);
      const quantas = 3 + Math.floor(s(0, 1) * 3); // salas entre a entrada e o guardião
      const salas = [{ x: 0, z: 0, r: 5, k: 'entrada' }];
      const tuneis = [];
      for (let k = 1; k <= quantas + 1; k++) {
        const de = salas[k - 1];
        const ultima = k > quantas;
        const rumo = -Math.PI / 2 + (s(k, 2) - 0.5) * 1.9;
        const r = ultima ? 8.5 : 4.6 + s(k, 3) * 2;
        const d = de.r + r + 4 + s(k, 4) * 4;
        const sala = { x: de.x + Math.cos(rumo) * d, z: de.z + Math.sin(rumo) * d, r, k: ultima ? 'covil' : 'sala' };
        salas.push(sala);
        tuneis.push({ a: de, b: sala, w: 1.9 });
      }
      const covil = salas.at(-1);
      // dois becos com minério, saindo das salas do meio
      const meio = salas.slice(1, -1);
      for (let k = 0; k < 2; k++) {
        const de = meio[Math.floor(s(k, 5) * meio.length)];
        const lado = (k ? 1 : -1) * (0.15 + s(k, 6) * 0.5);
        const a = k ? lado : Math.PI + lado;
        const d = de.r + 10;
        const beco = { x: de.x + Math.cos(a) * d, z: de.z + Math.sin(a) * d, r: 4, k: 'beco' };
        if (salas.some((o) => o !== de && Math.hypot(o.x - beco.x, o.z - beco.z) < o.r + beco.r + 3)) continue;
        salas.push(beco);
        tuneis.push({ a: de, b: beco, w: 1.7 });
      }
      const camara = { x: covil.x, z: covil.z - covil.r - 6.5, r: 3.6, k: 'camara' };
      salas.push(camara);
      tuneis.push({ a: covil, b: camara, w: 1.6, reto: true });
      // centra na quadra
      const xs = salas.map((o) => o.x);
      const zs = salas.map((o) => o.z);
      const ox = Math.floor((i + 0.5) * QUADRA - (Math.min(...xs) + Math.max(...xs)) / 2);
      const oz = Math.floor(FUNDO + (j + 0.5) * QUADRA - (Math.min(...zs) + Math.max(...zs)) / 2);
      for (const o of salas) {
        o.x += ox + 0.5;
        o.z += oz + 0.5;
      }

      const coisas = new Map();
      const por = (x, z, tipo) => coisas.set(`${Math.floor(x)},${Math.floor(z)}`, tipo);
      const c = { id: `${i},${j}`, i, j, salas, tuneis, coisas, bichos: [], covil, camara, entrada: salas[0] };
      const bicho = (tipo, x, z) => c.bichos.push({ tipo, x, z });
      const longe = Math.hypot(i, j); // quanto mais longe do começo, pior quem mora
      const fauna = FAUNA_DA_CAVERNA.filter((f) => longe >= f.longe);
      const quem = (r) => fauna[Math.floor(r * fauna.length)].tipo;
      salas.forEach((o, n) => {
        const a0 = s(n, 7) * Math.PI * 2;
        const naBeira = (k, folga) => {
          const a = a0 + k * 2.4;
          return [o.x + Math.cos(a) * (o.r - folga), o.z + Math.sin(a) * (o.r - folga)];
        };
        if (o.k === 'sala') {
          const veios = 1 + Math.floor(s(n, 8) * 2);
          for (let k = 0; k < veios; k++) por(...naBeira(k, 1.4), veioDaSala(s(n * 7 + k, 9)));
          por(...naBeira(3, 1.6), 'estalagmite');
          for (let k = 0; k < 4; k++) {
            const q = s(n * 7 + k, 10);
            por(...naBeira(4 + k, 2.4 + (k % 2)), q < 0.3 ? 'carvaoSolto' : q < 0.55 ? 'cogumeloAzul' : q < 0.62 ? 'cristal' : 'pedra');
          }
          const tipo = quem(s(n, 11));
          for (let k = 0; k < Math.min(3, n); k++) bicho(tipo, o.x + (k - 1) * 1.4, o.z + (k % 2) * 1.4);
        } else if (o.k === 'beco') {
          for (let k = 0; k < 3; k++) por(...naBeira(k, 1.2), ['veio', 'veioPrata', 'cristalGrande'][Math.floor(s(n * 5 + k, 12) * 3)]);
          por(o.x, o.z, 'cogumeloAzul');
          bicho(quem(s(n, 13)), o.x + 1, o.z);
        } else if (o.k === 'covil') {
          for (let k = 0; k < 5; k++) por(...naBeira(k, 1.5), k % 2 ? 'estalagmite' : 'cogumeloAzul');
          bicho('guardiao', o.x, o.z - 2);
        } else if (o.k === 'camara') {
          por(o.x, o.z - 1.2, 'arcaCaverna');
          for (const [dx, dz, t] of [[-2, -0.6, 'cristalGrande'], [2, -0.6, 'cristalGrande'], [-2, 1, 'veioPrata'], [2, 1, 'veio']])
            por(o.x + dx, o.z + dz, t);
        }
      });
      // o caminho fica livre: nada sólido no eixo dos túneis
      for (const chave of [...coisas.keys()]) {
        const [x, z] = chave.split(',').map(Number);
        if (coisas.get(chave) !== 'arcaCaverna' && tuneis.some((t) => noSegmento(x + 0.5, z + 0.5, t.a, t.b) < 1.5)) coisas.delete(chave);
      }
      // toda caverna tem um veio de redstone: se nenhum saiu, um das salas vira. Só muda o tipo, nunca o lugar, e o da câmara selada não conta
      if (![...coisas.values()].includes('veioRedstone')) {
        const naSala = (chave) => {
          const [x, z] = chave.split(',').map(Number);
          return Math.hypot(x + 0.5 - camara.x, z + 0.5 - camara.z) > camara.r;
        };
        const vira = ['veio', 'veioPrata'].flatMap((t) => [...coisas].filter(([k, q]) => q === t && naSala(k)))[0];
        if (vira) coisas.set(vira[0], 'veioRedstone');
      }
      const { entrada } = c;
      if (boca(i, j)) por(entrada.x, entrada.z + entrada.r - 1.6, 'saidaCaverna'); // sem boca lá em cima não há por onde sair
      for (const dx of [-2.6, 2.6]) por(entrada.x + dx, entrada.z + 1.5, 'cogumeloAzul');
      c.chega = { x: entrada.x, z: entrada.z + entrada.r - 3.4 };
      c.selo = { x: Math.floor(covil.x), z: Math.floor(covil.z - covil.r - 1.2) };
      por(c.selo.x, c.selo.z, 'selo');
      return c;
    });
  }
  const daqui = (x, z) => dentro(Math.floor(x / QUADRA), Math.floor((z - FUNDO) / QUADRA));

  // as galerias dos níveis fundos: corredores que se cruzam e, de vez em quando, um salão
  function galeria(x, z, n) {
    const w = z - n * FUNDO;
    const sal = 1900 + n * 10;
    const corredor = (0.08 - Math.abs(g.ruido(x / 15, w / 15, sal) - 0.5)) / 0.038;
    const m = Math.max(corredor, (g.ruido(x / 22, w / 22, sal + 1) - 0.7) / 0.03);
    return m < 2.5 ? m + (g.ruido(x / 4, w / 4, sal + 2) - 0.5) * 1.4 : m;
  }
  // quanto falta até a parede: positivo é chão, zero ou menos é rocha
  function livre(x, z) {
    const n = nivelDe(z);
    if (n > 1) return galeria(x, z, n);
    const c = daqui(x, z);
    let m = -9;
    for (const o of c.salas) m = Math.max(m, o.r - Math.hypot(o.x - x, o.z - z));
    const torto = (g.ruido(x / 4, (z - FUNDO) / 4, 1830) - 0.5) * 1.5;
    if (m < 2) m += torto;
    for (const t of c.tuneis) m = Math.max(m, t.w - noSegmento(x, z, t.a, t.b) + (t.reto ? 0 : torto * 0.5));
    return m;
  }
  const fechado = (x, z) => livre(x, z) <= 0;

  // a rocha que não se cava: em volta da câmara e do corredor do selo, e na divisa da quadra. Só no nível 1
  function firme(x, z) {
    if (nivelDe(z) > 1) return false;
    const { camara, selo } = daqui(x, z);
    const daBeira = (v) => Math.min(v - Math.floor(v / QUADRA) * QUADRA, Math.ceil((v + 0.01) / QUADRA) * QUADRA - v);
    if (Math.min(daBeira(x), daBeira(z - FUNDO)) < DIVISA) return true;
    return Math.hypot(x - camara.x, z - camara.z) < camara.r + 3.2 || noSegmento(x, z, { x: selo.x + 0.5, z: selo.z + 0.5 }, camara) < 4;
  }
  // que rocha há num bloco fechado. O minério vem em manchas, e o melhor só longe das salas
  const memoM = memoria(4000);
  const filaoEm = (a, b) =>
    memoM(`${a},${b}`, () => {
      const { chance, filoes } = FILOES_DO_FUNDO[nivelDe(b * MANCHA)] ?? { chance: 0.3, filoes: FILOES };
      if (g.sorte(a, b, 1851) > chance) return null;
      const fundo = Math.max(0, -livre((a + 0.5) * MANCHA, (b + 0.5) * MANCHA));
      // sorteio à parte: o resto da rocha dos mapas de antes continua onde estava
      const d = DIAMANTE[nivelDe(b * MANCHA)];
      if (d && fundo >= d.desde && g.sorte(a, b, 1857) < d.parte) return 'rochaDiamante';
      const ha = filoes.filter(([, , desde]) => fundo >= desde);
      let q = g.sorte(a, b, 1852) * ha.reduce((s, [peso]) => s + peso, 0);
      return (ha.find(([peso]) => (q -= peso) < 0) ?? ha[0])[1];
    });
  function rochaEm(x, z) {
    if (firme(x + 0.5, z + 0.5)) return 'rochaFirme';
    const filao = g.sorte(x, z, 1853) < 0.6 && filaoEm(Math.floor(x / MANCHA), Math.floor(z / MANCHA));
    return filao || 'paredeCaverna';
  }

  // o que há num bloco de chão das galerias: encostado na parede, minério e cogumelo; no meio dos salões, estalagmite
  function achadoEm(x, z, n) {
    const { chance, lista } = ACHADOS_DO_FUNDO[n];
    const r = g.sorte(x, z, 1861);
    if (r > chance) return null;
    const m = livre(x + 0.5, z + 0.5);
    if (m > 3.5) return r < chance * 0.4 ? 'estalagmite' : null;
    if (m < 0.6 || m > 1.7) return null;
    let q = g.sorte(x, z, 1862) * lista.reduce((s, [peso]) => s + peso, 0);
    return (lista.find(([peso]) => (q -= peso) < 0) ?? lista[0])[1];
  }

  const memoC = memoria(80);
  const coisasDeBaixo = (cx, cz) => new Map(memoC(`${cx},${cz}`, () => gerarCoisas(cx, cz)));
  function gerarCoisas(cx, cz) {
    const saida = new Map();
    const x0 = cx * CHUNK;
    const z0 = cz * CHUNK;
    const memo = new Map();
    const eChao = (x, z) => {
      const k = (z - z0 + 1) * (CHUNK + 2) + (x - x0 + 1);
      if (!memo.has(k)) memo.set(k, !fechado(x + 0.5, z + 0.5));
      return memo.get(k);
    };
    const n = nivelDe(z0);
    const coisas = n > 1 ? null : daqui(x0 + 16, z0 + 16).coisas;
    for (let z = z0; z < z0 + CHUNK; z++)
      for (let x = x0; x < x0 + CHUNK; x++) {
        const i = (z - z0) * CHUNK + (x - x0);
        if (eChao(x, z)) {
          const tipo = coisas ? coisas.get(`${x},${z}`) : achadoEm(x, z, n);
          if (tipo) saida.set(i, tipo);
          continue;
        }
        // a parede é a rocha encostada no chão; o resto do escuro é maciço
        let beira = false;
        for (let b = -1; b <= 1 && !beira; b++) for (let a = -1; a <= 1 && !beira; a++) beira = eChao(x + a, z + b);
        if (beira) saida.set(i, rochaEm(x, z));
      }
    return saida;
  }

  // uns poucos grupos por chunk, cada um de uma espécie, onde a galeria dá lugar
  function moradoresDoFundo(cx, cz, n) {
    const { vagas, lista } = FAUNA_DO_FUNDO[n];
    const saida = [];
    for (let k = 0; k < vagas; k++) {
      const x = (cx + 0.06 + g.sorte(cx, cz, 1870 + k) * 0.88) * CHUNK;
      const z = (cz + 0.06 + g.sorte(cx, cz, 1880 + k) * 0.88) * CHUNK;
      if (livre(x, z) < 1) continue;
      let q = g.sorte(cx, cz, 1890 + k) * lista.reduce((s, f) => s + f.peso, 0);
      const f = lista.find((o) => (q -= o.peso) < 0) ?? lista[0];
      for (let i = 0; i < f.juntos; i++) {
        const [a, b] = [x + (i % 2) * 1.2, z + (i >> 1) * 1.2];
        if (i && livre(a, b) < 0.7) continue;
        saida.push({ id: `${cx}_${cz}_${400 + k * 10 + i}`, area: `${cx}_${cz}`, tipo: f.tipo, x: a, z: b });
      }
    }
    return saida;
  }

  const embaixo = {
    margem: () => 1,
    altura: () => 0,
    pesos: () => [1, 0, 0, 0],
    mistura(x, z) {
      const k = Math.max(0, Math.min(1, livre(x, z) + 0.9));
      return { caverna: k, vazio: 1 - k };
    },
    bioma: (x, z) => (fechado(x, z) ? 'vazio' : 'caverna'),
    nicho: (x, z) => (fechado(x, z) ? 'vazio' : 'caverna'),
    trilha: () => 0,
    via: () => null,
    lugaresPerto(x, z, r) {
      if (nivelDe(z) > 1) return [];
      const { id, i, j, chega } = daqui(x, z);
      if (!boca(i, j)) return [];
      const saida = { id: `saida${id}`, tipo: 'saida', x: chega.x, z: chega.z + 1.8, raio: 2, nome: 'Saída' };
      return Math.hypot(saida.x - x, saida.z - z) <= r ? [saida] : [];
    },
    enfeites(cx, cz) {
      const saida = [];
      const ocupados = coisasDeBaixo(cx, cz);
      for (let j = 0; j < CHUNK; j++)
        for (let i = 0; i < CHUNK; i++) {
          const x = cx * CHUNK + i;
          const z = cz * CHUNK + j;
          const r = g.sorte(x, z, 1840);
          if (r > 0.09 || ocupados.has(j * CHUNK + i) || livre(x + 0.5, z + 0.5) < 0.6) continue;
          const tipo = r < 0.05 ? 'pedrinha' : r < 0.075 ? 'cogumelinho' : 'linhaVermelha';
          saida.push({ tipo, x: x + 0.5, z: z + 0.5, v: Math.floor(r * 1000) & 3 });
        }
      return saida;
    },
    moradores(cx, cz) {
      const n = nivelDe(cz * CHUNK);
      if (n > 1) return moradoresDoFundo(cx, cz, n);
      const c = daqui(cx * CHUNK + 16, cz * CHUNK + 16);
      const lista = [];
      c.bichos.forEach(({ tipo, x, z }, k) => {
        if (Math.floor(x / CHUNK) !== cx || Math.floor(z / CHUNK) !== cz) return;
        lista.push({ id: `${cx}_${cz}_${400 + k}`, area: `caverna${c.id}`, tipo, x, z });
      });
      return lista;
    },
    coisas: coisasDeBaixo,
  };

  // ---- a superfície, com as bocas
  const emCima = {
    margem: g.margem,
    altura: g.altura,
    pesos: g.pesos,
    bioma: g.bioma,
    nicho: g.nicho ?? g.bioma,
    trilha: g.trilha ?? (() => 0),
    via: g.via ?? (() => null),
    mistura(x, z) {
      if (g.mistura) return g.mistura(x, z);
      const p = g.pesos(x, z); // o gerador 1 só conhece quatro
      return { floresta: p[0], pinheiral: p[1], campina: p[2], brejo: p[3] };
    },
    lugaresPerto: (x, z, r) => [
      ...(g.lugaresPerto?.(x, z, r) ?? []),
      ...bocasPerto(x, z, r).map((b) => ({ id: `caverna${b.id}`, tipo: 'caverna', x: b.x + 0.5, z: b.z + 0.5, raio: CLAREIRA, nome: 'Caverna' })),
    ],
    enfeites: g.enfeites ?? (() => []),
    moradores: g.moradores,
    coisas(cx, cz) {
      const saida = g.coisas(cx, cz);
      const x0 = cx * CHUNK;
      const z0 = cz * CHUNK;
      const em = (x, z) => (x >= x0 && x < x0 + CHUNK && z >= z0 && z < z0 + CHUNK ? (z - z0) * CHUNK + (x - x0) : -1);
      for (const b of bocasPerto(x0 + 16, z0 + 16, 30)) {
        for (let q = -CLAREIRA; q <= CLAREIRA; q++)
          for (let p = -CLAREIRA; p <= CLAREIRA; p++) if (Math.hypot(p, q) <= CLAREIRA) saida.delete(em(b.x + p, b.z + q));
        for (const [p, q, tipo] of ENTORNO) if (em(b.x + p, b.z + q) >= 0) saida.set(em(b.x + p, b.z + q), tipo);
      }
      return saida;
    },
  };

  const junto = { ...g };
  for (const nome of ['margem', 'altura', 'pesos', 'bioma', 'nicho', 'trilha', 'via', 'mistura', 'lugaresPerto'])
    junto[nome] = (x, z, mais) => (naCaverna(z) ? embaixo : emCima)[nome](x, z, mais);
  for (const nome of ['coisas', 'enfeites', 'moradores']) junto[nome] = (cx, cz) => (naCaverna(cz * CHUNK) ? embaixo : emCima)[nome](cx, cz);
  return Object.assign(junto, {
    fechado: (x, z) => naCaverna(z) && fechado(x, z),
    rochaEm,
    bocasPerto,
    // uma descida pode sair neste ponto? Longe da rocha que não se cava, do tesouro e do guardião
    podeSair(x, z) {
      if (nivelDe(z) > 1) return true;
      const { covil } = daqui(x, z);
      if (Math.hypot(x - covil.x, z - covil.z) < covil.r + 3) return false;
      for (let b = -4; b <= 4; b++) for (let a = -4; a <= 4; a++) if (firme(x + a, z + b)) return false;
      return true;
    },
    // a caverna de um ponto: por dentro, a de lá; em cima, a da boca que está ali. `boca` é null se não há como chegar. Nas galerias
    // dos níveis fundos não há sala, guardião nem selo: null
    caverna(x, z) {
      if (nivelDe(z) > 1) return null;
      if (naCaverna(z)) return { ...daqui(x, z), boca: boca(Math.floor(x / QUADRA), Math.floor((z - FUNDO) / QUADRA)) };
      const [b] = bocasPerto(x, z, 3);
      return b ? { ...dentro(b.i, b.j), boca: b } : null;
    },
  });
}

// Um lugar visto de onde se está. Em outro nível, quem o representa é a passagem por onde se vai até lá: a boca, a saída ou uma
// descida. Vale a de caminho mais curto, e andar embaixo da terra conta mais, porque pode ser preciso cavar
const CUSTO_EMBAIXO = 4;
export function ladoDeCa(terreno, de, alvo) {
  const [a, b] = [nivelDe(de.z), nivelDe(alvo.z)];
  if (a === b) return alvo;
  const sobe = b < a;
  const plano = (o) => ({ x: o.x, z: o.z - nivelDe(o.z) * FUNDO });
  const longe = (o, q) => Math.hypot(plano(o).x - plano(q).x, plano(o).z - plano(q).z);
  const ha = (terreno.descidas ?? [])
    .filter(([, z, , outro]) => nivelDe(z) === a && nivelDe(outro) === a + (sobe ? -1 : 1))
    .map(([x, z, lx, lz]) => ({ aqui: { x: x + 0.5, z: z + 0.5 }, la: { x: lx + 0.5, z: lz + 0.5 } }));
  if (Math.min(a, b) === 0 && (sobe ? a === 1 : true)) {
    const c = terreno.caverna(sobe ? de.x : alvo.x, sobe ? de.z : plano(alvo).z + FUNDO);
    if (c?.boca) {
      const boca = { x: c.boca.x + 0.5, z: c.boca.z + 0.5 };
      const saida = { x: c.chega.x, z: c.chega.z + 1.8 };
      ha.push(sobe ? { aqui: saida, la: boca } : { aqui: boca, la: saida });
    }
  }
  const custo = ({ aqui, la }) => longe(de, aqui) * (a ? CUSTO_EMBAIXO : 1) + longe(la, alvo) * (a + (sobe ? -1 : 1) ? CUSTO_EMBAIXO : 1);
  return ha.reduce((m, p) => (!m || custo(p) < custo(m) ? p : m), null)?.aqui ?? alvo;
}

// ---- o que acontece no mundo
// o guardião caiu: o selo se desfaz, o tesouro se abre e dali em diante a caverna é de quem a venceu
export function libertar(m, x, z) {
  const c = m.terreno.caverna(x, z);
  if (!c || m.terreno.cavernaLivre(x, z)) return;
  m.terreno.tirar(c.selo.x, c.selo.z, -1);
  m.evento('selo', c.selo.x + 0.5, c.selo.z + 0.5, {});
}
// passa a pessoa para o outro lado da boca em que ela está
export function atravessar(m, j, x, z) {
  const c = m.terreno.caverna(x, z);
  if (!c?.boca) return false;
  const desce = !naCaverna(z);
  const vai = desce ? c.chega : { x: c.boca.x + 0.5, z: c.boca.z + 2.6 };
  levarAoNivel(m, j, vai);
  return true;
}
// põe a pessoa num ponto de outro nível, e conta a ela em qual chegou
export function levarAoNivel(m, j, vai) {
  const desce = nivelDe(vai.z) > nivelDe(j.z);
  Object.assign(j, { x: vai.x, z: vai.z, salto: (j.salto ?? 0) + 1, folga: 2, dorme: null, recarga: 0.4 });
  j.v++; // leva o `salto` novo a quem está de visita; sem ele, todo passo seguinte é recusado
  m.chunksVivos();
  m.desencaixar(j);
  m.evento(desce ? 'entrouCaverna' : 'saiuCaverna', j.x, j.z, { j: j.id, n: nivelDe(j.z) });
}
