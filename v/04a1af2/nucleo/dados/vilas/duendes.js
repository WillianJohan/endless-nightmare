// A vila de duendes: casinhas tortas em volta de um monte de tralha, a feirinha no meio e lampiõezinhos. É montada pelo traçado
// 'clareira' (../../vilas/clareira.js); as peças só dela são as de dados/pecas/duendes.js, e quem mora nela, ../aldeias.js.
export const DUENDES = {
  id: 'duendes',
  tipo: 'vilaDuendes',
  titulo: 'Vila de duendes',
  historia: 'Casinhas tortas, cheiro de sopa e tralha dos outros por todo lado. Aqui dentro ninguém mete a mão na sua bolsa.',
  // [nome, frase]
  nomes: [
    ['Buraco da Meia Perdida', 'Toda meia que sumiu do seu pé está aqui, e nenhuma faz par.'],
    ['Toca do Botão Alheio', 'Juram que nunca roubaram nada. Só acharam antes de o dono perder.'],
    ['Feirinha do Dedo Leve', 'Pode deixar a bolsa aberta: hoje é feriado para as mãos.'],
    ['Cogumelândia do Sul', 'Ninguém sabe onde fica a do Norte. Levaram a placa.'],
    ['Vila do Achado Não É Roubado', 'O nome é comprido porque a consciência pesa.'],
    ['Cantinho da Colher Sumida', 'Três mil colheres e nem uma panela que preste.'],
    ['Arraial do Pé Ligeiro', 'Aqui se corre de manhã, para não perder o costume.'],
    ['Sossego dos Gorros', 'O prefeito é quem tiver o gorro mais alto. Há trapaça toda semana.'],
    ['Quintal do Troca-Troca', 'Você chega com um sapato e sai com um bule. É um bom negócio, dizem eles.'],
  ],
  tracado: 'clareira',
  raio: [12, 14],
  desde: 3,
  onde: { prefixo: 'duendes', sal: 3700, quadra: 704, chance: 0.55, longe: 215, tentativas: 20, molhado: 2, folga: 16 },
  praca: 5, // raio do terreiro da feira
  centro: 'monteTralha',
  banca: 'bancaDuende',
  bancas: [3, 4],
  casas: { quantas: [5, 7], tipos: ['casaCogumelo', 'casaCogumeloAzul', 'casaToco', 'casaRetalho'] },
  // o que enche os vãos
  tralhas: { quantas: [7, 12], lista: ['tralha', 'tralha', 'tralha', 'barril', 'vaso', 'cadeira', 'varal'] },
  luz: { peca: 'lanterninha', quantas: [5, 8] },
  cerquinha: { peca: 'cercaDuende', chance: 0.3 },
  entorno: { entradas: [2, 3] },
  chao: 'chaoBatido',
  remendos: ['retalho', 'linhaVermelha'], // no chão, aqui e ali
  flores: 'flor',
};
