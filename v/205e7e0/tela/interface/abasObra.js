// As abas da barra de construção: toda peça que se constrói está em uma, e a que não estiver em nenhuma vai para a última.
import { PECAS } from '../../nucleo/dados/itens.js';

const ABAS = {
  Construção: [
    'paredeMadeira', 'portaMadeira', 'janelaMadeira', 'telhadoMadeira', 'cama', 'chaoGraveto', 'chaoTabua', 'chaoPedra', 'escada',
    'paredePedra', 'portaPedra', 'janelaPedra', 'telhadoPedra', 'cerca', 'portao', 'muroPedra', 'portaoReforcado',
    'barraca', 'casa', 'casaPedra', 'tapete', 'tapeteLa',
  ],
  'Luz e base': ['carretelMestre', 'quadroAvisos', 'fogueira', 'fogueiraPedra', 'fogueiraGigante', 'bau', 'bauGrande', 'bancada', 'fornalha', 'bigorna', 'caldeirao', 'varal', 'mesaImbuir', 'lampiao', 'posteCristal', 'farol', 'tochaPosta', 'tochaResistentePosta'],
  Móveis: ['mesa', 'cadeira', 'poltrona', 'estante', 'vaso', 'estandarte', 'placa', 'cocho', 'horta', 'trigal', 'viveiro', 'galinheiro'],
  Defesa: ['armadilha', 'estaca', 'torreAgulhas', 'golem'],
  Máquinas: ['minerador', 'mineradorPedra', 'mineradorFerro', 'mineradorDiamante', 'costuradeira', 'cestinho', 'fio', 'alavanca', 'placaPisar', 'sensorSol', 'olhoBotao', 'sensorBau', 'noAvesso', 'ampulheta', 'luzRedstone', 'sino', 'descida'],
};
const soltas = Object.keys(PECAS).filter((i) => PECAS[i].receita && !Object.values(ABAS).some((l) => l.includes(i)));
export const ABAS_OBRA = { ...ABAS, Máquinas: [...ABAS.Máquinas, ...soltas] };
export const TODAS_AS_PECAS = Object.values(ABAS_OBRA).flat();
export const abaDe = (tipo) => Object.keys(ABAS_OBRA).find((a) => ABAS_OBRA[a].includes(tipo));
