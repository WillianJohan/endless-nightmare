// O trabalho dos moradores da cidade de quem joga (../cidade/trabalho.js). Quanto cada um traz por dia vale para alguém normal: gosto,
// prática, jeito e humor multiplicam. Tempo em segundos do mundo.
import { ITENS } from './itens.js';

// `da`: o que traz de fora, por dia. `faz`: quantas vezes por dia faz a tarefa dele. `ferramenta`: o que precisa ter na mão.
// `fora`: sai da cidade para trabalhar. `civil: false`: só por ordem de alguém, nunca por conta própria
export const TRABALHOS = {
  catador: { nome: 'Catador', icone: 'graveto', da: { graveto: 14, capim: 10, fruta: 6 }, fora: true, diz: 'Traz graveto, capim e fruta.' },
  lenhador: { nome: 'Lenhador', icone: 'machado', da: { tora: 12 }, ferramenta: 'corta', fora: true, diz: 'Traz toras. As árvores do seu quintal ficam.' },
  mineiro: { nome: 'Mineiro', icone: 'picareta', da: { pedra: 14, silex: 4, carvao: 2, minerioFerro: 1 }, ferramenta: 'mina', fora: true, diz: 'Traz pedra, sílex, carvão e um pouco de ferro.' },
  agricultor: { nome: 'Agricultor', icone: 'trigo', faz: 6, mais: 0.25, diz: 'Colhe os canteiros, as hortas e os galinheiros, com um quarto a mais.' },
  cacador: { nome: 'Caçador', icone: 'carne', da: { carne: 4, couro: 1 }, ferramenta: 'arma', fora: true, diz: 'Traz carne e couro.' },
  cozinheiro: { nome: 'Cozinheiro', icone: 'ensopado', faz: 12, diz: 'Assa o que está cru. Com caldeirão, faz pratos.' },
  artesao: { nome: 'Artesão', icone: 'bancada', faz: 8, diz: 'Faz roupa e mochila de encomenda, e o que está na lista da oficina.' },
  construtor: { nome: 'Construtor', icone: 'paredeMadeira', faz: 12, diz: 'Conserta o que está rachado e refaz o que quebraram.' },
  faroleiro: { nome: 'Faroleiro', icone: 'fogueiraPedra', da: { resina: 2 }, diz: 'Põe lenha em todo fogo ao anoitecer, o bastante até de manhã. De dia, junta resina.' },
  soldado: { nome: 'Soldado', icone: 'lanca', ferramenta: 'arma', civil: false, diz: 'Vigia a cidade, que fica mais segura.' },
};
// que item serve de ferramenta para quê
export const SERVE = {
  corta: (i) => !!ITENS[i].corta,
  mina: (i) => !!ITENS[i].mina,
  arma: (i) => !!ITENS[i].mao?.estilo && !ITENS[i].corta && !ITENS[i].mina,
};
export const serveDeFerramenta = (trabalho, i) => !!SERVE[TRABALHOS[trabalho]?.ferramenta]?.(i);
export const LIDA = {
  turno: 29, // de quanto em quanto se faz a conta
  turnos: 12, // por dia, a partir do amanhecer: o último é antes da ceia
  meioDia: 180,
  doPrefeito: [90, 270], // com prefeito, a gente se divide também a estas horas
  luzes: [356, 446], // quando o faroleiro passa
  sobra: 15, // o fogo dura este tanto depois de amanhecer
  voc: 0.5, odeia: -0.5, contente: 0.2, triste: -0.3, prefeito: 0.05, // somam-se a 1
  jeitos: { madrugador: 0.1, dorminhoco: -0.1, caprichoso: -0.15, conversador: -0.05 },
  pratica: { cada: 3, soma: 0.1, ate: 0.3 }, // cada tantos dias no mesmo trabalho
  de: 0.4, ate: 2,
  poupa: 0.2, // a parte das peças do artesão caprichoso que não gasta material
  troca: 25, // só muda de trabalho por outro que esteja tantos pontos pior
  passa: 40, // quanto alivia pôr alguém num trabalho
  folga: 1.2, // quanto de comida a mais do que se come se procura fazer
};
// o que se encomenda ao artesão (../cidade/encomendas.js). `espera`: pronta há tantos segundos sem ninguém buscar, vai para o armazém.
// `tempo`, em segundos de trabalho: o começo, por unidade de material, a mais na bigorna e o máximo
export const ENCOMENDA = { max: 12, porPessoa: 3, espera: 150, tempo: { base: 15, cada: 2, bigorna: 15, ate: 60 } };
// o que um armazém pode cuidar, e o mínimo que ele guarda de cada coisa se ninguém disser outro
export const CUIDA = {
  comida: { nome: 'Comida', icone: 'carneAssada', deixe: 0 },
  madeira: { nome: 'Madeira', icone: 'tora', deixe: 10 },
  pedra: { nome: 'Pedra e minério', icone: 'pedra', deixe: 10 },
  oficina: { nome: 'Oficina', icone: 'bancada', deixe: 0 },
  quartel: { nome: 'Quartel', icone: 'espadaSilex', deixe: 0 },
  geral: { nome: 'Geral', icone: 'armazem', deixe: 10 },
};
// o que cuida o armazém acabado de construir: o primeiro destes que ainda não tem um
export const ORDEM_DOS_ARMAZENS = ['comida', 'madeira', 'pedra', 'oficina', 'geral', 'quartel'];
// até quanto juntar: de cada coisa, e, em comida, os dias para todos
export const METAS = {
  pouco: { nome: 'Pouco', n: 40, dias: 1 },
  bastante: { nome: 'Bastante', n: 120, dias: 3 },
  tudo: { nome: 'Até encher', n: Infinity, dias: 6 },
};
export const META = 'bastante';

