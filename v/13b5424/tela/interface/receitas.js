// Como as abas do livro se dividem: cada grupo vira uma linha da página, na ordem daqui (fase do jogo ou uso).
// A aba diz o que entra (`ABAS`, em livro.js); o grupo só diz em que linha cada coisa fica.
import { ARMAS_POR_FASE, ARMAS_DE_PEDREGULHO } from '../../nucleo/dados/itens/armas.js';

export const ARMAS_DA_FORJA = ['clavaOsso', 'adagaFerro', 'espadaFerro', 'marretaFerro', 'lancaFerro', 'laminaPrata', 'laminaCristal', 'besta'];

export const GRUPOS = {
  Ferramentas: [
    ['Do começo', ['machadoPedregulho', 'picaretaPedregulho', 'machado', 'picareta', 'tocha', 'poteVagalume']],
    ['Da forja', ['machadoFerro', 'picaretaFerro', 'lanterna']],
    ['Munição', ['flecha']],
  ],
  Armas: [
    ['Pedregulho', [...ARMAS_DE_PEDREGULHO, 'espadaMadeira']],
    ['Sílex', ARMAS_POR_FASE[0]],
    ['Reforçadas', ARMAS_POR_FASE[1]],
    ['Do avesso', ARMAS_POR_FASE[2]],
    ['Da forja', ARMAS_DA_FORJA],
    ['De jogar', ['flecha', 'frasco']],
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
    ['Defesa', ['cerca', 'portao', 'muroPedra', 'portaoReforcado', 'armadilha', 'estaca']],
    ['Aviso e enfeite', ['placa', 'tapete', 'vaso', 'estandarte', 'mesa', 'cadeira', 'estante']],
  ],
  Chão: [['Ponte e piso', ['chaoGraveto', 'chaoTabua', 'chaoPedra']]],
  Oficina: [
    ['Onde fazer', ['bancada', 'fornalha', 'bigorna', 'mesaImbuir', 'caldeirao', 'varal', 'horta']],
    ['Cavar sozinho', ['minerador', 'mineradorPedra', 'mineradorFerro']],
    ['Materiais', ['corda', 'tecido', 'carvao', 'ferro', 'prata']],
  ],
  Comida: [
    ['Achada', ['fruta', 'cogumelo', 'carne', 'peixe', 'tentaculo', 'abobora', 'mel', 'enlatado']],
    ['Assada', ['frutaAssada', 'cogumeloAssado', 'carneAssada', 'peixeAssado', 'tentaculoAssado']],
    ['Cozida', ['ensopado', 'sopaCogumelo', 'tortaAbobora', 'doceMel', 'carneSeca']],
  ],
  'Cura e roupa': [
    ['Cura', ['curativo', 'kitMedico']],
    ['Cabeça', ['gorro', 'capuzPele', 'elmoCasco', 'elmoFerro']],
    ['Corpo', ['colete', 'capaPele', 'couraca', 'armadura', 'armaduraFerro']],
    ['Pés', ['botas', 'nadadeiras', 'botasFerro']],
    ['Costas', ['mochila', 'mochilaGrande']],
  ],
};

export const tudoDaAba = (aba) => GRUPOS[aba].flatMap(([, ids]) => ids);

// [[título, ids]] só com o que a aba tem; o que não está em grupo nenhum não some: vai para o fim
export function agrupar(aba, lista) {
  const grupos = (GRUPOS[aba] ?? []).map(([t, ids]) => [t, ids.filter((i) => lista.includes(i))]);
  const soltos = lista.filter((i) => !grupos.some(([, ids]) => ids.includes(i)));
  return [...grupos, ['Outros', soltos]].filter(([, ids]) => ids.length);
}
