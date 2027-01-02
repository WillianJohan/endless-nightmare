// Onde ficam os lugares, as cenas e as trilhas do gerador 2. O chunk só pergunta o que o alcança: nada é criado na ordem da
// visita. Um lugar só olha para os de camada maior, então não há volta nem dependência de ordem.
import { PEQUENOS } from '../dados/lugares/pequenos.js';
import { MEDIOS } from '../dados/lugares/medios.js';
import { CASAS, QUINTAIS, PRACA, VILA } from '../dados/lugares/vila.js';
import { CENAS } from '../dados/lugares/cenas.js';
import { carimbar, porta, raioDe } from './moldes.js';

export const CAMADAS = {
  G: { lado: 520, raio: 30, chance: 0.6, longe: 220, sal: 1000 },
  M: { lado: 144, raio: 9, chance: 0.9, longe: 75, sal: 1100 },
  P: { lado: 52, raio: 5, chance: 0.92, longe: 26, sal: 1200 },
};
export const CENA = { lado: 20, chance: 0.9, sal: 1300 };
// quem acabou de ficar possível aparece mais: é o que mantém novidade para quem vai longe
const recente = (o, d) => (o.desde >= 400 && d - o.desde < 600 ? 8 : 1);
export const INICIO_CAMPO = { camp: 52, vila: 290 };
const TIPOS = { M: MEDIOS, P: PEQUENOS };

export function memoria(limite = 4000) {
  const m = new Map();
  return (chave, fazer) => {
    let v = m.get(chave);
    if (v === undefined) {
      v = fazer();
      if (m.size >= limite) m.clear();
      m.set(chave, v);
    }
    return v;
  };
}

