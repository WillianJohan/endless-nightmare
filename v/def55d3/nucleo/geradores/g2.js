// Gerador 2: clima, 9 biomas e a costa, mata em três níveis, rios, lagos, trilhas, paredões no rochedo, cenas e lugares.
// Tudo sai da semente e da posição; a ordem de visita não muda nada.
import * as g1 from './g1.js';
import { BIOMAS, NOMES_BIOMA, COISAS, INICIO, PARECIDO } from '../dados/biomas.js';
import { BICHOS } from '../dados/bichos.js';
import { PEQUENOS } from '../dados/lugares/pequenos.js';
import { MEDIOS } from '../dados/lugares/medios.js';
import { criarMapa, memoria } from '../lugares/mapa.js';

export const VERSAO = 2;
export const { sementeDe } = g1;
const CHUNK = 32;
const AREA = 4;
const POR_AREA = 18;
const CELULA = 9; // lado do quadrado de cada grupo de vegetação
// nada que a natureza põe fica a menos que isto de outra coisa sólida: o boneco (0,6 de largura) passa com folga
export const VAO = 0.9;
const raioDe = (tipo) => COISAS[tipo]?.fino ?? COISAS[tipo]?.solido ?? 0;
const apertam = (a, b, dx, dz) => Math.hypot(dx, dz) - raioDe(a) - raioDe(b) < VAO;
// quantos blocos em volta podem apertar (o maior raio é 0,75)
const VOLTA_DO_VAO = 2;
const COSTA = NOMES_BIOMA.indexOf('costa');
const BIOMA = Object.values(BIOMAS);
// os quatro tons que a cena atual sabe pintar: floresta, pinheiral, campina e brejo
const TOM = [0, 2, 1, 3, 0, 1, 1, 3, 2, 2];

export const criar = (semente) => montar(semente);

