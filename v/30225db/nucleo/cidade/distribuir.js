// Quem está em "onde precisar" escolhe o que fazer: ao amanhecer, ao meio-dia e a cada ordem de alguém (com prefeito, mais duas vezes). A
// ordem é comida para hoje, fogo sem lenha, coisa quebrada e, por fim, o que está mais longe da meta. Para não ficar trocando, quem já faz um
// trabalho só o larga por outro bem pior (`LIDA.troca`).
import { DIA } from '../dados/regras.js';
import { ITENS, PECAS } from '../dados/itens.js';
import { LIDA, TRABALHOS, assuntoDe } from '../dados/trabalhos.js';
import { pecasDaCidade } from './casas.js';
import { gastoPorDia, pontosDeComida } from './comida.js';
import { RECEITAS_DE_COMER, diasProntos, listaDaOficina, proximaPeca, temFogo, temNaCidade } from './cozinha.js';
import { armazensPara, diasDaMeta, emLote, guardado, parteDaMeta } from './estoque.js';
import { haEncomenda } from './encomendas.js';
import { haLenhaPara, luzesSemLenha } from './fogos.js';
import { haObra } from './reparos.js';
import { disponivelPara, haFerramenta, lidaDe, porNoTrabalho, rendimento, tem } from './trabalho.js';

const DA_COMIDA = ['catador', 'cacador', 'agricultor', 'cozinheiro'];
const fomeDe = (i) => ITENS[i].come?.fome ?? 0;

// ---- a conta da comida: quantos pontos por dia uma equipe faz. `equipe`: { trabalho: soma dos rendimentos }
export function comidaPorDia(m, equipe, cena = cenaDaComida(m)) {
  const cru = new Map(cena.cru);
  const mais = (i, n) => cru.set(i, (cru.get(i) ?? 0) + n);
  mais('fruta', TRABALHOS.catador.da.fruta * (equipe.catador ?? 0));
  mais('carne', TRABALHOS.cacador.da.carne * (equipe.cacador ?? 0));
  const { faz } = TRABALHOS.agricultor;
  const colhe = Math.min(1, (faz * (equipe.agricultor ?? 0)) / (cena.colheitas || 1));
  for (const [i, n] of cena.horta) mais(i, n * colhe);
  let total = 0;
  let porcoes = cena.fogo ? TRABALHOS.cozinheiro.faz * (equipe.cozinheiro ?? 0) : 0;
  for (const [receita, i, ganha, prato] of RECEITAS_DE_COMER) {
    if (porcoes <= 0 || ganha <= 0) break;
    if (prato && !cena.caldeirao) continue;
    const n = Math.min(porcoes, ...Object.entries(receita).map(([k, q]) => (cru.get(k) ?? 0) / q));
    if (n <= 0) continue;
    porcoes -= n;
    for (const [k, q] of Object.entries(receita)) mais(k, -n * q);
    total += n * fomeDe(i);
  }
  for (const [i, n] of cru) total += n * fomeDe(i);
  return total;
}
// o que há na cidade que muda a conta: os canteiros, o fogo, o caldeirão e o cru já guardado, para gastar em três dias
export function cenaDaComida(m) {
  const horta = new Map();
  let colheitas = 0;
  for (const p of pecasDaCidade(m.terreno, m.cidade)) {
    const colhe = !p.vila && PECAS[p.tipo].colhe;
    if (!colhe || !Object.keys(colhe.da).some((i) => assuntoDe(i) === 'comida')) continue; // o viveiro dá madeira
    colheitas += DIA.total / colhe.cada;
    for (const [i, n] of Object.entries(colhe.da)) horta.set(i, (horta.get(i) ?? 0) + (n * (1 + TRABALHOS.agricultor.mais) * DIA.total) / colhe.cada);
  }
  const cru = new Map(RECEITAS_DE_COMER.flatMap(([r]) => Object.keys(r)).map((i) => [i, guardado(m, i) / 3]));
  return { horta, colheitas, cru, fogo: temFogo(m), caldeirao: temNaCidade(m, 'caldeirao') };
}

// ---- o que falta, em pontos de 0 a 100
const MUITO = 240; // sem limite, a conta é como se a meta fosse esta
function parte(m, i) {
  const n = parteDaMeta(m, i);
  return n === null ? null : Math.min(100, 100 * (n || guardado(m, i) / MUITO));
}
const menor = (l) => {
  const v = l.filter((n) => n !== null);
  return v.length ? Math.min(...v) : null;
};
// { trabalho: pontos } dos que têm o que fazer e onde guardar
export function faltas(m) {
  const f = {};
  const poe = (k, n) => n !== null && n < 100 && (f[k] = n);
  poe('lenhador', parte(m, 'tora'));
  poe('catador', menor(['graveto', 'capim'].map((i) => parte(m, i))));
  poe('mineiro', menor(['pedra', 'silex', 'carvao'].map((i) => parte(m, i))));
  poe('cacador', parte(m, 'couro'));
  if (proximaPeca(m)) poe('artesao', 100 * listaDaOficina(m)[0][2]);
  return f;
}
// o que a cidade mais precisa agora, para o prefeito escolher quem entra: o trabalho, ou null
export function maisEmFalta(m) {
  if (gastoPorDia(m.cidade) > 0 && pontosDeComida(m) < gastoPorDia(m.cidade)) return DA_COMIDA;
  const [pior] = Object.entries(faltas(m)).sort((a, b) => a[1] - b[1]);
  return pior ? [pior[0]] : [];
}

