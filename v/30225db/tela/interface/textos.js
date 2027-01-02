// Palavras e contas da tela que não precisam de navegador: o verbo de cada coisa, o plural, o que veio repetido junto e o que
// não cabe na bolsa depois de fabricar.
import { ITENS, PECAS } from '../../nucleo/dados/itens.js';
import { TRAJES } from '../../nucleo/dados/itens/trajes.js';
import { ESTILOS } from '../../nucleo/dados/combate.js';
import { novo, temTudo } from '../../nucleo/bolsa.js';
import { copiaDe } from '../../nucleo/maos.js';
import { CHEIO } from '../../nucleo/dados/regras.js';
import { pagar, sobraDoFeito, tudoDe } from '../../nucleo/comandos/comum.js';

const PANO = ['tecido', 'colete', 'mochila', 'mochilaGrande', 'capaPele', 'curativo', 'kitMedico', 'gorro', 'capuzPele',
  'botas', 'nadadeiras', 'mantoPenas', 'casacoLa', ...Object.keys(TRAJES).filter((i) => TRAJES[i].banca !== 'bigorna')];
const OUTRO_VERBO = { corda: 'Trançar', carvao: 'Queimar', ferro: 'Forjar', prata: 'Forjar', frasco: 'Preparar', poteFogo: 'Preparar', bombaEsporo: 'Preparar', tonico: 'Preparar', rede: 'Trançar', cesto: 'Trançar' };
// pano se costura, metal se forja, comida se cozinha, madeira e pedra se montam; o que vai para o chão se constrói
export function verboDe(id) {
  if (PECAS[id]) return PECAS[id].planta ? 'Plantar' : 'Construir';
  if (Object.hasOwn(OUTRO_VERBO, id)) return OUTRO_VERBO[id];
  if (PANO.includes(id)) return 'Costurar';
  const { banca } = ITENS[id];
  return banca === 'caldeirao' ? 'Cozinhar' : banca === 'varal' ? 'Secar' : banca === 'bigorna' ? 'Forjar' : 'Montar';
}

// o que não se conta de um em um fica como está
const SEM_PLURAL = ['pantufas', 'botinas', 'grevas', 'capim', 'silex', 'resina', 'couro', 'argila', 'sucata', 'mel', 'ferro', 'prata', 'carvao', 'carne', 'carneAssada',
  'carneSeca', 'la', 'leite', 'trigo', 'minerioFerro', 'minerioPrata', 'redstone'];
const PLURAL = {
  glandula: 'Glândulas ácidas',
  muda: 'Mudas de árvore',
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
  lenco: 'Lenços de bandido',
  capuz: 'Capuzes de viagem',
  chapeuCouro: 'Chapéus de aventura',
  chapeuMago: 'Chapéus de mago',
  elmoPenacho: 'Elmos de penacho',
  elmoChifres: 'Elmos de anão',
  quepe: 'Quepes da guarda',
  macacao: 'Macacões de trabalho',
  avental: 'Aventais de ofício',
  jaqueta: 'Jaquetas de bandido',
  uniforme: 'Uniformes da guarda',
  tunica: 'Túnicas de mago',
  cota: 'Cotas de malha',
  placas: 'Armaduras de guerreiro',
  capaViagem: 'Capas de viagem',
  capaBandido: 'Capas de bandido',
  mantoLa: 'Mantos de lã',
  capaGuarda: 'Capas da guarda',
  mantoEstrelado: 'Mantos estrelados',
  trouxaVara: 'Trouxas na vara',
  cesto: 'Cestos de vime',
  mochilaCacador: 'Mochilas de caçador',
  malaCouro: 'Malas de couro',
  mochilaRelojoeiro: 'Mochilas de relojoeiro',
  mochilaoSobrevivente: 'Mochilões de sobrevivente',
  tochaResistente: 'Tochas resistentes',
  carneAssada: 'Carnes assadas',
  mel: 'Mel',
  silex: 'Sílex',
};
// para contar no meio da frase: '4 carvões', '3 lãs'
export function contados(i, n) {
  const nome = (ITENS[i]?.nome ?? i).toLowerCase();
  return `${n} ${n <= 1 ? nome : nome.endsWith('ão') ? `${nome.slice(0, -2)}ões` : PLURAL[i]?.toLowerCase() ?? `${nome}s`}`;
}
export function nomeCom(i, n) {
  if (i === 'fio') return 'm de fio'; // a moeda: o número vem antes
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
  const copia = copiaDe(eu);
  const cofres = baus.map((p) => ({ itens: p.itens.map((e) => e && { ...e }) }));
  const receita = d?.receita && !d.artesao && [d.receita, ...(d.outras ?? [])].find((r) => temTudo(tudoDe(copia, cofres), r));
  if (!receita) return null;
  pagar(copia, receita, cofres);
  return sobraDoFeito(copia, novo(id, d.rende ?? 1));
}

// usar uma bancada pronta não é fabricar uma bancada
export const rotuloDoAlvo = (alvo) => (alvo.p?.tipo === 'bancada' ? alvo.texto.replace(/^Fabricar bancada/, 'Usar bancada') : alvo.texto);

// quanto uma lenha de `da` segundos aumenta um fogo que ainda tem `resta` e vai até `max` (o núcleo recusa o quase cheio)
export function quantoRende(da, resta, max) {
  if (resta >= max - CHEIO.fogo) return 'fogo cheio';
  const cabe = Math.round(max - resta);
  return cabe >= da ? `+${da} s` : `só +${cabe} de ${da} s`;
}

// o que não coube ao abrir a trouxa (`ficou` do evento), para a pessoa saber o que ainda está lá
export function fraseDoQueFicou(ficou) {
  const tipos = juntarItens(ficou).map(([i, n]) => `${n > 1 ? `${n} ` : ''}${nomeCom(i, n).toLowerCase()}`);
  const mais = tipos.length - 4;
  return `Bolsa cheia. Ficou na trouxa: ${tipos.slice(0, mais > 1 ? 4 : 5).join(', ')}${mais > 1 ? ` e mais ${mais}` : ''}.`;
}
export const rotuloDaTrouxa = (s, eu) => (eu.trouxas?.some((t) => t.id === s.id) ? 'Sua trouxa' : `Trouxa de ${s.de}`) + (s.fio ? ` · ${s.fio} m de fio` : '');
