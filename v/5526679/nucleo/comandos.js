// O que uma pessoa pode pedir. Tudo é conferido aqui, porque o pedido pode vir de outro navegador.
import { GENTE, BANCADA_PERTO, COZINHAR, VOLTA, GOLPES_ARVORE, ehNoite } from './dados/regras.js';
import { ITENS, PECAS } from './dados/itens.js';
import { COISAS } from './dados/biomas.js';
import { distPeca } from './terreno.js';
import { novo, por, temTudo, tirar } from './bolsa.js';
import { atacar, gastar } from './golpes.js';

const num = (v) => typeof v === 'number' && Number.isFinite(v);
const vaga = (lista, k) => Number.isInteger(k) && k >= 0 && k < lista.length;
const perto = (j, x, z, d = GENTE.alcanceMao) => Math.hypot(j.x - x, j.z - z) <= d;
const alcanca = (j, p) => distPeca(p, j.x, j.z) <= GENTE.alcanceMao - 0.4;

export const temBancada = (terreno, j) => {
  const r = BANCADA_PERTO + 2;
  for (let z = -r; z <= r; z++) {
    for (let x = -r; x <= r; x++) {
      const p = terreno.celas.get(`${Math.floor(j.x) + x},${Math.floor(j.z) + z}`);
      if (p?.tipo === 'bancada' && distPeca(p, j.x, j.z) <= BANCADA_PERTO) return true;
    }
  }
  return false;
};

