// Gerador 1, CONGELADO. É o mapa de todo mundo criado até aqui: qualquer mudança neste arquivo muda mundos salvos.
// Não edite e não importe nada: os dados e as constantes abaixo são cópia própria. Mapa novo é outro arquivo (g2.js).
// testes/geradores.test.js confere o que ele gera.
export const VERSAO = 1;
const CHUNK = 32;
const AREA = 4; // chunks por lado de uma área de bichos
const POR_AREA = 12;
const BIOMAS = {
  floresta: {
    nasce: {
      arvore: 0.05,
      arbusto: 0.007,
      graveto: 0.008,
      moita: 0.009,
      frutinha: 0.005,
      cogumelo: 0.005,
      pedra: 0.003,
      silex: 0.002,
      pedregulho: 0.0015,
    },
    bichos: { coelho: 4, javali: 2, cervo: 3 },
  },
  pinheiral: {
    nasce: { pinheiro: 0.055, graveto: 0.006, moita: 0.004, pedra: 0.01, silex: 0.007, pedregulho: 0.004, cogumelo: 0.002 },
    bichos: { cervo: 5, urso: 1 },
  },
  campina: {
    nasce: { arvore: 0.004, moita: 0.03, frutinha: 0.008, pedra: 0.007, silex: 0.003, arbusto: 0.004, pedregulho: 0.0015 },
    bichos: { coelho: 5, cervo: 2 },
  },
  brejo: {
    nasce: { salgueiro: 0.014, cogumelo: 0.012, moita: 0.02, arbusto: 0.012, graveto: 0.008, silex: 0.002 },
    bichos: { sapo: 5, javali: 1 },
  },
};
const NOMES_BIOMA = Object.keys(BIOMAS);
const INICIO = { graveto: 12, capim: 10, pedra: 6, silex: 4, arvore: 6, frutinha: 4 };

export function sementeDe(texto) {
  let h = 2166136261;
  for (const c of String(texto)) h = Math.imul(h ^ c.codePointAt(0), 16777619);
  return h >>> 0;
}

