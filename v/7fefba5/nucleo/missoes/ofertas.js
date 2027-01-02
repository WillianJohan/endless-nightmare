// O que há hoje em cada quadro de avisos. Sai da semente, do lugar e do dia, na primeira vez que alguém o abre, e fica guardado: dali em
// diante é igual para todos, mesmo que a cidade, a fama ou as facções mudem antes do fim do dia. Só entra o que dá para cumprir: bicho que
// mora perto, coisa que há em todo mapa, vila que existe e lugar em terra firme.
import { CACAS, DO_ESCURO, ESCOLTA, MONSTRAO, PEDIDO, PROCURADO, QUADRO as Q, RARAS, RASGADOS, RECADO, TRATO, TRAZER, TROCAS_DO_QUADRO } from '../dados/missoes.js';
import { ARMA_FORTE, TIPOS } from '../dados/gente.js';
import { APELIDOS } from '../dados/falasDasMissoes.js';
import { CHUNK, diaDe } from '../dados/regras.js';
import { distanciaAte, naCidade } from '../cidade/area.js';
import { relacaoCom } from '../faccoes.js';
import { sitiosDe } from '../fauna.js';
import { sortearPessoa } from '../pessoa.js';

export const DA_CIDADE = 'cidade'; // o nome do quadro da cidade de quem joga, more a peça onde morar

// que quadro é esta peça: { id, nome, x, z }, ou null se ela não está numa vila nem na cidade
export function quadroDe(m, p) {
  if (p.vila) {
    const v = m.terreno.vilas.perto(p.x, p.z).find((o) => o.id === p.vila);
    return v ? { id: v.id, nome: v.nome, x: v.x, z: v.z } : null;
  }
  const c = m.cidade;
  return c && !c.caiu && naCidade(c, p) ? { id: DA_CIDADE, nome: c.nome, x: c.x, z: c.z } : null;
}

// quantos de cada bicho moram em volta, pela semente. Quem já foi caçado volta depois, então serve para qualquer dia
const contados = new WeakMap(); // terreno -> { quadro: { tipo: quantos } }
export function faunaPerto(t, x, z) {
  if (!contados.has(t)) contados.set(t, new Map());
  const guarda = contados.get(t);
  const [cx, cz] = [Math.floor(x / CHUNK), Math.floor(z / CHUNK)];
  const chave = `${cx},${cz}`;
  if (guarda.has(chave)) return guarda.get(chave);
  const n = {};
  const soma = (tipo) => (n[tipo] = (n[tipo] ?? 0) + 1);
  for (let b = cz - Q.fauna; b <= cz + Q.fauna; b++)
    for (let a = cx - Q.fauna; a <= cx + Q.fauna; a++) {
      for (const o of t.moradores(a, b)) soma(o.tipo);
      for (const s of sitiosDe(t, a, b, new Map())) for (const o of s.vagas) soma(o.tipo);
    }
  guarda.set(chave, n);
  return n;
}

// um canto em terra firme para o procurado, longe de vila e da cidade
function esconderijo(m, q, sorte) {
  const t = m.terreno;
  const [de, ate] = PROCURADO.longe;
  const firme = (x, z) => t.margem(x, z) > 0.06 && !t.fechado(x, z);
  for (let k = 0; k < 40; k++) {
    const a = sorte() * Math.PI * 2;
    const d = de + sorte() * (ate - de);
    const [x, z] = [Math.round(q.x + Math.cos(a) * d), Math.round(q.z + Math.sin(a) * d)];
    if (![[0, 0], [5, 0], [-5, 0], [0, 5], [0, -5]].every(([i, j]) => firme(x + i, z + j))) continue;
    if (t.vilas.perto(x, z, 18).length || (m.cidade && distanciaAte(m.cidade, { x, z }) < 50)) continue;
    return { x, z };
  }
  return null;
}
// as vilas com quadro a que se vai a pé, da mais perto para a mais longe
const vilasDe = (m, q) => {
  const longe = (v) => Math.hypot(v.x - q.x, v.z - q.z);
  return m.terreno.vilas.perto(q.x, q.z, Q.vila[1]).filter((v) => v.ficha.quadro && v.id !== q.id && longe(v) >= Q.vila[0] && longe(v) <= Q.vila[1])
    .sort((a, b) => longe(a) - longe(b)).map((v) => ({ id: v.id, nome: v.nome, x: v.x, z: v.z }));
};