const COMANDOS = {
  andar(m, j, c) {
    if (!num(c.x) || !num(c.z) || !num(c.a)) return false;
    const d = Math.hypot(c.x - j.x, c.z - j.z);
    j.a = c.a;
    if (d < 1e-4) return true;
    const s = m.terreno;
    const preso = s.solido(j.x, j.z, GENTE.raio * 0.9, m.tempo);
    const barrado = () => { // confere o caminho, para um passo comprido não pular uma cerca
      const n = Math.min(12, Math.ceil(d / 0.3));
      for (let k = 1; k <= n; k++) if (s.solido(j.x + ((c.x - j.x) * k) / n, j.z + ((c.z - j.z) * k) / n, GENTE.raio * (k === n ? 0.9 : 0.5), m.tempo)) return true;
      return false;
    };
    if (d > j.folga || (c.s !== undefined && c.s !== (j.salto ?? 0)) || (!preso && d <= j.folga && barrado())) {
      j.corrige = (j.corrige ?? 0) + 1;
      return false;
    }
    j.folga -= d;
    j.x = c.x; j.z = c.z; j.dorme = null; j.anda = m.tempo;
    return true;
  },
  atacar(m, j, c) {
    if (!num(c.a) || j.recarga > 0.05) return false;
    j.dorme = null;
    return atacar(m, j, c.a);
  },
  // catar, cortar, abrir portão, recolher armadilha
  usar(m, j, c) {
    if (j.recarga > 0.05) return false;
    if (c.k === 'solto') {
      const s = m.solto(c.id);
      if (!s || !perto(j, s.x, s.z)) return false;
      j.recarga = 0.15;
      if (s.i === 'trouxa') return abrirTrouxa(m, j, s);
      const { id, x, z, ...coisa } = s;
      const sobra = por(j.bolsa, coisa);
      if (sobra && sobra.n === s.n) { m.evento('cheia', j.x, j.z, { j: j.id }); return false; }
      m.tirarSolto(s);
      if (sobra) m.largar(sobra, s.x, s.z, 0);
      j.v++;
      m.evento('pegou', s.x, s.z, { j: j.id, i: s.i, n: s.n - (sobra?.n ?? 0) });
      return true;
    }
    if (c.k === 'coisa') {
      if (!num(c.x) || !num(c.z) || !perto(j, c.x + 0.5, c.z + 0.5)) return false;
      const o = m.terreno.coisaEm(c.x, c.z, m.tempo);
      if (!o || o.tirado) return false;
      const d = COISAS[o.tipo];
      if (d.da) {
        j.recarga = 0.25;
        for (const [i, n] of Object.entries(d.da)) m.dar(j, novo(i, n));
        m.terreno.tirar(o.x, o.z, m.tempo + VOLTA.catar);
        const [i, n] = Object.entries(d.da)[0];
        m.evento('pegou', o.x + 0.5, o.z + 0.5, { j: j.id, i, n });
        return true;
      }
      if (d.corta) {
        if (!j.mao || !ITENS[j.mao.i].corta) { m.evento('semMachado', j.x, j.z, { j: j.id }); return false; }
        j.recarga = 0.5;
        j.a = Math.atan2(o.z + 0.5 - j.z, o.x + 0.5 - j.x);
        const k = `${o.x},${o.z}`;
        m.cortes ??= new Map();
        const n = (m.cortes.get(k) ?? 0) + 1;
        m.evento('cortou', o.x + 0.5, o.z + 0.5, { j: j.id, a: j.a, ox: o.x, oz: o.z });
        gastar(m, j);
        if (n < GOLPES_ARVORE) { m.cortes.set(k, n); return true; }
        m.cortes.delete(k);
        m.terreno.tirar(o.x, o.z, m.tempo + VOLTA.arvore);
        for (const [i, q] of Object.entries(d.corta)) for (let v = 0; v < q; v++) m.largar(novo(i), o.x + 0.5, o.z + 0.5, 1);
        m.evento('tombou', o.x + 0.5, o.z + 0.5, { tipo: o.tipo });
        return true;
      }
      return false;
    }
    if (c.k === 'peca') {
      const p = m.terreno.peca(c.id);
      if (!p || !alcanca(j, p)) return false;
      if (p.tipo === 'portao') {
        if (p.aberto && m.vivos.some((o) => distPeca(p, o.x, o.z) < GENTE.raio)) return false;
        p.aberto = !p.aberto;
        j.recarga = 0.3;
        m.terreno.pecaMudou(p);
        m.evento('portao', p.x + 0.5, p.z + 0.5);
        return true;
      }
      if (p.tipo === 'armadilha' && p.pegou) {
        for (const [i, n] of Object.entries(p.pegou)) { m.dar(j, novo(i, n)); m.evento('pegou', j.x, j.z, { j: j.id, i, n }); }
        p.pegou = null; p.usos -= 1;
        if (p.usos <= 0) m.terreno.tirarPeca(p); else m.terreno.pecaMudou(p);
        return true;
      }
    }
    return false;
  },
  // usar o que está num espaço da bolsa: come, veste ou põe na mão
  item(m, j, c) {
    if (!vaga(j.bolsa, c.k) || !j.bolsa[c.k]) return false;
    const e = j.bolsa[c.k]; const d = ITENS[e.i];
    if (d.come) {
      if (j.recarga > 0.05) return false;
      j.recarga = 0.4;
      j.fome = Math.min(GENTE.fome, j.fome + d.come.fome);
      j.vida = Math.min(GENTE.vida, j.vida + d.come.vida);
      if (--e.n <= 0) j.bolsa[c.k] = null;
      j.v++;
      m.evento('comeu', j.x, j.z, { j: j.id, i: e.i });
      if (j.vida <= 0) m.matar(j, 'comida');
      return true;
    }
    const lugar = d.mao ? 'mao' : d.corpo ? 'corpo' : d.mochila ? 'mochila' : null;
    if (!lugar) return false;
    if (lugar === 'mochila') {
      if (j.mochila) return false;
      j.mochila = e; j.bolsa[c.k] = null;
      while (j.bolsa.length < GENTE.comMochila) j.bolsa.push(null);
    } else {
      const antes = j[lugar];
      j[lugar] = e; j.bolsa[c.k] = antes;
    }
    j.v++;
    m.evento('vestiu', j.x, j.z, { j: j.id });
    return true;
  },
  tirar(m, j, c) {
    if (!['mao', 'corpo', 'mochila'].includes(c.m) || !j[c.m]) return false;
    if (c.m === 'mochila') {
      const usados = j.bolsa.filter(Boolean);
      if (usados.length > GENTE.espacos - 1) { m.evento('cheia', j.x, j.z, { j: j.id }); return false; }
      j.bolsa = [...usados, j.mochila];
      while (j.bolsa.length < GENTE.espacos) j.bolsa.push(null);
      j.mochila = null;
    } else {
      const livre = j.bolsa.indexOf(null);
      if (livre < 0) { m.evento('cheia', j.x, j.z, { j: j.id }); return false; }
      j.bolsa[livre] = j[c.m]; j[c.m] = null;
    }
    j.v++;
    return true;
  },
  trocar(m, j, c) {
    if (!vaga(j.bolsa, c.a) || !vaga(j.bolsa, c.b) || c.a === c.b) return false;
    const a = j.bolsa[c.a]; const b = j.bolsa[c.b];
    if (!a) return false;
    if (b?.i === a.i && ITENS[a.i].pilha > 1) {
      const n = Math.min(a.n, ITENS[a.i].pilha - b.n);
      a.n -= n; b.n += n;
      if (!a.n) j.bolsa[c.a] = null;
    } else { j.bolsa[c.a] = b; j.bolsa[c.b] = a; }
    j.v++;
    return true;
  },
  largar(m, j, c) {
    if (!vaga(j.bolsa, c.k) || !j.bolsa[c.k]) return false;
    m.largar(j.bolsa[c.k], j.x, j.z, 0.7);
    j.bolsa[c.k] = null; j.v++;
    return true;
  },
  dividir(m, j, c) {
    const e = vaga(j.bolsa, c.k) && j.bolsa[c.k];
    const livre = j.bolsa.indexOf(null);
    if (!e || e.n < 2 || livre < 0) return false;
    const metade = Math.floor(e.n / 2);
    e.n -= metade; j.bolsa[livre] = { ...e, n: metade }; j.v++;
    return true;
  },
  fabricar(m, j, c) {
    const d = Object.hasOwn(ITENS, c.i) && ITENS[c.i];
    if (!d?.receita || (d.banca && !temBancada(m.terreno, j)) || !temTudo(tudoDe(j), d.receita)) return false;
    pagar(j, d.receita);
    m.dar(j, novo(c.i, d.rende ?? 1));
    m.evento('fabricou', j.x, j.z, { j: j.id, i: c.i });
    return true;
  },
  construir(m, j, c) {
    const d = Object.hasOwn(PECAS, c.p) && PECAS[c.p];
    if (!d || !Number.isInteger(c.x) || !Number.isInteger(c.z)) return false;
    if (distPeca({ tipo: c.p, x: c.x, z: c.z }, j.x, j.z) > 5) return false;
    if ((d.banca && !temBancada(m.terreno, j)) || !temTudo(tudoDe(j), d.receita)) return false;
    if (!m.terreno.cabe(c.p, c.x, c.z, m.tempo) || !d.passa && ocupado(m, d, c.x, c.z)) return false;
    pagar(j, d.receita);
    const chave = `${Math.floor(c.x / 32)},${Math.floor(c.z / 32)}`;
    const p = { id: `${chave}|c${m.prox++}`, tipo: c.p, x: c.x, z: c.z, vida: d.vida };
    if (c.v) p.v = 1;
    if (d.luz && !d.luz.sempre) p.fogo = { r: d.luz.nasce, em: m.tempo };
    if (d.guarda) p.itens = Array(d.guarda).fill(null);
    if (d.usos) p.usos = d.usos;
    // por cima de toco, a árvore não volta mais
    for (let z = 0; z < d.h; z++) for (let x = 0; x < d.w; x++) if (m.terreno.coisaEm(c.x + x, c.z + z, m.tempo)) m.terreno.tirar(c.x + x, c.z + z, -1);
    m.terreno.por(p);
    m.evento('construiu', c.x + d.w / 2, c.z + d.h / 2, { j: j.id, tipo: c.p });
    j.v++;
    return true;
  },
  desmontar(m, j, c) {
    const p = m.terreno.peca(c.id);
    if (!p || !alcanca(j, p)) return false;
    m.derrubar(p);
    for (const [i, n] of Object.entries(PECAS[p.tipo].receita)) {
      const volta = i === 'coracao' ? n : Math.floor(n / 2);
      if (volta) m.dar(j, novo(i, volta));
    }
    m.evento('desmontou', p.x + 0.5, p.z + 0.5, { j: j.id });
    return true;
  },
  abastecer(m, j, c) {
    const p = m.terreno.peca(c.id);
    const luz = p && PECAS[p.tipo].luz;
    if (!luz || luz.sempre || !alcanca(j, p)) return false;
    const da = luz.so ? (Object.hasOwn(luz.so, c.i) ? luz.so[c.i] : 0) : Object.hasOwn(ITENS, c.i) ? ITENS[c.i].queima : 0;
    const resta = m.terreno.resta(p, m.tempo);
    if (!da || resta >= luz.max - 1 || !tirar(j.bolsa, c.i, 1)) return false;
    p.fogo = { r: Math.min(luz.max, resta + da), em: m.tempo };
    m.terreno.pecaMudou(p);
    j.v++;
    m.evento('abasteceu', p.x + 0.5, p.z + 0.5);
    return true;
  },
  cozinhar(m, j, c) {
    const p = m.terreno.peca(c.id);
    if (!p || !PECAS[p.tipo].cozinha || !alcanca(j, p) || !m.terreno.acesa(p, m.tempo)) return false;
    if (!Object.hasOwn(ITENS, c.i) || !ITENS[c.i].assa || !j.bolsa.some((e) => e?.i === c.i)) return false;
    j.cozinha = { id: p.id, i: c.i, t: COZINHAR, cada: COZINHAR };
    j.v++;
    return true;
  },
  guardar(m, j, c) { return mover(m, j, c, true); },
  pegar(m, j, c) { return mover(m, j, c, false); },
  dormir(m, j, c) {
    const p = m.terreno.peca(c.id);
    const camas = p && PECAS[p.tipo].camas;
    if (!camas || !alcanca(j, p)) return false;
    const motivo = !ehNoite(m.tempo) ? 'dia' : !m.terreno.protegida(p, m.tempo) ? 'semLuz'
      : m.vivos.filter((o) => o.dorme === p.id && o !== j).length >= camas ? 'cheia' : null;
    if (motivo) { m.evento('naoDorme', j.x, j.z, { j: j.id, motivo }); return false; }
    j.dorme = p.id; j.cozinha = null;
    j.cama = { id: p.id, x: j.x, z: j.z };
    j.v++;
    m.evento('dormiu', j.x, j.z, { j: j.id });
    return true;
  },
  acordar(m, j) { j.dorme = null; return true; },
};

