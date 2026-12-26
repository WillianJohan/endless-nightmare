// Confere um mundo que veio de arquivo antes de aceitar: só passa o que o jogo conhece, com números de verdade.
import { ITENS, PECAS } from './dados/itens.js';
import { GENTE } from './dados/regras.js';

export const JOGO = 'endless-nightmare';
const num = (v, min, max, padrao = null) => {
  if (typeof v === 'number' && Number.isFinite(v) && v >= min && v <= max) return v;
  if (padrao === null) throw new Error('arquivo estragado');
  return padrao;
};
const LONGE = 1e8;
const texto = (v, n) => String(v ?? '').replace(/[\u0000-\u001f<>]/g, '').slice(0, n);

export function limparItem(e) {
  if (!e || typeof e !== 'object' || !Object.hasOwn(ITENS, e.i)) return null;
  const d = ITENS[e.i]; const max = d.usos ?? d.dura;
  const s = { i: e.i, n: Math.floor(num(e.n, 1, d.pilha, 1)) };
  if (max) s.u = num(e.u, 0.01, max, max);
  return s;
}
const lista = (l, n) => Array.from({ length: n }, (_, k) => limparItem(Array.isArray(l) ? l[k] : null));

function limparRegistro(chave, r) {
  const s = { g: num(r.g, 1, 1000, 1), tirados: {}, pecas: {}, soltos: {}, bichos: {} };
  for (const [i, v] of Object.entries(r.tirados ?? {})) if (/^\d{1,4}$/.test(i) && i < 1024) s.tirados[i] = num(v, -1, LONGE);
  for (const p of Object.values(r.pecas ?? {})) {
    if (!p || !Object.hasOwn(PECAS, p.tipo)) continue;
    const d = PECAS[p.tipo];
    const n = { id: texto(p.id, 60), tipo: p.tipo, x: Math.floor(num(p.x, -LONGE, LONGE)), z: Math.floor(num(p.z, -LONGE, LONGE)), vida: num(p.vida, 0.01, d.vida, d.vida) };
    if (!n.id.startsWith(`${chave}|`)) continue;
    if (p.v) n.v = 1;
    if (p.aberto) n.aberto = true;
    if (d.luz && !d.luz.sempre) n.fogo = { r: num(p.fogo?.r, 0, d.luz.max, 0), em: num(p.fogo?.em, 0, LONGE, 0) };
    if (d.guarda) n.itens = lista(p.itens, d.guarda);
    if (d.usos) n.usos = num(p.usos, 1, d.usos, 1);
    if (p.pegou) n.pegou = { carne: 1 };
    s.pecas[n.id] = n;
  }
  for (const o of Object.values(r.soltos ?? {})) {
    const id = texto(o?.id, 60);
    if (!id.startsWith(`${chave}|`)) continue;
    const lugar = { id, x: num(o.x, -LONGE, LONGE), z: num(o.z, -LONGE, LONGE) };
    if (o.i === 'trouxa') s.soltos[id] = { i: 'trouxa', de: texto(o.de, 14), itens: (Array.isArray(o.itens) ? o.itens : []).slice(0, 40).map(limparItem).filter(Boolean), ...lugar };
    else { const e = limparItem(o); if (e) s.soltos[id] = { ...e, ...lugar }; }
  }
  for (const [id, b] of Object.entries(r.bichos ?? {})) {
    if (!/^-?\d+_-?\d+_\d+$/.test(id) || !b) continue;
    s.bichos[id] = b.volta ? { volta: num(b.volta, 0, LONGE) } : { x: num(b.x, -LONGE, LONGE), z: num(b.z, -LONGE, LONGE), v: num(b.v, 0.01, 1, 1) };
  }
  return s;
}

export function exportar(cabecalho, registros) {
  const jogadores = {};
  for (const [id, { chave, ...j }] of Object.entries(cabecalho.jogadores)) jogadores[id] = j; // a chave é segredo de cada visitante
  return JSON.stringify({ jogo: JOGO, ...cabecalho, id: undefined, jogadores, registros });
}
export function importar(conteudo) {
  let d;
  try { d = JSON.parse(conteudo); } catch { throw new Error('Este arquivo não é um mundo do jogo.'); }
  if (d?.jogo !== JOGO || !d.jogadores || !Array.isArray(d.registros)) throw new Error('Este arquivo não é um mundo do jogo.');
  if (d.formato !== 1) throw new Error('Este mundo é de uma versão mais nova do jogo.');
  try {
    const jogadores = {}; let donos = 0;
    for (const [id, j] of Object.entries(d.jogadores).slice(0, 200)) {
      if (!/^p\d+$/.test(id)) continue;
      const mochila = limparItem(j.mochila);
      jogadores[id] = {
        id, nome: texto(j.nome, 14) || 'Alguém', cor: num(j.cor, 0, 5, 0), chave: null, dono: !!j.dono && !donos++,
        x: num(j.x, -LONGE, LONGE), z: num(j.z, -LONGE, LONGE), a: 0, vida: num(j.vida, 0, GENTE.vida, GENTE.vida), fome: num(j.fome, 0, GENTE.fome, GENTE.fome),
        bolsa: lista(j.bolsa, mochila ? GENTE.comMochila : GENTE.espacos), mao: limparItem(j.mao), corpo: limparItem(j.corpo), mochila,
        cama: j.cama ? { id: texto(j.cama.id, 60), x: num(j.cama.x, -LONGE, LONGE), z: num(j.cama.z, -LONGE, LONGE) } : null,
        trouxas: (Array.isArray(j.trouxas) ? j.trouxas : []).slice(0, 50).map((t) => ({ id: texto(t.id, 60), x: num(t.x, -LONGE, LONGE), z: num(t.z, -LONGE, LONGE) })),
        morto: num(j.morto, 0, GENTE.renasce, 0),
      };
    }
    const registros = d.registros.filter((r) => Array.isArray(r) && /^-?\d+,-?\d+$/.test(r[0]) && r[1]).map(([k, r]) => [k, limparRegistro(k, r)]);
    return { formato: 1, gerador: num(d.gerador, 1, 1000, 1), nome: texto(d.nome, 24) || 'Mundo', semente: String(d.semente ?? '').slice(0, 40), tempo: num(d.tempo, 0, LONGE), prox: Math.floor(num(d.prox, 1, 1e12)), jogadores, registros };
  } catch { throw new Error('Este arquivo está estragado e não dá para abrir.'); }
}
