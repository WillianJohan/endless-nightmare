// O que a tela sabe da cidade de quem joga, em quem criou o mundo e em quem está de visita: o mesmo retrato para todos. O segredo de cada
// morador (a segunda tendência) só entra aqui quando alguém da sala tem a confiança dele.
import { CIDADE_SUA as C } from '../dados/cidade.js';
import { JEITOS } from '../dados/jeitos.js';
import { META } from '../dados/trabalhos.js';
import { medidas } from '../terreno.js';
import { naCidade } from './area.js';
import { pecaDo } from './armazens.js';
import { bausDe, lugaresDe } from './casas.js';
import { diasDeComida, ehComida } from './comida.js';
import { guardado } from './estoque.js';
import { confDe } from './humor.js';
import { dePe, limiteDeSoldados, soldadosDe, ehQuartel } from './soldados.js';
import { conselho, faltaParaFesta } from './prefeito.js';
import { encomendaPublica } from './encomendas.js';
import { ferramentasGuardadas, rendimento } from './trabalho.js';
import { skinDe } from './vestir.js';
import { oQueFalta, quandoVem } from './vizinhos.js';

const DIARIO = 12;
const arred = (n) => Math.round(n * 10) / 10;

function pessoa(m, g) {
  const sala = m.presentes.map((j) => j.id);
  const sabe = sala.some((id) => confDe(g, id) >= C.conf.segredo);
  return { id: g.id, nome: g.nome, humor: g.humor, skin: skinDe(g), voc: g.voc, odeia: g.odeia, jeitos: g.jeitos.slice(0, sabe ? 2 : 1) };
}
function morador(m, g) {
  const conf = Object.fromEntries(m.presentes.map((j) => [j.id, Math.round(confDe(g, j.id))]));
  return {
    ...pessoa(m, g), trabalho: g.trabalho, lida: g.lida, rende: Math.round(rendimento(m, g) * 100), ...(g.nota && { nota: g.nota }), ...(g.ferramenta && { tem: g.ferramenta.i }), ...(g.arma && { arma: 1 }), ...(Object.keys(g.veste).length && { veste: Object.fromEntries(Object.entries(g.veste).map(([l, e]) => [l, e.i])) }),
    casa: g.casa, animo: Math.round(g.animo), porques: g.porques, conf,
    ...(g.sai && { sai: Math.round(g.sai), motivos: g.motivos }), ...(!m.leitos.has(g.id) && { semCama: 1 }), ...(g.cai > m.tempo && { cai: Math.round(g.cai) }), ...(g.chao && { chao: Math.round(g.chao) }), ...(g.contrato && { contrato: g.contrato }), ...(m.foraDaCidade.get(g.id)?.viaja && { viaja: 1 }),
  };
}
// de quem pede, a primeira tendência é só uma pista: a fala dela
function pedido(m, g) {
  const { jeitos, ...resto } = pessoa(m, g);
  return { ...resto, pede: 1 + (Number(g.id.slice(1)) % 60), pista: Object.keys(JEITOS).indexOf(g.jeitos[0]), ate: Math.round(g.ate) };
}
const deComer = (itens) => itens.reduce((s, e) => s + (e && ehComida(e.i) ? e.n : 0), 0);
// `p`: a construção, para a janela dela se achar aqui; sem ela, está fora da área da cidade ou por refazer
function armazemPublico(m, a) {
  const p = pecaDo(m, a);
  const itens = p?.itens ?? [];
  const { w, h } = p ? medidas(p) : a.bau ? { w: 1, h: 1 } : { w: 2, h: 2 };
  return {
    id: a.id, nome: a.nome, x: a.x + w / 2, z: a.z + h / 2, ...(a.bau && { bau: 1 }), cuida: a.cuida, meta: a.meta ?? META, deixe: a.deixe, comida: deComer(itens), cheio: Math.round((100 * itens.filter(Boolean).length) / (itens.length || 1)),
    ...(p ? { p: p.id } : { fora: 1 }), ...(a.cuida === 'oficina' && { manter: a.manter.map(([i, n]) => [i, n, guardado(m, i)]) }),
  };
}
function casaPublica(m, o) {
  const { camas = [], porta, aberta, tipo } = m.casas.get(o.id) ?? {};
  const vao = aberta ? (m.vaos?.findIndex((q) => q.tem(o.x, o.z)) ?? -1) : -1; // qual de `vaos` é o dela
  const baus = bausDe(m, o); // os privados
  const daVila = (m.casas.get(o.id)?.baus.length ?? 0) - baus.length;
  const moram = m.cidade.gente.filter((g) => m.leitos.has(g.id) && g.casa === o.id).length;
  const lugares = lugaresDe(m, camas);
  return {
    id: o.id, nome: o.nome, x: arred(porta?.x ?? o.x), z: arred(porta?.z ?? o.z), camas: lugares, livres: o.nossa ? 0 : Math.max(0, lugares - moram), baus: baus.length + daVila, ...(daVila && { daVila }),
    comida: deComer(baus.flatMap((p) => p.itens)),
    ...(o.nossa && { nossa: 1 }), ...(o.fora && { fora: 1 }), ...(aberta && { aberta: 1 }), ...(aberta && !naCidade(m.cidade, o) && { longe: 1 }), ...(vao >= 0 && { vao }), ...(ehQuartel(m, o) && { quartel: 1 }), ...(tipo === 'pronta' && { pronta: 1 }),
  };
}
// o que se sabe do ataque: antes do sino, só o dia e quem vem; depois, o lado e o que o chefe pede
function ataque(m, a) {
  if (a.fase === 'espera') return a.avisou ? { fase: a.fase, quem: a.quem, em: Math.round(a.em) } : null;
  return {
    fase: a.fase, quem: a.quem, em: Math.round(a.em), ate: Math.round(a.ate), n: a.bando.length, ...(a.de && { de: a.de.map(Math.round), para: a.para.map(Math.round) }),
    ...(a.fase === 'cobra' && a.pede && { pede: a.pede }), ...(a.armas && { armas: 1 }), ...(a.como && { como: a.como }),
  };
}
function fazer(m) {
  const c = m.cidade;
  return {
    nome: c.nome, x: c.x, z: c.z, raio: C.raio, ...(c.outros.length && { outros: c.outros.map(({ x, z }) => ({ x, z })) }), por: c.por, desde: c.desde, segura: c.segura, partes: c.partes, cerca: c.cerca, entrada: c.entrada, paz: c.paz,
    dias: diasDeComida(m), afasta: oQueFalta(m), vagas: m.vagas, ...(quandoVem(m) && { vem: quandoVem(m) }), ...(m.vaos?.length && { vaos: m.vaos.map((o) => o.onde.map(({ x, z }) => [x, z])) }), ...(c.caiu && { caiu: Math.round(c.caiu) }),
    casas: c.casas.map((o) => casaPublica(m, o)), armazens: c.armazens.map((a) => armazemPublico(m, a)), ...(c.tinhaRegra && { tinhaRegra: 1 }), gente: c.gente.map((g) => morador(m, g)), pedidos: c.pedidos.filter((g) => g.ate > 0).map((g) => pedido(m, g)),
    encomendas: c.encomendas.map((e) => encomendaPublica(m, e)),
    diario: c.diario.slice(-DIARIO),
    prefeito: c.prefeito, aceita: c.aceita ?? 'perguntar', conselho: conselho(m), festa: faltaParaFesta(m), ferramentas: ferramentasGuardadas(m), quebradas: c.quebradas.length,
    ...(c.ataque && { ataque: ataque(m, c.ataque) }), vitorias: c.vitorias, soldados: [soldadosDe(c).filter((g) => dePe(m, g)).length, soldadosDe(c).length, limiteDeSoldados(m)], memoria: c.memoria.slice(-6), ...(c.boletim && { boletim: c.boletim }),
  };
}
// refeito no máximo uma vez a cada 2 segundos do mundo, e na hora em que alguém manda na cidade
export function cidadePublica(m) {
  if (!m.cidade || !m.casas) return null;
  const chave = `${m.cidadeMexida ?? 0}|${Math.floor(m.passos / 40)}|${m.presentes.map((j) => j.id)}`;
  if (m.retratoDaCidade?.chave !== chave) m.retratoDaCidade = { chave, r: fazer(m) };
  return m.retratoDaCidade.r;
}
