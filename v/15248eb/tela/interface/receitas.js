// Como as abas do livro se dividem: cada grupo vira uma linha da página, na ordem daqui (fase do jogo ou uso).
// A aba diz o que entra (`ABAS`, em livro.js); o grupo só diz em que linha cada coisa fica.
import { ARMAS_POR_FASE } from '../../nucleo/dados/itens/armas.js';

export const ARMAS_DA_FORJA = ['clavaOsso', 'espadaFerro', 'lancaFerro', 'laminaPrata', 'laminaCristal', 'besta'];

export const GRUPOS = {
  Ferramentas: [
    ['Do começo', ['machado', 'tocha']],
    ['Da forja', ['machadoFerro', 'lanterna']],
    ['Munição', ['flecha']],
  ],
  Armas: [
    ['Madeira e sílex', ARMAS_POR_FASE[0]],
    ['Pedra e couro', ARMAS_POR_FASE[1]],
    ['Do avesso', ARMAS_POR_FASE[2]],
    ['Da forja', ARMAS_DA_FORJA],
    ['De jogar', ['flecha', 'frasco']],
  ],
  Luz: [
    ['De queimar', ['fogueira', 'fogueiraPedra', 'fogueiraGigante', 'lampiao']],
    ['Não apaga', ['posteCristal', 'farol']],
  ],
  Base: [
    ['Morar', ['barraca', 'casa', 'casaPedra', 'bau', 'bauGrande']],
    ['Defesa', ['cerca', 'portao', 'muroPedra', 'portaoReforcado', 'armadilha', 'estaca']],
    ['Enfeite', ['tapete', 'vaso', 'estandarte', 'mesa', 'cadeira', 'estante']],
  ],
  Oficina: [
    ['Onde fazer', ['bancada', 'fornalha', 'bigorna', 'caldeirao', 'varal', 'horta']],
    ['Materiais', ['corda', 'tecido', 'carvao', 'ferro', 'prata']],
  ],
  Comida: [
    ['Achada', ['fruta', 'cogumelo', 'carne', 'abobora', 'mel', 'enlatado']],
    ['Assada', ['frutaAssada', 'cogumeloAssado', 'carneAssada']],
    ['Cozida', ['ensopado', 'sopaCogumelo', 'tortaAbobora', 'doceMel', 'carneSeca']],
  ],
  'Cura e roupa': [
    ['Cura', ['curativo', 'kitMedico']],
    ['Corpo', ['colete', 'armadura', 'capaPele', 'armaduraFerro']],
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
