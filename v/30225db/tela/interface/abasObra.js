// As abas da barra de construção: toda peça que se constrói está em uma, e a que não estiver em nenhuma vai para a última.
import { PECAS } from '../../nucleo/dados/itens.js';

const ABAS = {
  Construção: [
    'paredeMadeira', 'portaMadeira', 'janelaMadeira', 'telhadoMadeira', 'cama', 'chaoGraveto', 'chaoTabua', 'chaoPedra', 'escada',
    'paredePedra', 'portaPedra', 'janelaPedra', 'telhadoPedra', 'cerca', 'portao', 'muroPedra', 'portaoReforcado',
    'barraca', 'casa', 'casaPedra', 'tapete', 'tapeteLa',
  ],
  'Luz e base': ['carretelMestre', 'armazem', 'quadroAvisos', 'fogueira', 'fogueiraPedra', 'fogueiraGigante', 'bau', 'bauGrande', 'bancada', 'fornalha', 'bigorna', 'caldeirao', 'varal', 'mesaImbuir', 'lampiao', 'posteCristal', 'farol', 'tochaPosta', 'tochaResistentePosta'],
  Móveis: ['mesa', 'cadeira', 'poltrona', 'estante', 'vaso', 'estandarte', 'placa', 'cocho', 'horta', 'trigal', 'viveiro', 'mudaPlantada', 'galinheiro'],
  Defesa: ['armadilha', 'estaca', 'torreAgulhas', 'golem', 'paraRaios'],
  Máquinas: ['minerador', 'mineradorPedra', 'mineradorFerro', 'mineradorDiamante', 'costuradeira', 'cestinho', 'fio', 'alavanca', 'placaPisar', 'sensorSol', 'olhoBotao', 'sensorBau', 'noAvesso', 'ampulheta', 'luzRedstone', 'sino', 'descida'],
};
const soltas = Object.keys(PECAS).filter((i) => PECAS[i].receita && !Object.values(ABAS).some((l) => l.includes(i)));
export const ABAS_OBRA = { ...ABAS, Máquinas: [...ABAS.Máquinas, ...soltas] };
export const TODAS_AS_PECAS = Object.values(ABAS_OBRA).flat();
export const RECENTES = 'Recentes'; // a primeira aba: as construídas há pouco. Some enquanto não há nenhuma
const CABEM = 10; // uma por tecla de número
export const soPecas = (lista) => (Array.isArray(lista) ? lista : []).filter((i) => TODAS_AS_PECAS.includes(i)).slice(0, CABEM);
export const comRecente = (lista, tipo) => soPecas([tipo, ...lista.filter((i) => i !== tipo)]);
export const abasAbertas = (recentes) => [...(recentes.length ? [RECENTES] : []), ...Object.keys(ABAS_OBRA)];
// as peças da aba: o que dá para fazer agora vem primeiro, e cada metade guarda a ordem de sempre
export function pecasDaAba(aba, recentes, falta) {
  const todas = aba === RECENTES ? recentes : ABAS_OBRA[aba];
  return [...todas.filter((i) => !falta[i]), ...todas.filter((i) => falta[i])];
}
// a seguinte (passo 1) ou a anterior (-1) na roda; null é a mão vazia, entre a última e a primeira
export function vizinha(lista, tipo, passo) {
  const n = lista.length + 1;
  const k = (lista.indexOf(tipo) + 1 + passo + n) % n;
  return k ? lista[k - 1] : null;
}
export const abaDe = (tipo) => Object.keys(ABAS_OBRA).find((a) => ABAS_OBRA[a].includes(tipo));