// ---- cada tipo de missão: devolve a oferta, ou null se hoje não cabe aqui
function fazedores(m, q, sorte, dia) {
  const um = (l) => l[Math.floor(sorte() * l.length)];
  const inteiro = ([de, ate]) => de + Math.floor(sorte() * (ate - de + 1));
  const fauna = faunaPerto(m.terreno, q.x, q.z);
  const pessoa = (humor, sal) => {
    const { armas, fortes } = TIPOS[humor];
    return { humor, ...sortearPessoa(humor, `${m.semente}|${sal}|${q.id}|${dia}`), arma: um(dia >= ARMA_FORTE && fortes ? fortes : armas) };
  };
  return {
    caca() {
      const l = CACAS.filter((c) => c.dia <= dia && (fauna[c.alvo] ?? 0) >= c.n[1] * Q.sobra);
      const c = l.length ? um(l) : null;
      return c && { tipo: 'caca', fac: 'liga', alvo: c.alvo, n: inteiro(c.n), paga: { nivel: c.nivel } };
    },
    escuro() {
      const monstros = MONSTRAO.alvos.reduce((s, b) => s + (fauna[b] ?? 0), 0);
      if (dia >= MONSTRAO.dia && monstros >= 4 && sorte() < 0.5) return { tipo: 'monstrao', fac: 'liga', contra: 'vigilia', n: 1, paga: { nivel: MONSTRAO.nivel } };
      return { tipo: 'avesso', fac: 'liga', contra: 'vigilia', n: inteiro(DO_ESCURO.n), paga: { nivel: DO_ESCURO.nivel } };
    },
    trazer() {
      const c = um(TRAZER);
      return { tipo: 'trazer', fac: 'liga', i: c.i, n: c.n, paga: c.itens ? { itens: c.itens } : { nivel: c.nivel } };
    },
    recado() {
      const l = vilasDe(m, q).slice(0, 3);
      return l.length ? { tipo: 'recado', fac: 'liga', n: 1, vai: um(l), paga: { nivel: RECADO.nivel } } : null;
    },
    procurado() {
      const onde = dia >= PROCURADO.dia ? esconderijo(m, q, sorte) : null;
      if (!onde) return null;
      const g = pessoa(um(PROCURADO.humores), 'procurado');
      return { tipo: 'procurado', fac: 'liga', contra: 'corta', n: 1, vai: { id: null, nome: '', ...onde }, gente: { ...g, nome: `${g.nome} ${um(APELIDOS)}` }, paga: { nivel: PROCURADO.nivel } };
    },
    escolta() {
      if (dia < ESCOLTA.dia) return null;
      const c = m.cidade;
      const casa = q.id !== DA_CIDADE && c && !c.caiu && Math.hypot(c.x - q.x, c.z - q.z) <= Q.vila[1] ? { id: DA_CIDADE, nome: c.nome, x: c.x, z: c.z } : null;
      const vai = casa ?? vilasDe(m, q)[0];
      return vai ? { tipo: 'escolta', fac: 'liga', n: 1, vai, gente: pessoa(um(ESCOLTA.humores), 'escolta'), paga: { nivel: ESCOLTA.nivel } } : null;
    },
    pedido() {
      const l = q.id === DA_CIDADE ? m.cidade.gente.filter((g) => !g.contrato && !g.sai) : [];
      if (!l.length) return null;
      const [i, n] = um(PEDIDO.coisas);
      const g = um(l);
      return { tipo: 'pedido', fac: null, i, n, quem: { id: g.id, nome: g.nome }, paga: { conf: PEDIDO.conf } };
    },
  };
}
function rasgados(m, q, sorte) {
  const um = (l) => l[Math.floor(sorte() * l.length)];
  const { corta, bolso, vigilia } = RASGADOS;
  const deBem = (f) => relacaoCom(m, f) >= TRATO.inimiga;
  // cobrar de viajante só onde eles passam, e baú de vila só onde há vila por perto
  const temVila = q.id !== DA_CIDADE || vilasDe(m, q).length > 0;
  const suja = temVila && (!m.comViajantes || sorte() < 0.5) ? 'bau' : m.comViajantes ? 'cobrar' : null;
  const [i, n] = um(bolso.coisas);
  return [
    suja && { tipo: suja, fac: 'corta', contra: 'liga', n: corta[suja], paga: { nivel: corta.nivel } },
    deBem('bolso') && { tipo: 'contrabando', fac: 'bolso', contra: 'corta', i, n, paga: { itens: [um(bolso.paga)] } },
    deBem('vigilia') && { tipo: 'vigilia', fac: 'vigilia', contra: 'liga', n: vigilia.segundos, paga: { nivel: vigilia.nivel, itens: [[um(vigilia.itens), 1]] } },
  ].filter(Boolean);
}

// ---- o quadro de hoje: { dia, ofertas, trocas: [[qual, resta]], raras: [[qual, resta]] }. `ofertas[k].pega` diz que alguém já levou
function sortear(m, q, dia) {
  let k = 0;
  const sorte = () => m.terreno.sorte(q.x + dia * 37, q.z - dia * 53, 3900 + k++);
  const faz = fazedores(m, q, sorte, dia);
  // sempre uma de caça ou uma de trazer, que se resolvem perto; o resto vem embaralhado
  const primeira = sorte() < 0.65 ? ['caca', 'trazer'] : ['trazer', 'caca'];
  const resto = ['escuro', 'recado', 'procurado', 'escolta'].map((t) => [sorte(), t]).sort((a, b) => a[0] - b[0]).map(([, t]) => t);
  const quantas = Q.missoes + (relacaoCom(m, 'liga') >= TRATO.amiga ? 1 : 0);
  const limpas = [];
  for (const t of ['pedido', primeira[0], ...resto, primeira[1]]) {
    const o = limpas.length < quantas ? faz[t]() : null;
    if (o) limpas.push(o);
  }
  const ofertas = [...limpas, ...rasgados(m, q, sorte)].map((o, n) => ({ id: `${dia}:${n}`, contra: null, ...o, pega: false }));
  const soltas = TROCAS_DO_QUADRO.map((_, n) => n);
  const trocas = Array.from({ length: Q.trocas }, () => [soltas.splice(Math.floor(sorte() * soltas.length), 1)[0], Q.vezes]);
  const banca = q.id === DA_CIDADE && relacaoCom(m, 'bolso') >= TRATO.amiga && dia % TRATO.cada === 0;
  return { dia, ofertas, trocas, raras: banca ? [[Math.floor(sorte() * RARAS.length), 1]] : [] };
}
export function doDia(m, q) {
  const { quadros } = m.missoes;
  const dia = diaDe(m.tempo);
  if (quadros.get(q.id)?.dia !== dia) {
    for (const [id, o] of quadros) if (o.dia !== dia) quadros.delete(id); // o papel de ontem já caiu
    quadros.set(q.id, sortear(m, q, dia));
  }
  return quadros.get(q.id);
}