// O que um gerador mais novo pode mudar sem mexer no 2:
// `escala`: quantas vezes maior é cada bioma; `partida(sorte, pesosEm)`: devolve [x, z], o ponto do clima que cai no começo do mundo;
// `bichos`: { bioma: { espécie: proporção } } no lugar da lista de BIOMAS; `mescla`: na divisa, moram bichos dos dois lados.
export function montar(semente, { escala = 1, partida, bichos, mescla = false } = {}) {
  const { sorte, ruido, camadas } = g1.criar(semente);

  // ---- clima e bioma
  const LARGO = 260 * escala;
  const MIUDO = 60 * escala;
  const clima = (x, z, sal) => (ruido(x / LARGO, z / LARGO, sal) * 0.86 + ruido(x / MIUDO, z / MIUDO, sal + 1) * 0.14 - 0.5) / 0.17;
  // os pesos num ponto do mundo, com o clima deslocado de (dx, dz)
  function pesosEm(x, z, dx, dz) {
    const a = clima(x + dx, z + dz, 211);
    const b = clima(x + dx, z + dz, 221);
    const d = Math.hypot(x, z);
    let s = 0;
    const p = BIOMA.map((o) => {
      if (!o.clima) return 0;
      let w = o.tam * Math.exp(-2.6 * ((a - o.clima[0]) ** 2 + (b - o.clima[1]) ** 2));
      if (d < o.desde) w *= Math.max(0, (d - o.desde + 60) / 60);
      s += w;
      return w;
    });
    if (s < 1e-9) {
      p[0] = 1;
      s = 1;
    }
    return p.map((v) => v / s);
  }
  const [px0, pz0] = partida?.(sorte, pesosEm) ?? [0, 0];
  const pesosClima = (x, z) => pesosEm(x, z, px0, pz0);

  // ---- água: lago e rio pela crista de um ruído largo. Menor que zero é água
  const lago = (x, z) => camadas(x / 110, z / 110, 231) - 0.32;
  function seco(x, z) {
    const w = ruido(x / 40, z / 40, 242);
    const rio = Math.abs(camadas(x / 300, z / 300, 241) - 0.5) - Math.max(0.0065, 0.017 * (w - 0.22));
    const seguro = Math.max(0, 1 - Math.hypot(x, z) / 60) * 0.9;
    return Math.min(lago(x, z), rio * 2.2) + seguro;
  }
  // a praia é a beira de lago grande
  function ehCosta(x, z) {
    const l = lago(x, z);
    return l > -0.01 && l < 0.045 && Math.hypot(x, z) > 60 && ruido(x / 230, z / 230, 232) < 0.55;
  }
  const indiceBioma = (x, z) => {
    if (ehCosta(x, z)) return COSTA;
    const p = pesosClima(x, z);
    let m = 0;
    for (let i = 1; i < p.length; i++) if (p[i] > p[m]) m = i;
    return m;
  };
  const bioma = (x, z) => NOMES_BIOMA[indiceBioma(x, z)];
  // de que bioma são os bichos deste ponto. O cubo deixa a mistura só perto da divisa: no meio do bioma, quase sempre o dele
  function nicho(x, z) {
    if (!mescla || ehCosta(x, z)) return bioma(x, z);
    const p = pesosClima(x, z).map((v) => v ** 3);
    let s = sorte(Math.floor(x), Math.floor(z), 991) * p.reduce((t, v) => t + v, 0);
    return NOMES_BIOMA[Math.max(0, p.findIndex((v) => (s -= v) < 0))];
  }
  const bichosDe = (nome) => bichos?.[nome] ?? BIOMAS[nome].bichos;

  const mapa = criarMapa({ sorte, ruido, seco, bioma });

  // lugares que seguram a terra firme, por chunk
  const memoL = memoria(2000);
  const firmes = (x, z) => {
    const cx = Math.floor(x / CHUNK);
    const cz = Math.floor(z / CHUNK);
    return memoL(`${cx},${cz}`, () => mapa.todosPerto(cx * CHUNK + 16, cz * CHUNK + 16, 24).filter((l) => !l.agua));
  };
  // a margem de verdade: lugar segura a terra, e trilha que cruza água vira ponte
  function margem(x, z) {
    let m = seco(x, z);
    if (m >= 0.05) return m;
    for (const l of firmes(x, z)) if (Math.hypot(l.x - x, l.z - z) < l.raio) return 0.05;
    if (m < 0.03 && mapa.distancia(x, z) < 1.7) m = 0.03;
    return m;
  }
  const agua = (x, z) => margem(x, z) < 0;

  // ---- relevo: colinas suaves e, no rochedo, um degrau que só bloqueia na borda, com rampas
  const rochoso = (x, z) => pesosClima(x, z)[5] > 0.55;
  const alto = (x, z) => ruido(x / 26, z / 26, 251) * 0.8 + ruido(x / 8, z / 8, 252) * 0.2 > 0.6;
  const plato = (x, z) => Math.hypot(x, z) > 100 && alto(x, z) && rochoso(x, z);
  const altura = (x, z) => (camadas(x / 70, z / 70, 51) - 0.45) * 2.6 + (plato(x, z) ? 1.2 : 0);
  const borda = (x, z) =>
    plato(x + 0.5, z + 0.5) && (!alto(x + 1.5, z + 0.5) || !alto(x - 0.5, z + 0.5) || !alto(x + 0.5, z + 1.5) || !alto(x + 0.5, z - 0.5));
  // rampa: trechos sorteados e, para nunca fechar um platô, um corte a cada 13 blocos
  const rampa = (x, z) => ruido(x / 7, z / 7, 253) < 0.4 || (((x + z) % 13) + 13) % 13 < 3 || (((x - z) % 13) + 13) % 13 < 2;

  const ehParedao = (x, z) => borda(x, z) && !rampa(x, z) && margem(x + 0.5, z + 0.5) > 0.035 && mapa.distancia(x + 0.5, z + 0.5) > 2.6;

  // ---- o começo garantido (igual em espírito ao do gerador 1)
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
        const x = Math.floor(Math.cos(ang) * dist);
        const z = Math.floor(Math.sin(ang) * dist);
        const chave = `${x},${z}`;
        if (doInicio.has(chave) || (mapa.distancia(x + 0.5, z + 0.5) < 1.5 && COISAS[tipo].solido)) continue;
        const aperta = ([k, t]) => {
          const [a, b] = k.split(',').map(Number);
          return raioDe(t) && apertam(tipo, t, a - x, b - z);
        };
        if (raioDe(tipo) && [...doInicio].some(aperta)) continue;
        doInicio.set(chave, tipo);
        feitos++;
      }
    }
    return doInicio;
  }

  // ---- vegetação: um grupo por quadrado, com chão livre entre eles
  const mata = (x, z) => ruido(x / 26, z / 26, 261) * 0.85 + ruido(x / 9, z / 9, 262) * 0.15;
  const sortear = (objeto, r) => {
    let s = r * Object.values(objeto).reduce((t, v) => t + v, 0);
    for (const [k, v] of Object.entries(objeto)) if ((s -= v) < 0) return k;
    return Object.keys(objeto)[0];
  };
  const memoG = memoria(3000);
  function grupo(i, j) {
    return memoG(`${i},${j}`, () => {
      const x = (i + 0.2 + sorte(i, j, 701) * 0.6) * CELULA;
      const z = (j + 0.2 + sorte(i, j, 702) * 0.6) * CELULA;
      let m = indiceBioma(x, z);
      // as bordas se misturam: às vezes o grupo é do bioma vizinho
      if (m !== COSTA && sorte(i, j, 703) < 0.3) {
        const p = pesosClima(x, z);
        let q = sorte(i, j, 704);
        for (m = 0; m < p.length - 1 && q > p[m]; m++) q -= p[m];
        if (!BIOMA[m].clima) m = 0;
      }
      const b = BIOMA[m];
      const nivel = mata(x, z);
      const r = sorte(i, j, 705);
      let mistura;
      let quantos;
      let raio;
      if (nivel > 0.58 && r < 0.95) {
        // mata fechada
        mistura = b.bosque;
        quantos = 26 + Math.floor(sorte(i, j, 706) * 16);
        raio = 5.6;
      } else {
        const clareira = nivel < 0.43;
        if (r > (clareira ? b.cheio * 0.3 : b.cheio * 0.9)) return [];
        let s = sorte(i, j, 707) * b.grupos.reduce((t, g) => t + g[0], 0);
        const g = b.grupos.find((q) => (s -= q[0]) < 0) ?? b.grupos[0];
        mistura = g[1];
        // na clareira não entra árvore
        if (clareira && Object.keys(mistura).some((t) => COISAS[t].corta)) return [];
        quantos = g[2] + Math.floor(sorte(i, j, 706) * (g[3] - g[2] + 1));
        raio = 1.2 + quantos * 0.28;
      }
      const saida = [];
      for (let k = 0; k < quantos; k++) {
        const a = sorte(i * 31 + k, j, 708) * Math.PI * 2;
        const d = Math.sqrt(sorte(i, j * 31 + k, 709)) * raio;
        const tipo = sortear(mistura, sorte(i * 17 + k, j * 13, 710));
        saida.push([Math.floor(x + Math.cos(a) * d), Math.floor(z + Math.sin(a) * d), tipo]);
      }
      return saida;
    });
  }

  const ARVORE = { pinheiral: 'pinheiro', nevado: 'pinheiroNeve', brejo: 'salgueiro', outonal: 'bordo', rochedo: 'arvoreSeca' };
  Object.assign(ARVORE, { cogumelal: 'cogumeloGigante', cinzas: 'arvoreQueimada', costa: 'coqueiro' });

  // Map de índice do bloco no chunk para o tipo da coisa. Os últimos ficam guardados para `enfeites` não refazer
  const memoC = memoria(200);
  const coisas = (cx, cz) => new Map(memoC(`${cx},${cz}`, () => gerarCoisas(cx, cz)));
  function gerarCoisas(cx, cz) {
    const saida = new Map();
    const x0 = cx * CHUNK;
    const z0 = cz * CHUNK;
    const dentro = (x, z) => x >= x0 && x < x0 + CHUNK && z >= z0 && z < z0 + CHUNK;
    const lugares = mapa.todosPerto(x0 + 16, z0 + 16, 34);
    const cenas = mapa.cenasPerto(x0 + 16, z0 + 16, 30);
    const zonas = [...lugares, ...cenas];
    const ocupado = (x, z) => zonas.some((l) => Math.hypot(l.x - x, l.z - z) < l.raio + 0.8);
    const por = (x, z, tipo) => saida.set((z - z0) * CHUNK + (x - x0), tipo);

    // 1. paredões do rochedo
    const temRocha = [0, 16, 31].some((i) => [0, 16, 31].some((j) => pesosClima(x0 + i, z0 + j)[5] > 0.4));
    if (temRocha) {
      for (let z = z0; z < z0 + CHUNK; z++)
        for (let x = x0; x < x0 + CHUNK; x++)
          if (ehParedao(x, z) && !ocupado(x + 0.5, z + 0.5)) por(x, z, 'paredao');
    }
    // 2. grupos de vegetação. Junta os candidatos com um bloco de folga, para a regra das árvores valer na divisa
    const natural = new Map();
    const m = VOLTA_DO_VAO;
    for (let j = Math.floor((z0 - 16) / CELULA); j <= Math.floor((z0 + CHUNK + 8) / CELULA); j++) {
      for (let i = Math.floor((x0 - 16) / CELULA); i <= Math.floor((x0 + CHUNK + 8) / CELULA); i++) {
        for (const [x, z, tipo] of grupo(i, j)) {
          const k = `${x},${z}`;
          if (x >= x0 - m && x < x0 + CHUNK + m && z >= z0 - m && z < z0 + CHUNK + m && !natural.has(k)) natural.set(k, tipo);
        }
      }
    }
    // o que os lugares, as cenas e o começo põem de sólido: a natureza não encosta nisso
    const fixos = new Map(inicio());
    for (const l of [...cenas, ...lugares])
      for (const p of mapa.pecas(l)) if (p.k === 'c') fixos.set(`${p.x},${p.z}`, p.tipo === '@arvore' ? 'arvore' : p.tipo);
    // entre duas coisas naturais que apertam, fica a maior e, no empate, a de maior sorte
    function espremida(x, z, tipo) {
      const r = raioDe(tipo);
      if (!r) return false;
      for (let b = -m; b <= m; b++)
        for (let a = -m; a <= m; a++) {
          if (!a && !b) continue;
          const chave = `${x + a},${z + b}`;
          const fixo = fixos.get(chave) ?? (ehParedao(x + a, z + b) ? 'paredao' : null);
          if (fixo && raioDe(fixo) && apertam(tipo, fixo, a, b)) return true;
          const o = natural.get(chave);
          if (!o || !raioDe(o) || !apertam(tipo, o, a, b)) continue;
          if (raioDe(o) > r || (raioDe(o) === r && sorte(x + a, z + b, 720) > sorte(x, z, 720))) return true;
        }
      return false;
    }
    for (const [k, tipo] of natural) {
      const [x, z] = k.split(',').map(Number);
      if (!dentro(x, z) || saida.has((z - z0) * CHUNK + (x - x0))) continue;
      // sempre se passa entre duas coisas sólidas: duas árvores, por exemplo, só se encostam na diagonal
      if (espremida(x, z, tipo)) continue;
      const px = x + 0.5;
      const pz = z + 0.5;
      if (Math.hypot(px, pz) < 4 || margem(px, pz) < 0.035) continue;
      if (mapa.distancia(px, pz) < (COISAS[tipo].solido ? 2.1 : 1.4) || ocupado(px, pz)) continue;
      // árvore e rocha não nascem encostadas no começo
      if (COISAS[tipo].solido && Math.hypot(px, pz) < 8) continue;
      por(x, z, tipo);
    }
    // 3. o que é garantido perto do começo
    if (Math.abs(cx + 0.5) < 2 && Math.abs(cz + 0.5) < 2) {
      for (const [chave, tipo] of inicio()) {
        const [x, z] = chave.split(',').map(Number);
        if (dentro(x, z)) por(x, z, tipo);
      }
    }
    // 4. cenas e lugares, por cima de tudo
    for (const l of [...cenas, ...lugares]) {
      for (const p of mapa.pecas(l)) {
        if (p.k !== 'c' || !dentro(p.x, p.z)) continue;
        const px = p.x + 0.5;
        const pz = p.z + 0.5;
        const tipo = p.tipo === '@arvore' ? (ARVORE[bioma(px, pz)] ?? 'arvore') : p.tipo;
        const d = COISAS[tipo];
        if (margem(px, pz) < 0.02) continue;
        // o que bloqueia não fecha a trilha
        if (d.solido && mapa.distancia(px, pz) < 1.3) continue;
        por(p.x, p.z, tipo);
      }
    }
    return saida;
  }

  // ---- o que é só desenho
  function enfeites(cx, cz) {
    const saida = [];
    const x0 = cx * CHUNK;
    const z0 = cz * CHUNK;
    const ocupados = coisas(cx, cz);
    const v = (x, z) => Math.floor(sorte(x, z, 781) * 4);
    for (let j = 0; j < CHUNK; j++) {
      for (let i = 0; i < CHUNK; i++) {
        if (ocupados.has(j * CHUNK + i)) continue;
        const x = x0 + i;
        const z = z0 + j;
        const px = x + 0.5;
        const pz = z + 0.5;
        const m = margem(px, pz);
        const trilha = mapa.distancia(px, pz);
        const r = sorte(x, z, 780);
        let tipo = null;
        if (trilha < 1.7 && mapa.via(px, pz).ponte < 0.5) tipo = null; // a ponte é do chão da cena
        else if (m < 0) {
          if (r < 0.05 && m > -0.08 && ['brejo', 'floresta'].includes(bioma(px, pz))) tipo = 'vitoriaRegia';
        } else if (trilha < 1.2) {
          if (r < 0.03) tipo = 'pedraPasso';
        } else if (borda(x, z) && rampa(x, z)) tipo = r < 0.5 ? 'rampa' : null;
        else if (ruido(px / 5, pz / 5, 782) > 0.64 && r < 0.45) {
          // tufos
          const l = BIOMAS[bioma(px, pz)].tufos;
          tipo = l[Math.floor(ruido(px / 17, pz / 17, 783) * l.length * 0.999)];
        }
        if (tipo) saida.push({ tipo, x: px + (sorte(x, z, 784) - 0.5) * 0.5, z: pz + (sorte(x, z, 785) - 0.5) * 0.5, v: v(x, z) });
      }
    }
    // os mourões da ponte, aos pares; onde duas estradas se encontram não há beira
    for (const p of mapa.beiras(cx, cz, 3, 1.72)) {
      const meio = mapa.via(...p.meio);
      if (meio?.ponte < 0 && meio.so > 0.6)
        saida.push({ tipo: 'mourao', x: p.x, z: p.z, v: v(Math.floor(p.x), Math.floor(p.z)) });
    }
    const zonas = [...mapa.cenasPerto(x0 + 16, z0 + 16, 30), ...mapa.todosPerto(x0 + 16, z0 + 16, 34)];
    for (const l of zonas) {
      for (const p of mapa.pecas(l))
        if (p.k === 'e' && p.x >= x0 && p.x < x0 + CHUNK && p.z >= z0 && p.z < z0 + CHUNK && margem(p.x + 0.5, p.z + 0.5) >= 0)
          saida.push({ tipo: p.tipo, x: p.x + 0.5, z: p.z + 0.5, v: v(p.x, p.z) });
    }
    return saida;
  }

  // ---- bichos: os da natureza por área, e os que moram nos lugares
  const ficha = (nome) => (Object.hasOwn(BICHOS, nome) ? nome : PARECIDO[nome]);
  const MORA = { ...PEQUENOS, ...MEDIOS };
  function moradores(cx, cz) {
    const ax = Math.floor(cx / AREA);
    const az = Math.floor(cz / AREA);
    const lado = AREA * CHUNK;
    const lista = [];
    const aqui = (x, z) => Math.floor(x / CHUNK) === cx && Math.floor(z / CHUNK) === cz;
    for (let k = 0; k < POR_AREA; k++) {
      const grupo = k < 9 ? Math.floor(k / 3) : k; // as nove primeiras vagas andam em três bandos
      let x = ax * lado + 3 + sorte(ax, az, 100 + grupo) * (lado - 6);
      let z = az * lado + 3 + sorte(ax, az, 130 + grupo) * (lado - 6);
      const especie = sortear(bichosDe(nicho(x, z)), sorte(ax, az, 160 + (k < 9 ? grupo : k)));
      // urso e javali andam sozinhos
      if (k < 9 && k % 3 && (especie === 'urso' || especie === 'javali')) continue;
      x += (k % 3) * 1.2;
      z += k % 3 === 1 ? 1.2 : 0;
      if (!aqui(x, z)) continue;
      const tipo = ficha(especie);
      if (Math.hypot(x, z) < (tipo === 'urso' ? 90 : tipo === 'javali' ? 30 : 14) || margem(x, z) < 0.05) continue;
      lista.push({ id: `${ax}_${az}_${k}`, area: `${ax}_${az}`, tipo, especie, x, z });
    }
    let n = 100;
    for (const l of mapa.todosPerto(cx * CHUNK + 16, cz * CHUNK + 16, 24)) {
      const [especie, quantos, chance] = MORA[l.tipo]?.bicho ?? [];
      if (!especie || sorte(Math.floor(l.x), Math.floor(l.z), 970) >= chance || (l.fixo && l.tipo === 'acampamento')) continue;
      for (let k = 0; k < quantos; k++) {
        const a = sorte(Math.floor(l.x), k, 971) * Math.PI * 2;
        const x = l.x + Math.cos(a) * (2 + k * 0.6);
        const z = l.z + Math.sin(a) * (2 + k * 0.6);
        if (!aqui(x, z) || margem(x, z) < 0.04) continue;
        lista.push({ id: `${cx}_${cz}_${n++}`, area: `${l.id}`, tipo: ficha(especie), especie, x, z });
      }
    }
    return lista;
  }

  // ---- perguntas do resto do jogo
  const pesos = (x, z) => {
    const p = [0, 0, 0, 0];
    pesosClima(x, z).forEach((w, i) => (p[TOM[i]] += w));
    return p;
  };
  function mistura(x, z) {
    if (ehCosta(x, z)) return { costa: 1 };
    const p = pesosClima(x, z);
    return Object.fromEntries(NOMES_BIOMA.map((n, i) => [n, p[i]]).filter(([, w]) => w > 0.01));
  }
  const trilha = (x, z) => Math.max(0, Math.min(1, (1.7 - mapa.distancia(x, z)) / 0.6));
  const via = (x, z) => mapa.via(x, z);
  const lugaresPerto = (x, z, r) => mapa.todosPerto(x, z, r).map(({ id, tipo, x, z, raio, nome }) => ({ id, tipo, x, z, raio, nome }));

  return {
    semente,
    sorte,
    ruido,
    camadas,
    pesos,
    mistura,
    bioma,
    nicho,
    seco,
    margem,
    agua,
    altura,
    coisas,
    enfeites,
    moradores,
    trilha,
    via,
    lugaresPerto,
    mapa,
  };
}