export function executar(m, j, c) {
  if (j.morto || typeof c.t !== 'string' || !Object.hasOwn(COMANDOS, c.t)) return false;
  return COMANDOS[c.t](m, j, c) === true;
}

// a receita pode usar o que está na mão ou no corpo
export const tudoDe = (j) => [...j.bolsa, j.mao, j.corpo];
function pagar(j, receita) {
  for (let [i, n] of Object.entries(receita)) {
    const naBolsa = j.bolsa.reduce((s, e) => s + (e?.i === i ? e.n : 0), 0);
    tirar(j.bolsa, i, Math.min(n, naBolsa));
    n -= naBolsa;
    for (const l of ['mao', 'corpo']) {
      if (n <= 0 || j[l]?.i !== i) continue;
      const leva = Math.min(n, j[l].n);
      j[l].n -= leva; n -= leva;
      if (!j[l].n) j[l] = null;
    }
  }
}
function ocupado(m, d, x, z) {
  const dentro = (c, r) => c.x > x - r && c.x < x + d.w + r && c.z > z - r && c.z < z + d.h + r;
  return m.presentes.some((j) => !j.morto && dentro(j, 0.25)) || [...m.bichos.values()].some((b) => !b.sumido && dentro(b, 0.2));
}
function mover(m, j, c, guarda) {
  const p = m.terreno.peca(c.id);
  if (!p?.itens || !alcanca(j, p)) return false;
  const de = guarda ? j.bolsa : p.itens; const para = guarda ? p.itens : j.bolsa;
  if (!vaga(de, c.k) || !de[c.k]) return false;
  const antes = de[c.k].n;
  const sobra = por(para, de[c.k]);
  de[c.k] = sobra;
  if (sobra?.n === antes) return false;
  j.v++;
  m.terreno.pecaMudou(p);
  return true;
}
function abrirTrouxa(m, j, s) {
  const resto = [];
  for (const e of s.itens) {
    // o que se veste volta para o lugar se ele estiver vago
    const d = ITENS[e.i];
    if (d.mochila && !j.mochila) {
      j.mochila = e;
      while (j.bolsa.length < GENTE.comMochila) j.bolsa.push(null);
      continue;
    }
    if (d.corpo && !j.corpo) { j.corpo = e; continue; }
    resto.push(e);
  }
  const sobra = resto.map((e) => por(j.bolsa, e)).filter(Boolean);
  j.v++;
  m.evento('trouxa', s.x, s.z, { j: j.id });
  if (sobra.length) { s.itens = sobra; m.terreno.mudou(s.id.split('|')[0]); return true; }
  m.tirarSolto(s);
  for (const o of Object.values(m.jogadores)) o.trouxas = o.trouxas.filter((t) => t.id !== s.id);
  return true;
}
