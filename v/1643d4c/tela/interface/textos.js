// Palavras e contas da tela que não precisam de navegador: o verbo de cada coisa, o plural, o que veio repetido junto e o que
// não cabe na bolsa depois de fabricar.
import { ITENS, PECAS } from '../../nucleo/dados/itens.js';
import { ESTILOS } from '../../nucleo/dados/combate.js';
import { novo, por, temTudo } from '../../nucleo/bolsa.js';
import { CHEIO } from '../../nucleo/dados/regras.js';
import { pagar, tudoDe } from '../../nucleo/comandos/comum.js';

const PANO = ['tecido', 'colete', 'mochila', 'mochilaGrande', 'capaPele', 'curativo', 'kitMedico', 'gorro', 'capuzPele',
  'botas', 'nadadeiras', 'mantoPenas', 'casacoLa'];
const OUTRO_VERBO = { corda: 'Trançar', carvao: 'Queimar', ferro: 'Forjar', prata: 'Forjar', frasco: 'Preparar', poteFogo: 'Preparar', bombaEsporo: 'Preparar', tonico: 'Preparar', rede: 'Trançar' };
// pano se costura, metal se forja, comida se cozinha, madeira e pedra se montam; o que vai para o chão se constrói
export function verboDe(id) {
  if (PECAS[id]) return 'Construir';
  if (Object.hasOwn(OUTRO_VERBO, id)) return OUTRO_VERBO[id];
  if (PANO.includes(id)) return 'Costurar';
  const { banca } = ITENS[id];
  return banca === 'caldeirao' ? 'Cozinhar' : banca === 'varal' ? 'Secar' : banca === 'bigorna' ? 'Forjar' : 'Montar';
}

// o que não se conta de um em um fica como está
const SEM_PLURAL = ['capim', 'silex', 'resina', 'couro', 'argila', 'sucata', 'mel', 'ferro', 'prata', 'carvao', 'carne', 'carneAssada',
  'carneSeca', 'la', 'leite', 'trigo', 'minerioFerro', 'minerioPrata', 'redstone'];
const PLURAL = {
  glandula: 'Glândulas ácidas',
  chifre: 'Chifres rachados',
  coracao: 'Corações do Avesso',
  cristal: 'Cristais',
  frasco: 'Frascos corrosivos',
  poteFogo: 'Potes de fogo',
  bombaEsporo: 'Bombas de esporo',
  tonico: 'Tônicos de mel',
  corneta: 'Cornetas de concha',
  kitDescida: 'Kits de descida',
  peleGrossa: 'Peles grossas',
  esporoAzul: 'Esporos azuis',
  fragmentoPancada: 'Fragmentos de pancada',
  fragmentoEspreita: 'Fragmentos de sombra',
  fragmentoEsporo: 'Fragmentos de esporo',
  fragmentoFarpa: 'Fragmentos de farpa',
  fragmentoTremor: 'Fragmentos de tremor',
  fragmentoSede: 'Fragmentos de sede',
  frutaAssada: 'Frutas assadas',
  peixeAssado: 'Peixes assados',
  tentaculoAssado: 'Tentáculos assados',
  cogumeloAssado: 'Cogumelos assados',
  ensopado: 'Ensopados de carne',
  sopaCogumelo: 'Sopas de cogumelo',
  tortaAbobora: 'Tortas de abóbora',
  doceMel: 'Doces de mel',
  ovoFrito: 'Ovos fritos',
  pao: 'Pães',
  casacoLa: 'Casacos de lã',
};
export function nomeCom(i, n) {
  const nome = ITENS[i]?.nome ?? PECAS[i]?.nome ?? i;
  if (n <= 1 || SEM_PLURAL.includes(i)) return nome;
  return PLURAL[i] ?? `${nome}s`;
}

// [[i, n]] com cada coisa uma vez só
export function juntarItens(itens) {
  const soma = new Map();
  for (const [i, n] of itens) soma.set(i, (soma.get(i) ?? 0) + n);
  return [...soma];
}

// arma sem ritmo próprio usa o do estilo, como o combate
export const ritmoDe = (mao) => mao?.ritmo ?? ESTILOS[mao?.estilo]?.ritmo;

// o que cairia no chão ao fabricar `id` agora, ou null: conta os materiais que saem antes de guardar o feito
export function sobraAoFabricar(eu, id, baus = []) {
  const d = ITENS[id];
  const copia = { bolsa: eu.bolsa.map((e) => e && { ...e }), mao: eu.mao && { ...eu.mao }, corpo: eu.corpo && { ...eu.corpo } };
  const cofres = baus.map((p) => ({ itens: p.itens.map((e) => e && { ...e }) }));
  const receita = d?.receita && [d.receita, ...(d.outras ?? [])].find((r) => temTudo(tudoDe(copia, cofres), r));
  if (!receita) return null;
  pagar(copia, receita, cofres);
  return por(copia.bolsa, novo(id, d.rende ?? 1));
}

// usar uma bancada pronta não é fabricar uma bancada
export const rotuloDoAlvo = (alvo) => (alvo.p?.tipo === 'bancada' ? alvo.texto.replace(/^Fabricar bancada/, 'Usar bancada') : alvo.texto);

// quanto uma lenha de `da` segundos aumenta um fogo que ainda tem `resta` e vai até `max` (o núcleo recusa o quase cheio)
export function quantoRende(da, resta, max) {
  if (resta >= max - CHEIO.fogo) return 'fogo cheio';
  const cabe = Math.round(max - resta);
  return cabe >= da ? `+${da} s` : `só +${cabe} de ${da} s`;
}

export const rotuloDaTrouxa = (s, eu) => (eu.trouxas?.some((t) => t.id === s.id) ? 'Sua trouxa' : `Trouxa de ${s.de}`);
