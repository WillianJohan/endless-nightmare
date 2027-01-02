// Como as abas do livro se dividem: cada grupo vira uma linha da página, na ordem daqui (fase do jogo ou uso).
// A aba diz o que entra (`ABAS`, em livro.js); o grupo só diz em que linha cada coisa fica.
import { ESCUDOS } from '../../nucleo/dados/itens/escudos.js';
import { ARMAS_POR_ESTILO } from '../../nucleo/dados/itens/armas.js';

export const GRUPOS = {
  Ferramentas: [
    ['Do começo', ['machadoPedregulho', 'picaretaPedregulho', 'machado', 'picareta', 'tocha', 'tochaResistente', 'poteVagalume']],
    ['Da forja', ['machadoFerro', 'picaretaFerro', 'picaretaDiamante', 'lanterna', 'kitDescida']],
    ['Munição', ['flecha']],
  ],
  Armas: [
    // uma linha por estilo, da mais fraca à mais forte
    ['Para a luta', ['frasco', 'poteFogo', 'bombaEsporo', 'rede', 'corneta', 'tonico', 'flecha']],
    ['Escudo', Object.keys(ESCUDOS)],
    ['Espada', ARMAS_POR_ESTILO.espada],
    ['Adaga', ARMAS_POR_ESTILO.adaga],
    ['Manopla', ARMAS_POR_ESTILO.manopla],
    ['Machado', ARMAS_POR_ESTILO.machado],
    ['Foice', ARMAS_POR_ESTILO.foice],
    ['Lança', ARMAS_POR_ESTILO.lanca],
    ['Arco', ARMAS_POR_ESTILO.arco],
    ['Bumerangue', ARMAS_POR_ESTILO.bumerangue],
    ['Bastão', ARMAS_POR_ESTILO.bastao],
    ['Mangual', ARMAS_POR_ESTILO.mangual],
    ['Cetro', ARMAS_POR_ESTILO.cetro],
    ['Cajado', ARMAS_POR_ESTILO.cajado],
    ['Varinha', ARMAS_POR_ESTILO.varinha],
  ],
  Luz: [
    ['De queimar', ['fogueira', 'fogueiraPedra', 'fogueiraGigante', 'lampiao']],
    ['Não apaga', ['posteCristal', 'farol']],
    ['Só clareia', ['tochaPosta', 'tochaResistentePosta']],
  ],
  Construção: [
    ['De madeira', ['paredeMadeira', 'portaMadeira', 'janelaMadeira', 'telhadoMadeira']],
    ['De pedra', ['paredePedra', 'portaPedra', 'janelaPedra', 'telhadoPedra']],
    ['Dentro', ['cama', 'escada', 'tapete', 'tapeteLa']],
    ['Chão e ponte', ['chaoGraveto', 'chaoTabua', 'chaoPedra']],
    ['Cerca e muro', ['cerca', 'portao', 'muroPedra', 'portaoReforcado']],
    ['Já prontas', ['barraca', 'casa', 'casaPedra']],
  ],
  Base: [
    ['Morar', ['carretelMestre', 'armazem', 'quadroAvisos', 'bau', 'bauGrande']],
    ['Defesa', ['armadilha', 'estaca', 'torreAgulhas', 'golem', 'paraRaios']],
    ['Fazenda', ['trigal', 'viveiro', 'mudaPlantada', 'cocho', 'galinheiro']],
    ['Aviso e enfeite', ['placa', 'vaso', 'estandarte', 'mesa', 'cadeira', 'poltrona', 'estante']],
  ],
  Oficina: [
    ['Onde fazer', ['bancada', 'fornalha', 'bigorna', 'mesaImbuir', 'caldeirao', 'varal', 'horta']],
    ['Cavar sozinho', ['minerador', 'mineradorPedra', 'mineradorFerro', 'mineradorDiamante']],
    ['Costurar sozinha', ['costuradeira']],
    ['Descer', ['descida']],
    ['Pontinhos', ['cestinho']],
    ['Circuito', ['fio', 'alavanca', 'placaPisar', 'sensorSol', 'olhoBotao', 'sensorBau', 'noAvesso', 'ampulheta', 'luzRedstone', 'sino']],
    ['Materiais', ['corda', 'tecido', 'carvao', 'ferro', 'prata', 'diamante']],
  ],
  Comida: [
    ['Achada', ['fruta', 'cogumelo', 'carne', 'peixe', 'tentaculo', 'abobora', 'mel', 'enlatado', 'leite', 'ovo', 'trigo']],
    ['Assada', ['frutaAssada', 'cogumeloAssado', 'carneAssada', 'peixeAssado', 'tentaculoAssado', 'ovoFrito']],
    ['Cozida', ['ensopado', 'sopaCogumelo', 'tortaAbobora', 'doceMel', 'carneSeca', 'pao', 'queijo', 'bolo']],
  ],
  'Cura e roupa': [
    ['Cura', ['curativo', 'kitMedico', 'tonico']],
    ['Cabeça', ['gorro', 'capuzPele', 'elmoCasco', 'elmoFerro', 'lenco', 'bandana', 'capuz', 'chapeuCouro', 'chapeuMago', 'quepe', 'elmoChifres', 'elmoPenacho']],
    ['Corpo', ['casacoLa', 'mantoPenas', 'colete', 'capaPele', 'couraca', 'armadura', 'armaduraFerro', 'armaduraPrata', 'macacao', 'avental', 'tunica', 'jaqueta', 'uniforme', 'cota', 'placas']],
    ['Pés', ['botas', 'nadadeiras', 'botasFerro', 'pantufas', 'botinas', 'grevas']],
    ['Capa', ['capaViagem', 'capaBandido', 'mantoLa', 'capaGuarda', 'mantoEstrelado']],
    ['Costas', ['trouxaVara', 'cesto', 'mochila', 'mochilaCacador', 'malaCouro', 'mochilaGrande', 'mochilaRelojoeiro', 'mochilaoSobrevivente']],
  ],
};

// em que linha da aba Armas está o que se segura; de mãos vazias, na espada
export const estiloNoLivro = (i) => GRUPOS.Armas.find(([, ids]) => ids.includes(i))?.[0] ?? 'Espada';

export const tudoDaAba = (aba) => GRUPOS[aba].flatMap(([, ids]) => ids);

// [[título, ids]] só com o que a aba tem; o que não está em grupo nenhum não some: vai para o fim
export function agrupar(aba, lista) {
  const grupos = (GRUPOS[aba] ?? []).map(([t, ids]) => [t, ids.filter((i) => lista.includes(i))]);
  const soltos = lista.filter((i) => !grupos.some(([, ids]) => ids.includes(i)));
  return [...grupos, ['Outros', soltos]].filter(([, ids]) => ids.length);
}