export function distribuir(m, t = m.tempo) {
  if (!m.cidade || !m.casas) return;
  emLote(m, () => dividir(m, t));
}
// só quem está sem serviço nenhum: quem já faz alguma coisa continua nela
export function ocupar(m, t = m.tempo) {
  if (!m.cidade || !m.casas) return;
  emLote(m, () => dividir(m, t, (g) => !g.lida));
}
function dividir(m, t, serve = () => true) {
  const c = m.cidade;
  // com encomenda por fazer, o artesão fica na bancada
  const preso = (g) => haEncomenda(m) && g.lida === 'artesao';
  const livres = c.gente.filter((g) => !g.trabalho && !preso(g) && disponivelPara(m, g, t) && serve(g));
  const fica = new Set(livres);
  if (!livres.length) return;
  const era = new Map(livres.map((g) => [g, g.lida]));
  const equipe = {};
  const entrar = (g, qual) => (equipe[qual] = (equipe[qual] ?? 0) + rendimento(m, g, qual));
  for (const g of c.gente) if (!fica.has(g) && lidaDe(g) && disponivelPara(m, g, t)) entrar(g, lidaDe(g));
  // tenta pôr `g` no trabalho; sem a ferramenta, não dá
  const por = (g, qual) => {
    if (porNoTrabalho(m, g, qual)) return false;
    livres.splice(livres.indexOf(g), 1);
    entrar(g, qual);
    return true;
  };
  // quem é melhor para isso: o gosto, o que detesta e quem já estava lá
  const nota = (g, qual) => rendimento(m, g, qual) + (era.get(g) === qual ? 0.6 : 0) - (g.odeia === qual && !tem(g, 'resmungao') ? 0.5 : 0);
  const chamar = (qual) => {
    const quem = livres.filter((g) => haFerramenta(m, g, qual)).sort((a, b) => nota(b, qual) - nota(a, qual))[0];
    return !!quem && por(quem, qual);
  };

  // a comida: chama quem mais aumenta a conta, até ela cobrir o que se come
  const gasto = gastoPorDia(c);
  const dias = pontosDeComida(m) / (gasto || 1);
  const guarda = armazensPara(m, 'fruta').length > 0;
  const cena = guarda ? cenaDaComida(m) : null;
  const chamarParaComida = () => {
    if (!guarda) return false;
    const agora = comidaPorDia(m, equipe, cena);
    if (agora >= gasto * LIDA.folga) return false;
    let melhor = null;
    for (const g of livres)
      for (const qual of DA_COMIDA) {
        const ganho = comidaPorDia(m, { ...equipe, [qual]: (equipe[qual] ?? 0) + rendimento(m, g, qual) }, cena) - agora;
        const vale = ganho * (era.get(g) === qual ? 1.5 : 1);
        if (ganho > 0.5 && vale > (melhor?.vale ?? 0) && haFerramenta(m, g, qual)) melhor = { g, qual, vale };
      }
    return !!melhor && por(melhor.g, melhor.qual);
  };
  if (dias < 1) while (livres.length && chamarParaComida());
  if (!equipe.faroleiro && luzesSemLenha(m, t).some((p) => haLenhaPara(m, p))) chamar('faroleiro');
  if (!equipe.construtor && haObra(m)) chamar('construtor');

  // o resto, sempre o que está mais longe da meta
  const f = faltas(m);
  if (guarda && dias < diasDaMeta(m)) f.comida = (100 * dias) / diasDaMeta(m);
  const jaEra = new Set([...era.values()].map((q) => (DA_COMIDA.includes(q) && f[q] === undefined ? 'comida' : q)));
  for (const k of Object.keys(f)) {
    if (jaEra.has(k)) f[k] -= LIDA.troca;
    if (equipe[k]) f[k] += LIDA.passa * equipe[k]; // já há quem cuide disso
  }
  while (livres.length) {
    // enquanto a meta não chega, cabe mais um: só a bancada não rende com gente demais
    const [pior] = Object.entries(f).filter(([k, n]) => n < 100 || k !== 'artesao').sort((a, b) => a[1] - b[1]);
    if (!pior) break;
    const [k] = pior;
    if (k === 'comida' ? chamarParaComida() : chamar(k)) f[k] += LIDA.passa + (jaEra.delete(k) ? LIDA.troca : 0);
    else delete f[k];
  }
  // sobrou gente: descansa
  for (const g of [...livres]) if (g.lida || !g.nota) descansar(m, g);
}
function descansar(m, g) {
  porNoTrabalho(m, g, null);
  g.nota = ['folga', null];
}
