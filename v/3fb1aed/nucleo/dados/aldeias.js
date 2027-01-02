// A vida na vila de duendes e o que se negocia lá. Distâncias em blocos, tempo em segundos. A vila em si (planta, nome, lugar) é
// a ficha vilas/duendes.js.
export const ALDEIA = {
  tipo: 'vilaDuendes',
  perto: 30, // a quantos blocos da cerca alguém faz os moradores aparecerem
  folga: 20, // e quanto mais longe eles somem
  moradores: [4, 8], // um por casa e mais um, dentro disto
  roupas: [null, 'duendeAzul', 'duendeAmarelo', 'duendeRoxo'], // o desenho de cada um; null é o duende de sempre
  anda: 0.4, // parte da velocidade de fuga
  para: [3, 8], // quanto fica num lugar
  foge: 5, // de quem quebrou a trégua, sem o que roubar
  prosa: {
    perto: 2.2,
    cada: [9, 20],
    responde: 1.8,
    escambo: 0.4, // chance de a conversa virar troca
    falas: [
      ['Viu o meu gorro novo?', 'Era meu até ontem.'],
      ['Essa colher é uma beleza.', 'Tenho mais trezentas.'],
      ['Hoje não roubei ninguém.', 'Tá doente?'],
      ['A sopa tá no fogo.', 'De quem é a panela?'],
      ['Achei uma meia!', 'Achou onde, no pé de quem?'],
      ['Lá fora tá um perigo.', 'Por isso eu só saio pra trabalhar.'],
      ['Quero férias.', 'Leva umas do vizinho.'],
      ['Sonhei que devolvia tudo.', 'Credo. Bate na madeira.'],
    ],
    trocas: [
      ['Um botão', 'uma rolha'],
      ['Meia sem par', 'colher torta'],
      ['Chave de ninguém', 'pente sem dente'],
      ['Um dedal', 'três tampinhas'],
      ['Fivela', 'meio biscoito'],
      ['Rolha da sorte', 'o seu gorro'],
    ],
    fecho: ['Fechado!', 'Negócio dos bons.', 'Sem devolução!', 'Aceito, mas reclamando.'],
  },
};

// A feirinha. `item`: [i, mínimo, máximo]. Paga-se e recebe-se em item ou em metros de fio
export const FEIRA = {
  ofertas: [2, 4], // por banca, por dia
  emFio: 0.5, // chance de a venda ser em fio (a compra é sempre)
  vende: 25, // quanto pedem por uma oferta
  compra: 15, // e quanto pagam, por `aCompra` vezes o que venderiam nela
  // chance por dia de alguma banca pôr à venda o que roubaram de quem está comprando, e o que ela pede por isso
  resgate: { chance: 0.5, pede: [{ i: 'fruta', n: 6 }, { i: 'capim', n: 8 }, { i: 'cogumelo', n: 5 }, { fio: 15 }] },
  bancas: [
    { tema: 'remendos', tem: [['tecido', 1, 3], ['corda', 1, 3], ['curativo', 1, 2], ['pena', 2, 4]] },
    { tema: 'quitutes', tem: [['frutaAssada', 2, 4], ['mel', 1, 2], ['enlatado', 1, 2], ['cogumelo', 3, 6]] },
    { tema: 'achados', tem: [['sucata', 2, 5], ['flecha', 4, 10], ['ferro', 1, 2], ['cristal', 1, 1], ['navalha', 1, 1]] },
    { tema: 'quinquilharias', tem: [['vagalume', 1, 3], ['osso', 2, 4], ['argila', 3, 6], ['resina', 2, 4]] },
  ],
  // o que os duendes pedem em troca: coisa que se cata
  querem: [['fruta', 3, 8], ['capim', 4, 10], ['graveto', 4, 10], ['pedra', 4, 8], ['cogumelo', 2, 5]],
  aCompra: 2, // quantas vezes a quantidade de uma venda é preciso dar quando são eles que compram
  vezes: { venda: 2, compra: 1, troca: 2 }, // quantas vezes por dia cada oferta se fecha, somando todo mundo
  // o que se dá para fazer as pazes: um destes
  pazes: [{ fio: 25 }, { i: 'fruta', n: 10 }, { i: 'cogumelo', n: 8 }, { i: 'graveto', n: 20 }],
  // o que diz quem atende
  falas: {
    chega: [
      'Pode olhar. Com os olhos, que as mãos são minhas.',
      'Tudo achado honestamente, no bolso de alguém.',
      'Promoção: leve um e finja que não viu os outros.',
      'Dinheiro? Que é isso, é de comer?',
      'Garantia de um dia. O dia foi ontem.',
      'Aqui ninguém rouba. É a nossa folga.',
    ],
    seu: [
      'Isto? Achei por aí. Tem até o seu cheiro.',
      'Era seu? Que coincidência! Agora é meu, mas eu vendo.',
      'Peça rara. O dono anterior era muito distraído.',
    ],
    venda: ['Vendido! Não aceito devolução nem polícia.', 'Ótima escolha. A única, aliás.', 'Leva logo, antes que eu sinta saudade.'],
    compra: ['Fechado! Vou dizer que fui eu que achei.', 'Que beleza. Já sei em quem vou empurrar isto.', 'Compro! Nem pergunto de onde veio.'],
    troca: ['Troca justa: eu ganhei.', 'Fechado! Cuspe na mão é opcional.', 'Negócio feito. Sem choro.'],
    resgate: ['De volta ao dono! Eu sou um santo.', 'Cuide melhor desta vez. Ou não, que eu agradeço.', 'Viu? Eu só estava guardando para você.'],
    acabou: ['Esse já foi. Piscou, perdeu.', 'Acabou! Amanhã eu acho mais.'],
    devendo: ['Você bateu num dos nossos! Pague, ou segure a bolsa.', 'Com galo na cabeça ninguém faz negócio. Pague primeiro.'],
    pazes: ['Está perdoado. O galo já até baixou.', 'Paz! Mãos no bolso. No nosso, prometo.'],
  },
};
