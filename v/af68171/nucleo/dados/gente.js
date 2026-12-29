// Os tipos de gente: quem cada um é por fora e como luta. Só dados, e separados do que a pessoa quer (dados/intencoes.js), do que diz
// (dados/conversas.js) e de quem ela gosta (nucleo/amizade.js). Morador, guarda ou disfarce usa estes mesmos tipos.
//
//   nome       como a janela da conversa o chama; `chama` é o mesmo no meio de uma frase
//   jeito      o que faz ao cruzar com alguém quando não quer nada: 'manso' para ao lado, 'arisco' observa e se assusta, 'assalta' ameaça
//   dia, peso  desde que dia aparece no caminho, e com que frequência diante dos outros
//   vida, armas, fortes   `fortes` são as armas de depois do dia ARMA_FORTE
//   segura     o que se vê na mão no lugar da arma (`arma.<nome>` nos desenhos)
//   escala     tamanho do boneco
//   laco       quantos pontos de amizade pede
//   esperto    quanto tira da chance de um blefe
//   luta       `tempo` multiplica o preparo do golpe e a espera entre um e outro, `forca` multiplica o dano, e `estilo` é o dele:
//              'sequencia' (dois golpes seguidos), 'roda' (o terceiro golpe pega em toda a volta), 'recua' (bate e se afasta) e
//              'magia' (de longe, estoura no chão onde o alvo estava; `magia` diz o dano, o raio, até onde vai e de que perto foge)
export const ARMA_FORTE = 4;
export const TIPOS = {
  amigo: { nome: 'Viajante', chama: 'viajante', jeito: 'manso', dia: 1, peso: 28, vida: 80, laco: 3, armas: ['espadaMadeira', 'lanca'] },
  desconfiado: {
    nome: 'Viajante desconfiado', chama: 'viajante', jeito: 'arisco', dia: 2, peso: 16, vida: 70, laco: 3,
    armas: ['lanca', 'adagaSilex'], fortes: ['espadaPedra', 'machadoSilex', 'lancaPedra'],
  },
  bandido: {
    nome: 'Bandido', chama: 'bandido', jeito: 'assalta', dia: 2, peso: 14, vida: 70, laco: 6,
    armas: ['adagaSilex', 'espadaMadeira', 'lanca'], fortes: ['espadaPedra', 'machadoSilex', 'lancaPedra'],
  },
  guerreiro: {
    nome: 'Guerreiro', chama: 'guerreiro', jeito: 'manso', dia: 2, peso: 13, vida: 95, laco: 4, escala: 1.06,
    armas: ['espadaMadeira', 'espadaSilex'], fortes: ['espadaPedra'], luta: { estilo: 'sequencia', tempo: 1.1, forca: 0.85 },
  },
  anao: {
    nome: 'Anão', chama: 'anão', jeito: 'manso', dia: 2, peso: 12, vida: 105, laco: 4, escala: 0.8, esperto: 0.05,
    armas: ['machado'], fortes: ['machadoSilex'], luta: { estilo: 'roda', tempo: 1.35, forca: 1.2 },
  },
  mago: {
    nome: 'Mago', chama: 'mago', jeito: 'manso', dia: 3, peso: 8, vida: 60, laco: 5, esperto: 0.15,
    armas: ['lanca'], segura: 'cajado', luta: { estilo: 'magia', tempo: 1.5, forca: 1, magia: { dano: 26, raio: 1.5, longe: 7, perto: 3.2 } },
  },
  faquista: {
    nome: 'Faquista', chama: 'faquista', jeito: 'assalta', dia: 3, peso: 5, vida: 55, laco: 6, escala: 0.94, esperto: 0.05,
    armas: ['adagaSilex'], fortes: ['adagaPedra'], luta: { estilo: 'recua', tempo: 0.8, forca: 1.1 },
  },
  capanga: {
    nome: 'Capanga', chama: 'capanga', jeito: 'assalta', dia: 4, peso: 4, vida: 120, laco: 6, escala: 1.18, esperto: -0.15,
    armas: ['clavaOsso'], fortes: ['clavaOsso', 'machadoSilex'], luta: { tempo: 1.6, forca: 1.35 },
  },
};
export const armasDe = (tipo) => [...TIPOS[tipo].armas, ...(TIPOS[tipo].fortes ?? [])];
