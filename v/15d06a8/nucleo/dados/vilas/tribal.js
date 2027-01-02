// A vila tribal: cabanas em volta de uma fogueira, com as coisas do dia a dia. Tudo aqui é dado: outra vila (cidade, duendes) é
// outra ficha, montada pelo mesmo montador (../../vilas/montar.js). As peças são as de dados/pecas/.
import { FALAS_TRIBAL } from './falas.js';

export const TRIBAL = {
  id: 'tribal',
  tipo: 'vilaTribal', // o nome do tipo de lugar, para o mapa e o diário
  titulo: 'Vila tribal',
  historia: 'Fogo que não apaga e cheiro de panela. Aqui a noite fica do lado de fora.',
  nomes: [
    'Aldeia do Fio Torto', 'Roda da Brasa', 'Vila Três Botões', 'Aldeia do Retalho', 'Clareira do Dedal', 'Vila da Linha Comprida',
    'Aldeia Pé de Carretel', 'Terreiro do Alfinete', 'Vila Ponto Cheio', 'Aldeia da Agulha Mansa',
  ],
  tracado: 'roda', // o jeito de espalhar (montar.js, TRACADOS)
  raio: [17, 19],
  quadro: 'quadroAvisos', // entra no fim da planta (../../vilas/montar.js)
  desde: 1, // versão da marca `vilas` do registro em que ela passou a existir (indice.js)
  // onde fica no mapa (vilas/onde.js): uma por quadra no máximo, longe do começo, e uma perto dele (`inicio`)
  onde: { prefixo: 'vila', sal: 3300, quadra: 448, chance: 0.65, longe: 260, tentativas: 12, molhado: 2, inicio: [66, 106], folga: 0 },
  centro: { fogo: 'fogueiraGigante', praca: 3.6, assentos: ['cadeira'], quantos: [2, 4] },
  casas: {
    quantas: [4, 7],
    distancia: [7, 11.5],
    moldes: [{ w: 3, h: 3 }, { w: 4, h: 3 }, { w: 3, h: 4 }, { w: 4, h: 4 }],
    parede: 'paredeMadeira',
    porta: 'portaMadeira',
    janela: 'janelaMadeira',
    teto: 'telhadoMadeira',
    janelas: 0.18, // chance de cada trecho de parede ser janela
    cama: 'cama',
    bau: 'bau',
    enfeites: ['tapete', 'vaso', 'cadeira', 'mesa', 'estante', 'tapete'],
  },
  // o que vai entre as cabanas: peças [dx, dz, tipo], cada uma no tamanho dela. `trabalho` é o ponto que um morador usa
  modulos: {
    horta: { trabalho: 'horta', pecas: [[0, 0, 'horta']] },
    oficina: { trabalho: 'oficina', pecas: [[0, 0, 'bancada'], [2, 0, 'estante']] },
    cozinha: { trabalho: 'cozinha', pecas: [[0, 0, 'caldeirao'], [1, 0, 'mesa'], [2, 0, 'cadeira']] },
    varal: { trabalho: 'varal', pecas: [[0, 0, 'varal']] },
    deposito: { trabalho: 'deposito', pecas: [[0, 0, 'bau'], [1, 0, 'vaso'], [0, 1, 'vaso']] },
    barraca: { pecas: [[0, 0, 'barraca']] },
    estandarte: { pecas: [[0, 0, 'estandarte']] },
    descanso: { pecas: [[0, 0, 'cadeira'], [1, 0, 'mesa'], [2, 0, 'cadeira']] },
    roca: { trabalho: 'horta', pecas: [[0, 0, 'horta'], [2, 0, 'horta']] },
  },
  sempre: ['horta', 'oficina', 'cozinha'],
  extras: { quantos: [3, 6], lista: ['varal', 'deposito', 'estandarte', 'descanso', 'roca', 'barraca', 'horta'] },
  lampiao: 'lampiao',
  lampioes: [1, 3], // além de um em cada entrada
  entorno: { cerca: 'cerca', portao: 'portao', entradas: [2, 3] },
  chao: 'chaoBatido',
  flores: 'flor',
  saque: 'vilaTribal', // o que há nos baús (dados/lugares/saque.js)
  // Quem mora aqui (../../vilas/moradores.js). Outra vila ganha o seu povo com este mesmo campo, sem código novo. `tipos` são os de
  // ../gente.js, com o peso de cada um; `livres` é quantas casas sobram para quem chega
  povo: {
    moradores: { quantos: [3, 5], livres: 1, armados: 0.4, tipos: [['amigo', 6], ['anao', 2], ['desconfiado', 1], ['mago', 1]] },
    guardas: { quantos: 2, tipos: [['guerreiro', 1]] },
    // que trocas faz quem trabalha em cada ponto (`loja`, nas TROCAS de ../viajantes.js); `geral` é de quem não tem ponto, `guarda` é a dele
    lojas: { horta: 'horta', oficina: 'oficina', cozinha: 'cozinha', varal: 'varal', deposito: 'geral', geral: 'geral', guarda: 'guarda' },
    // para acertar cada ponto de estrago: tantos metros de fio, ou tantos de uma destas coisas
    aceita: { fio: 20, itens: [['tora', 5], ['pedra', 10], ['couro', 2], ['carneAssada', 3]] },
    recompensa: { fio: 50, itens: [['curativo', 2]] }, // a quem cagueta um bandido
    falas: FALAS_TRIBAL,
  },
};
