// O que cada ofício faz com as peças da ordem. Um ofício diz de onde e para onde aceita (`serveDe`, `servePara`), a que peça ir buscar
// (`fonte`), o que pega ali (`pega`, devolve a carga; null se não há nada,
// 'espera' se vale juntar mais, 'cheio' se nada cabe no destino) e o que solta no destino (`solta`, devolve o que ficou na mão).
// Pontinho novo com jeito novo: uma entrada aqui. Nenhuma conta daqui cria nem apaga item: o que sai de uma peça está na carga.
import { ITENS, PECAS } from '../dados/itens.js';
import { COMIDA_DE_BICHO } from '../dados/criacao.js';
import { COMIDAS_DO_CESTO, PONTINHO, PONTINHOS } from '../dados/pontinhos.js';
import { novo, por } from '../bolsa.js';
import { trabalha } from '../circuito.js';
import { adiantar, cabeNela, saiDela } from '../maquinas.js';
import { pecasPerto } from '../comandos/comum.js';
import { porNoFogo, receitaDoFogo } from '../forno.js';
import { assar } from '../sistemas/forno.js';
import { distPeca } from '../terreno.js';

// ---- guardar e tirar
// põe na peça e devolve quanto não coube
function guardar(p, e) {
  const f = PECAS[p.tipo];
  if (f.cesto) {
    if (!COMIDAS_DO_CESTO.includes(e.i)) return e.n;
    p.comida ??= {};
    const cabe = Math.max(0, Math.min(e.n, PONTINHO.comida - (p.comida[e.i] ?? 0)));
    if (cabe) p.comida[e.i] = (p.comida[e.i] ?? 0) + cabe;
    return e.n - cabe;
  }
  if (f.forno) return receitaDoFogo(p.tipo, e.i) ? e.n - porNoFogo(p, e.i, e.n) : e.n;
  if (!p.itens || f.minera || (f.cocho && !COMIDA_DE_BICHO.has(e.i))) return e.n;
  const pode = cabeNela(p, e.i, e.n);
  return e.n - pode + (pode ? (por(p.itens, { ...e, n: pode })?.n ?? 0) : 0);
}
// uma cópia da peça, para ensaiar se cabe
const ensaio = (p) => ({ tipo: p.tipo, faz: p.faz, itens: p.itens?.map((e) => e && { ...e }), forno: p.forno?.map((l) => l && { ...l }), comida: { ...p.comida } });
// o que há para tirar: [{ i, n, leva(quantos) }]; `leva` tira de verdade e devolve o item
function dentro(p) {
  if (PECAS[p.tipo].forno)
    return (p.forno ?? []).flatMap((l, k) =>
      l?.feito
        ? [{ ...novo(receitaDoFogo(p.tipo, l.i).da, l.feito), leva(n) {
            l.feito -= n;
            if (!l.n && !l.feito) p.forno[k] = null;
            return novo(receitaDoFogo(p.tipo, l.i).da, n);
          } }]
        : [],
    );
  return (p.itens ?? []).flatMap((e, k) =>
    e && saiDela(p, e.i)
      ? [{ ...e, leva(n) {
          const foi = { ...e, n };
          e.n -= n;
          if (!e.n) p.itens[k] = null;
          return foi;
        } }]
      : [],
  );
}
function soltaTudo(m, p, carga) {
  const fica = [];
  for (const e of carga) {
    const n = guardar(p, { ...e });
    if (n) fica.push({ ...e, n });
  }
  return fica;
}
const daGente = (p) => !!p && !p.vila;
const guardaCoisa = (p) => !!p.itens && !PECAS[p.tipo].minera;

// ---- combustível
const rende = (p, i) => {
  const { so } = PECAS[p.tipo].luz;
  return (so ? so[i] : ITENS[i].queima) ?? 0;
};
// a fornalha só gasta lenha se há o que derreter e o fio deixa
const pedeFogo = (m, p) => !PECAS[p.tipo].derrete || (trabalha(m.terreno, p) && !!p.forno?.some((l) => l && l.n >= receitaDoFogo(p.tipo, l.i).usa));

// ---- canteiro
const maduro = (p, t) => t - p.desde >= PECAS[p.tipo].colhe.cada;
const daColheita = (p) => Object.entries(PECAS[p.tipo].colhe.da).map(([i, n]) => novo(i, n));
function cabeTudo(p, coisas) {
  const q = ensaio(p);
  return coisas.every((e) => !guardar(q, { ...e }));
}

// ---- conserto
const quebrada = (p) => daGente(p) && p.vida < PECAS[p.tipo].vida;
const dePe = (p) => daGente(p) && !['fio', 'piso', 'teto'].some((c) => PECAS[p.tipo][c]);