// ---- onde se guarda cada coisa
const DE = {
  comida: ['trigo', 'semente'], // a semente entra na torta
  madeira: ['graveto', 'tora', 'resina'],
  pedra: ['pedra', 'silex', 'carvao', 'argila', 'sucata', 'minerioFerro', 'minerioPrata', 'ferro', 'prata', 'cristal', 'redstone'],
};
const FIXO = new Map(Object.entries(DE).flatMap(([c, l]) => l.map((i) => [i, c])));
export function assuntoDe(i) {
  const d = ITENS[i];
  if (FIXO.has(i)) return FIXO.get(i);
  if (d.come?.fome > 0) return 'comida';
  if (d.corta || d.mina || i === 'curativo') return 'oficina';
  if (d.mao?.estilo || d.mao?.joga || i === 'flecha') return 'quartel';
  return d.receita && d.pilha === 1 ? 'oficina' : 'geral';
}
// ---- a oficina: tudo o que o artesão sabe fazer. Prato é do cozinheiro, e arma de cristal só quem joga faz
export const fabricavel = (i) => {
  const d = Object.hasOwn(ITENS, i) && ITENS[i];
  return !!d?.receita && d.jeito !== 'cristal' && !(d.come?.fome > 0) && !d.forca;
};
// o que a tela oferece para pôr na lista; o comando `manter` aceita tudo o que é `fabricavel`
export const NA_LISTA = [
  ['flecha', 20], ['curativo', 4], ['corda', 12], ['tecido', 6], ['carvao', 20], ['ferro', 10], ['machado', 1], ['picareta', 1], ['machadoFerro', 1], ['picaretaFerro', 1],
  ['tocha', 2], ['tochaResistente', 4], ['lanca', 1], ['espadaSilex', 1], ['arco', 1], ['espadaFerro', 1], ['colete', 1], ['gorro', 1], ['botas', 1], ['mochila', 1],
  ['macacao', 1], ['avental', 1], ['cesto', 1], ['botinas', 1], ['kitMedico', 2],
];
// ---- o prefeito
export const PREFEITO = {
  moradores: 5, // com quantos se pode escolher um
  conf: 80,
  aceita: { perguntar: 'Perguntar sempre', precisa: 'Só quem faz falta', todos: 'Todos' },
  humor: { bomCoracao: 5, resmungao: -3 },
};
export const FESTA = { comidas: 2, cada: 5, humor: 15, dura: 40 };
export const GRATIDAO = [[10, 50], [4, 25]]; // com tantos contentes ao amanhecer, tantos metros de fio para quem esteve na cidade
