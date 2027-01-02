// O que sai de cada recipiente. `n` é quantos sorteios [mín, máx]; cada linha é [peso, item, mín, máx].
// `sempre` sai sem sorteio; `raro` é [chance, lista] de um extra; `mais` é [item, mín, máx], sorteado por último para não mudar o resto.
export const SAQUES = {
  // os baús das cabanas: pouca coisa, do dia a dia
  vilaTribal: {
    n: [1, 3],
    itens: [
      [30, 'fruta', 1, 3],
      [20, 'graveto', 2, 6],
      [20, 'capim', 2, 6],
      [10, 'corda', 1, 2],
      [10, 'curativo', 1, 1],
      [10, 'semente', 1, 2],
    ],
  },
  comum: {
    n: [1, 3],
    itens: [
      [30, 'corda', 1, 3],
      [25, 'fruta', 2, 4],
      [20, 'graveto', 3, 8],
      [15, 'sucata', 1, 2],
      [10, 'curativo', 1, 1],
      [10, 'flecha', 3, 8],
    ],
    raro: [0.1, ['tecido', 'ferro', 'carvao', 'mochila', 'semente']],
  },
  casa: {
    n: [2, 3],
    itens: [
      [40, 'enlatado', 1, 3],
      [25, 'tecido', 1, 3],
      [20, 'sucata', 2, 4],
      [10, 'curativo', 1, 2],
    ],
    raro: [0.08, ['cristal', 'prata', 'ferro', 'mochila']],
  },
  farmacia: {
    n: [2, 3],
    itens: [
      [50, 'curativo', 1, 3],
      [20, 'kitMedico', 1, 1],
      [30, 'tecido', 1, 2],
    ],
  },
  oficina: {
    n: [2, 3],
    itens: [
      [40, 'sucata', 2, 5],
      [15, 'ferro', 1, 2],
      [20, 'corda', 2, 4],
      [10, 'machado', 1, 1],
      [10, 'carvao', 1, 3],
      [10, 'minerioFerro', 1, 3],
    ],
  },
  mercado: {
    n: [2, 3],
    itens: [
      [60, 'enlatado', 2, 4],
      [20, 'sucata', 1, 3],
      [5, 'mochila', 1, 1],
      [15, 'tecido', 1, 2],
    ],
  },
  pedreira: {
    n: [2, 3],
    itens: [
      [35, 'minerioFerro', 2, 5],
      [30, 'carvao', 2, 5],
      [25, 'sucata', 1, 3],
      [10, 'ferro', 1, 1],
    ],
  },
  cova: {
    n: [1, 2],
    itens: [
      [35, 'osso', 1, 3],
      [30, 'tecido', 1, 2],
      [20, 'minerioPrata', 1, 2],
      [8, 'prata', 1, 1],
    ],
  },
  raro: {
    n: [2, 3],
    itens: [
      [25, 'ferro', 2, 4],
      [20, 'prata', 1, 2],
      [15, 'cristal', 1, 2],
      [20, 'minerioPrata', 2, 3],
      [20, 'peleGrossa', 1, 2],
    ],
    sempre: [['tecido', 2]],
  },
  caverna: {
    n: [3, 4],
    itens: [
      [25, 'ferro', 4, 8],
      [22, 'prata', 2, 5],
      [20, 'cristal', 3, 5],
      [15, 'kitMedico', 1, 2],
      [10, 'peleGrossa', 2, 3],
      [8, 'mochilaGrande', 1, 1],
    ],
    sempre: [['cristal', 2], ['coracao', 1]],
    mais: [['redstone', 1, 2]],
  },
  viagem: {
    n: [1, 2],
    itens: [
      [30, 'enlatado', 1, 2],
      [25, 'corda', 1, 3],
      [20, 'curativo', 1, 2],
      [15, 'tocha', 1, 1],
      [10, 'tecido', 1, 2],
    ],
    raro: [0.1, ['mochila', 'lanterna', 'ferro']],
  },
  // o que o duende tinha roubado de outra pessoa: raro (os quatro últimos) em 8 de cada 100
  duende: {
    n: [1, 1],
    itens: [
      [28, 'corda', 1, 3],
      [20, 'enlatado', 1, 2],
      [16, 'tecido', 1, 2],
      [14, 'flecha', 3, 6],
      [14, 'curativo', 1, 1],
      [3, 'ferro', 1, 1],
      [2, 'cristal', 1, 1],
      [2, 'prata', 1, 1],
      [1, 'mochila', 1, 1],
    ],
  },
  inicio: {
    n: [0, 0],
    itens: [],
    sempre: [
      ['machado', 1, 30],
      ['curativo', 2],
      ['enlatado', 2],
    ],
  },
};
