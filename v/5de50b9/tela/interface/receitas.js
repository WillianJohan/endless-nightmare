// Como as abas do livro se dividem: cada grupo vira uma linha da página, na ordem daqui (fase do jogo ou uso).
// A aba diz o que entra (`ABAS`, em livro.js); o grupo só diz em que linha cada coisa fica.
import { ARMAS_POR_ESTILO } from '../../nucleo/dados/itens/armas.js';

export const GRUPOS = {
  Ferramentas: [
    ['Do começo', ['machadoPedregulho', 'picaretaPedregulho', 'machado', 'picareta', 'tocha', 'poteVagalume']],
    ['Da forja', ['machadoFerro', 'picaretaFerro', 'lanterna', 'kitDescida']],
    ['Munição', ['flecha']],
  ],
  Armas: [
    // uma linha por estilo, da mais fraca à mais forte
    ['Para a luta', ['frasco', 'poteFogo', 'bombaEsporo', 'rede', 'corneta', 'tonico', 'flecha']],
    ['Espada', ARMAS_POR_ESTILO.espada],
    ['Adaga', ARMAS_POR_ESTILO.adaga],
    ['Manopla', ARMAS_POR_ESTILO.manopla],
    ['Machado', ARMAS_POR_ESTILO.machado],
    ['Foice', ARMAS_POR_ESTILO.foice],
    ['Lança', ARMAS_POR_ESTILO.lanca],
    ['Arco', ARMAS_POR_ESTILO.arco],
    ['Bumerangue', ARMAS_POR_ESTILO.bumerangue],
  ],
  Luz: [
    ['De queimar', ['fogueira', 'fogueiraPedra', 'fogueiraGigante', 'lampiao']],
    ['Não apaga', ['posteCristal', 'farol']],
  ],
  Casa: [
    ['De madeira', ['paredeMadeira', 'portaMadeira', 'janelaMadeira', 'telhadoMadeira']],
    ['De pedra', ['paredePedra', 'portaPedra', 'janelaPedra', 'telhadoPedra']],
    ['Dentro', ['escada', 'cama']],
  ],
  Base: [
    ['Morar', ['barraca', 'casa', 'casaPedra', 'bau', 'bauGrande']],
    ['Defesa', ['cerca', 'portao', 'muroPedra', 'portaoReforcado', 'armadilha', 'estaca', 'golem']],
    ['Fazenda', ['trigal', 'cocho', 'galinheiro']],
    ['Aviso e enfeite', ['placa', 'tapete', 'tapeteLa', 'vaso', 'estandarte', 'mesa', 'cadeira', 'poltrona', 'estante']],
  ],
  Chão: [['Ponte e piso', ['chaoGraveto', 'chaoTabua', 'chaoPedra']]],
  Oficina: [
    ['Onde fazer', ['bancada', 'fornalha', 'bigorna', 'mesaImbuir', 'caldeirao', 'varal', 'horta']],
    ['Cavar sozinho', ['minerador', 'mineradorPedra', 'mineradorFerro']],
    ['Descer', ['descida']],
    ['Circuito', ['fio', 'alavanca', 'placaPisar', 'sensorSol', 'luzRedstone']],
    ['Materiais', ['corda', 'tecido', 'carvao', 'ferro', 'prata']],
  ],
  Comida: [
    ['Achada', ['fruta', 'cogumelo', 'carne', 'peixe', 'tentaculo', 'abobora', 'mel', 'enlatado', 'leite', 'ovo', 'trigo']],
    ['Assada', ['frutaAssada', 'cogumeloAssado', 'carneAssada', 'peixeAssado', 'tentaculoAssado', 'ovoFrito']],
    ['Cozida', ['ensopado', 'sopaCogumelo', 'tortaAbobora', 'doceMel', 'carneSeca', 'pao', 'queijo', 'bolo']],
  ],
  'Cura e roupa': [
    ['Cura', ['curativo', 'kitMedico', 'tonico']],
    ['Cabeça', ['gorro', 'capuzPele', 'elmoCasco', 'elmoFerro']],
    ['Corpo', ['casacoLa', 'mantoPenas', 'colete', 'capaPele', 'couraca', 'armadura', 'armaduraFerro', 'armaduraPrata']],
    ['Pés', ['botas', 'nadadeiras', 'botasFerro']],
    ['Costas', ['mochila', 'mochilaGrande']],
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