// `fica`: o ofício de quem não carrega nada. A ordem é uma peça só (origem e destino iguais), e em vez de `pega` e `solta` ele tem
// `trabalha(m, po, peca, t, passou)`, chamado enquanto está encostado nela. `umSo`: dois na mesma peça não somam.
export const OFICIOS = {
  leva: {
    serveDe: (p) => daGente(p) && !PECAS[p.tipo].cocho && !PECAS[p.tipo].torre && (!!p.itens || !!PECAS[p.tipo].forno),
    servePara: (p) => daGente(p) && (guardaCoisa(p) || !!PECAS[p.tipo].forno || !!PECAS[p.tipo].cesto),
    fonte: (m, po, de) => de,
    // só o que o destino aceita agora. `junto`: já esperou bastante, vai com o que houver
    pega(m, po, de, para, t, junto) {
      const max = PONTINHOS[po.tipo].leva;
      const q = ensaio(para);
      const vai = [];
      let falta = max;
      for (const e of dentro(de)) {
        const quer = Math.min(falta, e.n);
        const cabe = quer - guardar(q, { i: e.i, n: quer, ...(e.u && { u: e.u }), ...(e.e && { e: e.e }) });
        if (cabe > 0) vai.push([e, cabe]);
        falta -= Math.max(0, cabe);
        if (!falta) break;
      }
      if (!vai.length) return dentro(de).length ? 'cheio' : null;
      if (falta && !junto) return 'espera';
      return vai.map(([e, n]) => e.leva(n));
    },
    solta: (m, po, para) => soltaTudo(m, para, po.carga),
  },
  abastece: {
    serveDe: (p) => daGente(p) && guardaCoisa(p),
    servePara: (p) => daGente(p) && !!PECAS[p.tipo].luz && !PECAS[p.tipo].luz.sempre && !PECAS[p.tipo].luz.fraca,
    fonte: (m, po, de) => de,
    pega(m, po, de, para) {
      const lenha = dentro(de).filter((e) => rende(para, e.i)).sort((a, b) => rende(para, b.i) - rende(para, a.i));
      const vai = [];
      let falta = PONTINHOS[po.tipo].leva;
      for (const e of lenha) {
        if (!falta) break;
        const n = Math.min(falta, e.n);
        falta -= n;
        vai.push(e.leva(n));
      }
      return vai.length ? vai : null;
    },
    // fica ao lado do fogo com a lenha na mão e põe uma de cada vez, quando ele baixa
    solta(m, po, para, t) {
      const { max } = PECAS[para.tipo].luz;
      const carga = po.carga.map((e) => ({ ...e }));
      while (carga.length && pedeFogo(m, para)) {
        const da = rende(para, carga[0].i);
        const resta = m.terreno.resta(para, t);
        if (!da || resta > Math.max(5, Math.min(PONTINHOS[po.tipo].abaixo, max - da))) break;
        assar(m, para, t, true); // o que o fogo velho assou até aqui
        para.fogo = { r: Math.min(max, resta + da), em: t };
        if (!--carga[0].n) carga.shift();
      }
      return carga;
    },
    calmo: true, // esperar com a carga na mão é o trabalho dele, não um problema
  },
  colhe: {
    serveDe: (p) => daGente(p) && !!PECAS[p.tipo].colhe,
    servePara: (p) => daGente(p) && guardaCoisa(p) && !PECAS[p.tipo].cocho,
    // o canteiro maduro mais perto do escolhido; se não há, espera onde está
    fonte(m, po, de, para, t) {
      const r = PONTINHOS[po.tipo].volta;
      let melhor = null;
      let d = Infinity;
      for (let z = de.z - r; z <= de.z + r + 1; z++)
        for (let x = de.x - r; x <= de.x + r + 1; x++) {
          const p = m.terreno.celas.get(`${x},${z}`);
          if (!p || p === melhor || !this.serveDe(p) || !maduro(p, t)) continue;
          const l = distPeca(de, p.x + 0.5, p.z + 0.5);
          if (l <= r && l < d) [melhor, d] = [p, l];
        }
      return melhor ?? de;
    },
    pega(m, po, de, para, t) {
      if (!maduro(de, t)) return null;
      const da = daColheita(de);
      if (!cabeTudo(para, da)) return 'cheio';
      de.desde = t;
      return da;
    },
    solta: (m, po, para) => soltaTudo(m, para, po.carga),
  },
  aperta: {
    fica: true,
    umSo: true,
    serveDe: (p) => daGente(p) && ['minera', 'costura', 'derrete', 'torre'].some((c) => PECAS[p.tipo][c]),
    servePara: (p) => daGente(p),
    fonte: (m, po, de) => de,
    // o tempo da máquina anda mais do que o do mundo: nada de graça, só mais cedo
    trabalha: (m, po, p, t, passou) => adiantar(m, p, passou * PONTINHOS[po.tipo].rapido, t),
  },
  conserta: {
    fica: true,
    serveDe: (p) => dePe(p) && !PECAS[p.tipo].beira,
    servePara: (p) => daGente(p),
    // a peça machucada em que já está, ou a mais perto da escolhida
    fonte(m, po, de) {
      const agora = m.terreno.peca(po.onde);
      const r = PONTINHOS[po.tipo].volta;
      const ao = { x: de.x + 0.5, z: de.z + 0.5 };
      if (agora && quebrada(agora) && dePe(agora) && distPeca(agora, ao.x, ao.z) <= r) return agora;
      const ruins = pecasPerto(m.terreno, ao, r).filter((p) => quebrada(p) && dePe(p));
      return ruins.sort((a, b) => distPeca(a, ao.x, ao.z) - distPeca(b, ao.x, ao.z))[0] ?? de;
    },
    trabalha(m, po, p, t) {
      const { cada, vida } = PONTINHOS[po.tipo].conserta;
      if (!quebrada(p)) return void delete po.espera;
      po.espera ??= t;
      const vezes = Math.floor((t - po.espera) / cada);
      if (!vezes) return;
      po.espera += vezes * cada;
      p.vida = Math.min(PECAS[p.tipo].vida, p.vida + vezes * vida);
      m.terreno.pecaMudou(p);
      if (!m.refazendo) m.evento('pontinhoConsertou', p.x + 0.5, p.z + 0.5, { p: po.id, tipo: po.tipo });
    },
  },
};
export const oficioDe = (po) => OFICIOS[PONTINHOS[po.tipo].jeito];
export const cabeNoCesto = (casa, i, n) => n - guardar(ensaio(casa), { i, n });
export const porNoCesto = (casa, i, n) => n - guardar(casa, { i, n });
