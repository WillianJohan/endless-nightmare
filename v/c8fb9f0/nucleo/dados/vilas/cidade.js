// A cidade: muro com portão, ruas, praça e quarteirões. Maior e bem mais rara que a vila tribal, e longe do começo. A ficha é
// montada pelo traçado 'ruas' (../../vilas/ruas.js); as peças só dela são as de dados/pecas/cidade.js.
import { FALAS_CIDADE } from './falasDaCidade.js';

export const CIDADE = {
  id: 'cidade',
  tipo: 'cidade',
  titulo: 'Cidade',
  historia: 'Muro de pedra, ruas calçadas e luz em cada esquina. Gente que aprendeu a viver sem medo do escuro.',
  // [nome, frase]
  nomes: [
    ['Porto do Carretel', 'Dizem que aqui nenhum fio se perde. Só as pessoas, quando entram na taverna.'],
    ['São Botão das Luzes', 'Acenderam a primeira lamparina numa noite ruim e nunca mais apagaram.'],
    ['Vila-Grande do Alinhavo', 'Começou com três casas costuradas juntas. Depois ninguém quis mais ir embora.'],
    ['Cidade da Agulha', 'As torres são finas e os guardas dormem pouco.'],
    ['Feira dos Sete Remendos', 'Tudo se vende, tudo se troca, e quase tudo já foi de outra pessoa.'],
    ['Muralha do Dedal', 'Pequena vista de longe. De perto, não passa nem um susto.'],
    ['Retrós de Pedra', 'As ruas dão voltas como linha no carretel, mas sempre chegam na praça.'],
    ['Lampião Velho', 'O nome é de um guarda que ficou a noite inteira de pé. Ainda há quem jure que ele está lá.'],
  ],
  tracado: 'ruas',
  raio: [32, 37],
  quadro: 'quadroAvisos',
  desde: 2,
  // `folga`: o mínimo entre o muro dela e a cerca de outra vila
  onde: { prefixo: 'cidade', sal: 3600, quadra: 896, chance: 0.75, longe: 400, tentativas: 24, molhado: 6, folga: 24 },
  forma: { meio: [0.68, 0.93], corte: [0.68, 0.96] }, // meia largura e meio fundo (em raios) e quanto os cantos são cortados
  praca: [6, 7], // meio lado
  quarteirao: [7, 9], // da beira da praça até a segunda rua
  centro: ['fonteCidade', 'pocoCidade'],
  bancas: [2, 4],
  entorno: { cerca: 'muroCidade', torre: 'torreCidade', portao: 'portaoCidade', entradas: [2, 4] },
  luz: { peca: 'luzRua', espaco: 8 },
  chao: 'calcada',
  flores: 'flor',
  saque: 'vilaTribal', // o que há nos poucos baús
  estilos: {
    reboco: { parede: 'paredeReboco', porta: 'portaReboco', janela: 'janelaReboco', janelas: 0.28 },
    pedra: { parede: 'paredePedra', porta: 'portaPedra', janela: 'janelaPedra', janelas: 0.18 },
  },
  telhados: ['telhadoTelha', 'telhadoTelha', 'telhadoArdosia', 'telhadoMusgo'], // o das moradias, sorteado
  cama: 'cama',
  bau: 'bau',
  casas: {
    quantas: [22, 32],
    moldes: [{ w: 3, h: 3 }, { w: 4, h: 3 }, { w: 3, h: 4 }, { w: 4, h: 4 }, { w: 5, h: 3 }, { w: 5, h: 4 }],
    enfeites: ['tapete', 'vaso', 'cadeira', 'mesa', 'estante', 'barril'],
    bau: 0.3, // chance de a casa ter baú
  },
  // Os prédios com função. `moveis`: [coluna, fileira, peça], contadas de dentro, do fundo (0) para a porta; a coluna da porta,
  // ((w - 1) >> 1), fica livre. `trabalho`: onde fica quem trabalha ali, e a peça (índice em `moveis`) que usa. `junto`: o que vai
  // para perto dele. Eles entram antes das casas, o mais perto possível da praça (`perto: 'portao'`: perto de um portão)
  predios: [
    {
      papel: 'taverna', w: 7, h: 6, estilo: 'reboco', teto: 'telhadoTelha', placa: 'placaTaverna',
      moveis: [
        [0, 0, 'cama'], [2, 0, 'cama'], [4, 0, 'cama'], [6, 0, 'cama'],
        [0, 3, 'balcao'], [0, 5, 'barril'], [6, 5, 'barril'], [6, 3, 'barril'],
        [1, 4, 'mesa'], [2, 4, 'cadeira'], [5, 4, 'mesa'], [4, 4, 'cadeira'],
      ],
      trabalho: { i: 1, j: 3, movel: 4 },
    },
    {
      papel: 'mercado', w: 6, h: 4, estilo: 'reboco', teto: 'telhadoMusgo', placa: 'placaMercado',
      moveis: [[1, 1, 'balcao'], [2, 1, 'balcao'], [3, 1, 'balcao'], [0, 0, 'estante'], [5, 0, 'estante'], [5, 3, 'barril'], [5, 2, 'barril'], [0, 3, 'vaso']],
      trabalho: { i: 2, j: 0, movel: 1 },
    },
    {
      papel: 'ferraria', w: 5, h: 4, estilo: 'pedra', teto: 'telhadoArdosia', placa: 'placaFerraria',
      moveis: [[3, 1, 'bigorna'], [0, 0, 'fornalha'], [4, 0, 'armeiro'], [4, 3, 'barril'], [0, 3, 'mesa']],
      trabalho: { i: 2, j: 1, movel: 0 },
    },
    {
      papel: 'guarda', w: 4, h: 4, estilo: 'pedra', teto: 'telhadoArdosia', placa: 'placaGuarda', perto: 'portao',
      moveis: [[0, 0, 'cama'], [3, 0, 'cama'], [2, 0, 'armeiro'], [3, 3, 'mesa'], [0, 3, 'barril']],
      trabalho: { i: 1, j: 2, movel: 2 },
    },
  ],
  // o que enche os cantos entre as casas
  quintais: {
    quantos: [6, 11],
    lista: [
      { trabalho: 'horta', pecas: [[0, 0, 'horta']] },
      { pecas: [[0, 0, 'barril'], [1, 0, 'barril']] },
      { pecas: [[0, 0, 'vaso']] },
      { pecas: [[0, 0, 'estandarte']] },
      { trabalho: 'varal', pecas: [[0, 0, 'varal']] },
    ],
  },
  // Quem mora aqui: os campos da vila tribal, vividos do jeito da cidade (../../vilas/cidadaos.js). Quem tem ofício (oficios.js) sai dos
  // `trabalhos` da planta, além destes `moradores`; há um guarda em cada posto de portão, e mais `guardas.quantos` na ronda
  povo: {
    jeito: 'cidade',
    // em blocos: existe quem está a menos de `entra` de alguém e some quem passa de `sai`; na rua, ninguém brota a menos de `vista`
    alcance: { entra: 28, sai: 34, vista: 20 },
    moradores: { quantos: [9, 13], livres: 3, armados: 0.25, tipos: [['amigo', 7], ['desconfiado', 2], ['anao', 2], ['mago', 1]] },
    guardas: { quantos: 2, tipos: [['guerreiro', 1]] },
    lojas: { horta: 'horta', varal: 'varal', poco: 'cidadao', geral: 'cidadao', guarda: 'guardaCidade' },
    aceita: { nivel: 1, itens: [['tora', 6], ['pedra', 12], ['couro', 3], ['ferro', 1]] },
    recompensa: { nivel: 2, itens: [['curativo', 3]] },
    falas: FALAS_CIDADE,
  },
};