// `seco(x, z)` é a margem só da natureza (sem trilha nem lugar) e `bioma(x, z)` o bioma do ponto
export function criarMapa({ sorte, ruido, seco, bioma }) {
  const memo = memoria();
  const memoT = memoria();

  // ---- o começo garantido: acampamento e vila em direções sorteadas, onde houver menos água
  const fixos = [];
  for (const [n, camada, dist, tipo] of [
    [1, 'M', INICIO_CAMPO.camp, 'acampamento'],
    [2, 'G', INICIO_CAMPO.vila, 'vila'],
  ]) {
    const base = sorte(n, 0, 950) * Math.PI * 2;
    let melhor = null;
    for (let k = 0; k < 24; k++) {
      const a = base + (k * Math.PI) / 12;
      const x = Math.floor(Math.cos(a) * dist) + 0.5;
      const z = Math.floor(Math.sin(a) * dist) + 0.5;
      let molhado = 0;
      for (let p = 0.2; p <= 1; p += 0.1) if (seco(x * p, z * p) < 0) molhado++;
      if (!melhor || molhado < melhor.molhado) melhor = { x, z, molhado };
      if (!molhado) break;
    }
    fixos.push(montarLugar(camada, `inicio${n}`, melhor.x, melhor.z, tipo, n, true));
  }

  function montarLugar(camada, id, x, z, tipo, n, fixo = false) {
    const giro = fixo ? 0 : Math.floor(sorte(n, x | 0, 951) * 4);
    const d = tipo === 'vila' ? VILA : TIPOS[camada][tipo];
    const raio = tipo === 'vila' ? CAMADAS.G.raio : raioDe(d.molde) + 0.5;
    return { id, camada, tipo, x, z, raio, giro, espelho: sorte(x | 0, z | 0, 952) < 0.5, nome: d.nome, agua: !!d.agua, fixo };
  }

  function escolher(camada, x, z, r) {
    if (camada === 'G') return 'vila';
    const b = bioma(x, z);
    const d = Math.hypot(x, z);
    const praia = seco(x, z) < 0.12;
    const podem = Object.entries(TIPOS[camada]).filter(
      ([, l]) => (l.desde ?? 0) <= d && (!l.biomas || l.biomas.includes(b) || (praia && l.biomas.includes('costa'))),
    );
    // quem só vive num canto do mundo pesa mais quando o canto aparece
    const peso = ([, l]) => (l.biomas ? 4 / Math.sqrt(l.biomas.length) : 1) * recente(l, d);
    let s = r * podem.reduce((t, p) => t + peso(p), 0);
    return (podem.find((p) => (s -= peso(p)) < 0) ?? podem[0])[0];
  }

  function lugar(camada, i, j) {
    return memo(`${camada}${i},${j}`, () => {
      const C = CAMADAS[camada];
      if (sorte(i, j, C.sal) > C.chance) return null;
      const f = C.raio + 4;
      const x = Math.floor(i * C.lado + f + sorte(i, j, C.sal + 1) * (C.lado - 2 * f)) + 0.5;
      const z = Math.floor(j * C.lado + f + sorte(i, j, C.sal + 2) * (C.lado - 2 * f)) + 0.5;
      if (Math.hypot(x, z) < C.longe || seco(x, z) < 0.03) return null;
      for (const o of fixos) if (Math.hypot(o.x - x, o.z - z) < o.raio + C.raio + 4) return null;
      for (const a of camada === 'G' ? [] : camada === 'M' ? ['G'] : ['G', 'M']) if (perto(a, x, z, C.raio + 3).length) return null;
      const tipo = escolher(camada, x, z, sorte(i, j, C.sal + 3));
      return montarLugar(camada, `${camada}:${i},${j}`, x, z, tipo, i * 7919 + j);
    });
  }

  // lugares da camada cujo círculo toca o círculo pedido
  function perto(camada, x, z, r) {
    const C = CAMADAS[camada];
    const alcance = r + C.raio;
    const toca = (l) => Math.hypot(l.x - x, l.z - z) <= r + l.raio;
    const saida = fixos.filter((l) => l.camada === camada && toca(l));
    for (let j = Math.floor((z - alcance) / C.lado); j <= Math.floor((z + alcance) / C.lado); j++) {
      for (let i = Math.floor((x - alcance) / C.lado); i <= Math.floor((x + alcance) / C.lado); i++) {
        const l = lugar(camada, i, j);
        if (l && toca(l)) saida.push(l);
      }
    }
    return saida;
  }
  const todosPerto = (x, z, r) => ['G', 'M', 'P'].flatMap((c) => perto(c, x, z, r));

  // ---- cenas
  function cena(i, j) {
    return memo(`c${i},${j}`, () => {
      if (sorte(i, j, CENA.sal) > CENA.chance) return null;
      const x = Math.floor(i * CENA.lado + 3 + sorte(i, j, CENA.sal + 1) * (CENA.lado - 6)) + 0.5;
      const z = Math.floor(j * CENA.lado + 3 + sorte(i, j, CENA.sal + 2) * (CENA.lado - 6)) + 0.5;
      const d = Math.hypot(x, z);
      if (d < 22 || seco(x, z) < 0.06 || todosPerto(x, z, 4).length) return null;
      const b = bioma(x, z);
      const podem = Object.entries(CENAS).filter(([, c]) => (c.desde ?? 0) <= d && (!c.biomas || c.biomas.includes(b)));
      let s = sorte(i, j, CENA.sal + 3) * podem.reduce((t, [, c]) => t + recente(c, d), 0);
      const [tipo, c] = podem.find(([, c]) => (s -= recente(c, d)) < 0) ?? podem[0];
      const giro = Math.floor(sorte(i, j, CENA.sal + 4) * 4);
      return { id: `c:${i},${j}`, tipo, x, z, raio: raioDe(c.molde) + 0.5, giro, espelho: sorte(i, j, CENA.sal + 5) < 0.5 };
    });
  }
  function cenasPerto(x, z, r) {
    const saida = [];
    for (let j = Math.floor((z - r - 4) / CENA.lado); j <= Math.floor((z + r + 4) / CENA.lado); j++) {
      for (let i = Math.floor((x - r - 4) / CENA.lado); i <= Math.floor((x + r + 4) / CENA.lado); i++) {
        const c = cena(i, j);
        if (c && Math.hypot(c.x - x, c.z - z) <= r + c.raio) saida.push(c);
      }
    }
    return saida;
  }

  // ---- as peças de um lugar
  function pecas(l) {
    return memoT(`p${l.id}`, () => {
      if (CENAS[l.tipo]) return carimbar(CENAS[l.tipo].molde, l.x, l.z, l.giro, l.espelho);
      if (l.tipo === 'vila') return vila(l).pecas;
      const saida = carimbar(TIPOS[l.camada][l.tipo].molde, l.x, l.z, l.giro, l.espelho);
      // o baú do começo é o primeiro baú do acampamento garantido
      if (l.fixo) {
        const b = saida.find((p) => p.tipo === 'bauVelho');
        if (b) b.tipo = 'bauInicio';
      }
      return saida;
    });
  }
  // praça no meio e de 6 a 9 casas em roda, cada uma com a porta virada para a praça e uma rua até lá
  function vila(l) {
    return memoT(`v${l.id}`, () => {
      const n = 6 + Math.floor(sorte(l.x | 0, l.z | 0, 960) * 4);
      const pecas = carimbar(PRACA, l.x, l.z, 0, l.espelho);
      const ruas = [];
      const saidas = [];
      const base = sorte(l.x | 0, l.z | 0, 961) * Math.PI * 2;
      for (let k = 0; k < n; k++) {
        const a = base + (k / n) * Math.PI * 2;
        const d = (k % 2 ? 22 : 16) + sorte(l.x | 0, k, 962) * 2;
        const x = l.x + Math.cos(a) * d;
        const z = l.z + Math.sin(a) * d;
        // porta para o centro: o giro cujo lado de baixo mais aponta para lá
        let giro = 0;
        let melhor = -2;
        for (let g = 0; g < 4; g++) {
          const [px, pz] = porta(g);
          const v = -(px * Math.cos(a) + pz * Math.sin(a));
          if (v > melhor) [melhor, giro] = [v, g];
        }
        const casa = CASAS[(k + Math.floor(sorte(l.x | 0, l.z | 0, 963) * CASAS.length)) % CASAS.length];
        carimbar(casa, x, z, giro, sorte(k, l.x | 0, 964) < 0.5, pecas);
        const [px, pz] = porta(giro);
        const sai = [x + px * 5, z + pz * 5];
        ruas.push([sai, [x + px, z + pz]]);
        saidas.push(sai);
      }
      // a rua dá a volta passando pelas portas, e só duas ligam à praça
      saidas.forEach((p, k) => ruas.push([p, saidas[(k + 1) % saidas.length]]));
      ruas.push([[l.x, l.z], saidas[0]]);
      // um quintal entre cada duas casas
      for (let k = 0; k < n; k++) {
        const a = base + ((k + 0.5) / n) * Math.PI * 2;
        const d = (k % 2 ? 14 : 23) + sorte(k, l.z | 0, 967) * 2;
        const q = QUINTAIS[Math.floor(sorte(k, l.x | 0, 968) * QUINTAIS.length)];
        carimbar(q, l.x + Math.cos(a) * d, l.z + Math.sin(a) * d, k % 4, k % 2 === 0, pecas);
      }
      // moldura: árvores e cercas caídas na borda, com as saídas abertas
      for (let k = 0; k < 48; k++) {
        const a = (k / 48) * Math.PI * 2;
        const r = 27 + sorte(k, l.x | 0, 965) * 2;
        const q = sorte(k, l.z | 0, 966);
        const tipo = q < 0.3 ? 'cercaVelha' : q < 0.45 ? '@arvore' : q < 0.52 ? 'arbusto' : null;
        if (tipo) pecas.push({ k: 'c', tipo, x: Math.floor(l.x + Math.cos(a) * r), z: Math.floor(l.z + Math.sin(a) * r) });
      }
      return { pecas, ruas };
    });
  }

  // ---- trilhas: cada célula média liga à da direita e à de baixo; vilas e lugares pequenos puxam um ramal
  const lado = CAMADAS.M.lado;
  const no = (i, j) =>
    lugar('M', i, j) ?? { x: (i + 0.3 + sorte(i, j, 910) * 0.4) * lado, z: (j + 0.3 + sorte(i, j, 911) * 0.4) * lado };
  function curva(a, b, s1, s2, torce = 46) {
    const n = 10;
    const L = Math.hypot(b.x - a.x, b.z - a.z) || 1;
    const nx = -(b.z - a.z) / L;
    const nz = (b.x - a.x) / L;
    const p = [];
    for (let k = 0; k <= n; k++) {
      const t = k / n;
      const d = Math.sin(t * Math.PI) * (ruido(t * 4 + s1 * 7, s2 * 7, 920) - 0.5) * torce;
      p.push([a.x + (b.x - a.x) * t + nx * d, a.z + (b.z - a.z) * t + nz * d]);
    }
    return p;
  }
  const arestas = (i, j) =>
    memo(`a${i},${j}`, () => {
      const o = [];
      for (const [di, dj, s] of [
        [1, 0, 1],
        [0, 1, 2],
      ])
        if (sorte(i, j, 900 + s) < 0.72) o.push(curva(no(i, j), no(i + di, j + dj), i, j * 3 + s));
      return o;
    });
  const fixas = [curva({ x: 0.5, z: 0.5 }, fixos[0], 3, 5, 14), curva(fixos[0], fixos[1], 4, 6, 50)];

  function distSegmento(x, z, a, b) {
    const dx = b[0] - a[0];
    const dz = b[1] - a[1];
    const t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz || 1)));
    return Math.hypot(x - a[0] - dx * t, z - a[1] - dz * t);
  }
  // segmentos grandes (entre lugares médios e até vilas) que passam perto do retângulo
  function grandes(x0, z0, x1, z1) {
    const saida = [];
    const linhas = [...fixas];
    const I = Math.floor((x0 + x1) / 2 / lado);
    const J = Math.floor((z0 + z1) / 2 / lado);
    for (let j = J - 2; j <= J + 1; j++) for (let i = I - 2; i <= I + 1; i++) linhas.push(...arestas(i, j));
    for (const g of perto('G', (x0 + x1) / 2, (z0 + z1) / 2, 180))
      linhas.push(curva(g, no(Math.floor(g.x / lado), Math.floor(g.z / lado)), Math.floor(g.x), 9, 30));
    for (const p of linhas) {
      for (let k = 1, passo = 0, anda = 0; k < p.length; k++, anda += passo) {
        const a = p[k - 1];
        const b = p[k];
        passo = Math.hypot(b[0] - a[0], b[1] - a[1]);
        if (Math.max(a[0], b[0]) < x0 || Math.min(a[0], b[0]) > x1 || Math.max(a[1], b[1]) < z0 || Math.min(a[1], b[1]) > z1) continue;
        saida.push([a, b, anda, p]); // quanto já andou até aqui e de que estrada é
      }
    }
    return saida;
  }
  // o ramal de um lugar pequeno: até a trilha, se ela passa perto; senão um pedaço que sai pela entrada
  const ramal = (l) =>
    memo(`r${l.id}`, () => {
      let alvo = null;
      let d = 26;
      for (const [a, b] of grandes(l.x - 28, l.z - 28, l.x + 28, l.z + 28)) {
        for (let t = 0; t <= 1; t += 0.1) {
          const x = a[0] + (b[0] - a[0]) * t;
          const z = a[1] + (b[1] - a[1]) * t;
          const q = Math.hypot(x - l.x, z - l.z);
          if (q < d) [alvo, d] = [[x, z], q];
        }
      }
      if (!alvo) {
        // um rastro curto e torto saindo pela entrada
        const [px, pz] = porta(l.giro);
        const torto = (sorte(l.x | 0, l.z | 0, 912) - 0.5) * 6;
        const meio = [l.x + px * (l.raio + 1) + pz * torto * 0.4, l.z + pz * (l.raio + 1) + px * torto * 0.4];
        const fim = [l.x + px * (l.raio + 4) + pz * torto, l.z + pz * (l.raio + 4) + px * torto];
        return [
          [[l.x, l.z], meio],
          [meio, fim],
        ];
      }
      return [[[l.x, l.z], alvo]];
    });
  // todos os segmentos que passam perto do chunk
  const trilhasDe = (cx, cz) =>
    memoT(`t${cx},${cz}`, () => {
      const x0 = cx * 32 - 3;
      const z0 = cz * 32 - 3;
      const saida = grandes(x0, z0, x0 + 38, z0 + 38);
      for (const l of perto('P', x0 + 19, z0 + 19, 52)) saida.push(...ramal(l));
      for (const l of perto('G', x0 + 19, z0 + 19, 28)) saida.push(...vila(l).ruas);
      return saida;
    });
  // distância até a trilha mais perto (9 quando não há nenhuma por aqui)
  function distancia(x, z) {
    let m = 9;
    for (const [a, b] of trilhasDe(Math.floor(x / 32), Math.floor(z / 32))) m = Math.min(m, distSegmento(x, z, a, b));
    return m;
  }

  // Os trechos em que a estrada atravessa a água, em blocos andados: [[de, até]]. Só conta com água dos dois lados; a que apenas
  // acompanha a margem segue de terra. A ponte passa só um bloco disso, senão entrava margem adentro
  const pontes = new WeakMap();
  function pontesDe(p) {
    if (pontes.has(p)) return pontes.get(p);
    const firme = (x, z) => todosPerto(x, z, 0).some((l) => !l.agua && Math.hypot(l.x - x, l.z - z) < l.raio);
    const molhado = [];
    const cruza = [];
    for (let k = 1, anda = 0; k < p.length; k++) {
      const [a, b] = [p[k - 1], p[k]];
      const L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
      const ux = (b[0] - a[0]) / L;
      const uz = (b[1] - a[1]) / L;
      for (let s = Math.ceil(anda); s < anda + L; s++) {
        const x = a[0] + ux * (s - anda);
        const z = a[1] + uz * (s - anda);
        molhado[s] = seco(x, z) < 0 && !firme(x, z);
        cruza[s] = molhado[s] && [-3, 3].every((l) => seco(x - uz * l, z + ux * l) < 0);
      }
      anda += L;
    }
    const saida = [];
    for (let s = 0; s < cruza.length; s++) {
      if (!cruza[s]) continue;
      const ultima = saida.at(-1);
      if (ultima && s - ultima[1] <= 5) ultima[1] = s;
      else saida.push([s, s]);
    }
    const certas = saida.filter(([de, ate]) => ate - de >= 3);
    for (const t of certas) {
      if (molhado[t[0] - 1]) t[0]--;
      if (molhado[t[1] + 1]) t[1]++;
      t[0] -= 0.6;
      t[1] += 0.6;
    }
    pontes.set(p, certas);
    return certas;
  }
  // A estrada vista de dentro, para o desenho: `lado` é a distância até o meio dela (negativa à esquerda), `anda` o quanto já se
  // andou por ela, `so` vai a 0 onde outra estrada encosta (ali não há direção certa) e `ponte` os
  // blocos até a ponte mais perto nela (negativo em cima da ponte). Null se é longe
  function via(x, z, longe = 6) {
    let perto1 = null;
    let d1 = longe;
    const segmentos = trilhasDe(Math.floor(x / 32), Math.floor(z / 32));
    for (const s of segmentos) {
      const d = distSegmento(x, z, s[0], s[1]);
      if (d < d1) [perto1, d1] = [s, d];
    }
    if (!perto1) return null;
    const [a, b, anda = 0, dona = perto1] = perto1;
    let d2 = 9;
    for (const s of segmentos) if ((s[3] ?? s) !== dona) d2 = Math.min(d2, distSegmento(x, z, s[0], s[1]));
    const L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    const ux = (b[0] - a[0]) / L;
    const uz = (b[1] - a[1]) / L;
    const t = Math.max(0, Math.min(L, (x - a[0]) * ux + (z - a[1]) * uz));
    const esquerda = (x - a[0]) * uz - (z - a[1]) * ux > 0;
    return {
      lado: esquerda ? -d1 : d1,
      anda: anda + t,
      so: Math.max(0, Math.min(1, (d2 - 3.1) / 1.4, 4.5 - d1)), // e a 0 antes de a estrada sair do alcance
      ponte: pontesDe(dona).reduce((m, [de, ate]) => Math.min(m, Math.max(de - anda - t, anda + t - ate)), 9),
    };
  }
  // pontos dos dois lados da estrada, de `cada` em `cada` blocos, no chunk
  function beiras(cx, cz, cada, fora) {
    const saida = [];
    for (const [a, b, anda = 0] of trilhasDe(cx, cz)) {
      const L = Math.hypot(b[0] - a[0], b[1] - a[1]);
      if (!L) continue;
      const ux = (b[0] - a[0]) / L;
      const uz = (b[1] - a[1]) / L;
      for (let s = Math.ceil(anda / cada) * cada; s < anda + L; s += cada) {
        const x = a[0] + ux * (s - anda);
        const z = a[1] + uz * (s - anda);
        for (const l of [-fora, fora]) {
          const p = { x: x - uz * l, z: z + ux * l, meio: [x, z] };
          if (Math.floor(p.x / 32) === cx && Math.floor(p.z / 32) === cz) saida.push(p);
        }
      }
    }
    return saida;
  }

  return { fixos, lugar, perto, todosPerto, cenasPerto, pecas, distancia, via, beiras };
}