export function criar(semente) {
  const sorte = (x, z, sal) => {
    let h = Math.imul(x | 0, 374761393) ^ Math.imul(z | 0, 668265263) ^ Math.imul(sal | 0, 2147483647) ^ Math.imul(semente, 1274126177);
    h = Math.imul(h ^ (h >>> 15), 2246822519);
    h = Math.imul(h ^ (h >>> 13), 3266489917);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  const macio = (t) => t * t * (3 - 2 * t);
  const ruido = (x, z, sal) => {
    const xi = Math.floor(x);
    const zi = Math.floor(z);
    const u = macio(x - xi);
    const v = macio(z - zi);
    const a = sorte(xi, zi, sal);
    const b = sorte(xi + 1, zi, sal);
    const c = sorte(xi, zi + 1, sal);
    const d = sorte(xi + 1, zi + 1, sal);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  };
  const camadas = (x, z, sal) =>
    ruido(x, z, sal) * 0.55 + ruido(x * 2.03, z * 2.03, sal + 1) * 0.3 + ruido(x * 4.1, z * 4.1, sal + 2) * 0.15;

  // peso de cada bioma no ponto, na ordem de NOMES_BIOMA (soma 1)
  function pesos(x, z) {
    const a = camadas(x / 150, z / 150, 11);
    const b = camadas(x / 150, z / 150, 21);
    const p = [1, Math.exp((a - 0.58) * 45), Math.exp((0.4 - b) * 45), Math.exp((b - 0.6) * 45)];
    const s = p[0] + p[1] + p[2] + p[3];
    return p.map((v) => v / s);
  }
  const bioma = (x, z) => {
    const p = pesos(x, z);
    let m = 0;
    for (let i = 1; i < 4; i++) if (p[i] > p[m]) m = i;
    return NOMES_BIOMA[m];
  };
  // menor que zero é água; o valor cresce para longe da margem
  function margem(x, z, p = pesos(x, z)) {
    const seguro = Math.max(0, 1 - Math.hypot(x, z) / 60) * 0.9;
    const lago = camadas(x / 70, z / 70, 31) - 0.33;
    const poca = ruido(x / 9, z / 9, 41) - 0.24 + (1 - p[3]) * 0.6;
    return Math.min(lago, poca) + seguro;
  }
  const agua = (x, z) => margem(x, z) < 0;
  const altura = (x, z) => (camadas(x / 22, z / 22, 51) - 0.5) * 1.6;

  // o que é garantido perto do ponto inicial
  let doInicio = null;
  function inicio() {
    if (doInicio) return doInicio;
    doInicio = new Map();
    let n = 0;
    for (const [tipo, quantos] of Object.entries(INICIO)) {
      for (let feitos = 0; feitos < quantos; n++) {
        const ang = sorte(n, 1, 61) * Math.PI * 2;
        const perto = tipo === 'arvore' ? 8 : 3;
        const dist = perto + sorte(n, 2, 61) * (19 - perto);
        const chave = `${Math.floor(Math.cos(ang) * dist)},${Math.floor(Math.sin(ang) * dist)}`;
        if (doInicio.has(chave)) continue;
        doInicio.set(chave, tipo);
        feitos++;
      }
    }
    return doInicio;
  }

  // Map de índice do bloco no chunk para o tipo da coisa
  function coisas(cx, cz) {
    const saida = new Map();
    const garantido = Math.abs(cx + 0.5) < 2 && Math.abs(cz + 0.5) < 2 ? inicio() : null;
    for (let lz = 0; lz < CHUNK; lz++) {
      for (let lx = 0; lx < CHUNK; lx++) {
        const x = cx * CHUNK + lx;
        const z = cz * CHUNK + lz;
        const i = lz * CHUNK + lx;
        const certo = garantido?.get(`${x},${z}`);
        if (certo) {
          saida.set(i, certo);
          continue;
        }
        if (Math.hypot(x, z) < 2.5) continue;
        let r = sorte(x, z, 71);
        if (r > 0.12) continue;
        const p = pesos(x + 0.5, z + 0.5);
        if (margem(x + 0.5, z + 0.5, p) < 0.035) continue;
        // as bordas entre biomas se misturam
        let q = sorte(x, z, 72);
        let m = 0;
        while (m < 3 && q > p[m]) q -= p[m++];
        const mata = camadas(x / 12, z / 12, 73);
        for (const [tipo, chance] of Object.entries(BIOMAS[NOMES_BIOMA[m]].nasce)) {
          const real = chance > 0.04 ? chance * (mata > 0.52 ? 1.6 : 0.45) : chance;
          if (r < real) {
            saida.set(i, tipo);
            break;
          }
          r -= real;
        }
      }
    }
    return saida;
  }

  // os bichos que moram neste chunk: cada área tem POR_AREA vagas, e a vaga decide o lugar e a espécie
  function moradores(cx, cz) {
    const ax = Math.floor(cx / AREA);
    const az = Math.floor(cz / AREA);
    const lado = AREA * CHUNK;
    const lista = [];
    for (let k = 0; k < POR_AREA; k++) {
      const grupo = k < 6 ? Math.floor(k / 3) : k; // as seis primeiras vagas andam em dois bandos
      let x = ax * lado + 3 + sorte(ax, az, 100 + grupo) * (lado - 6);
      let z = az * lado + 3 + sorte(ax, az, 130 + grupo) * (lado - 6);
      const bio = BIOMAS[bioma(x, z)];
      const total = Object.values(bio.bichos).reduce((s, v) => s + v, 0);
      let r = sorte(ax, az, 160 + (k < 6 ? grupo : k)) * total;
      let tipo = null;
      for (const [t, peso] of Object.entries(bio.bichos)) {
        if (r < peso) {
          tipo = t;
          break;
        }
        r -= peso;
      }
      if (k < 6 && k % 3 && tipo !== 'coelho' && tipo !== 'sapo') continue; // bando é só de bicho pequeno
      x += (k % 3) * 1.2;
      z += k % 3 === 1 ? 1.2 : 0;
      if (Math.floor(x / CHUNK) !== cx || Math.floor(z / CHUNK) !== cz) continue;
      if (Math.hypot(x, z) < (tipo === 'urso' ? 60 : 14) || margem(x, z) < 0.05) continue;
      lista.push({ id: `${ax}_${az}_${k}`, area: `${ax}_${az}`, tipo, x, z });
    }
    return lista;
  }

  return { semente, sorte, ruido, camadas, pesos, bioma, margem, agua, altura, coisas, moradores };
}
