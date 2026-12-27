// Os viajantes: quem se acha no caminho. Tempo em segundos, distância em blocos.
export const HUMORES = ['amigo', 'desconfiado', 'bandido'];
export const VIAJANTE = {
  raio: 0.3,
  // o primeiro encontro não vem antes de `nada`; depois, um a cada `cada` por grupo (gente a menos de `grupo` uma da outra)
  nada: 90,
  primeiro: [30, 90],
  cada: [180, 300],
  grupo: 60,
  perto: 2, // no máximo tantos sem dono perto do grupo
  nasce: [25, 35], // fora da vista
  some: 60, // quem fica mais longe que isto de todos deixa o mundo
  chances: { amigo: 0.45, desconfiado: 0.3, bandido: 0.25 },
  vida: { amigo: 80, desconfiado: 70, bandido: 70 },
  cura: 1, // por segundo, em paz
  vel: { passeio: 2.2, caca: 3.6, foge: 4.6, segue: 4.3, corre: 5.8 },
  conversa: 3, // até onde se fala com ele
  // o golpe avisa antes: segundos de preparo e de espera, e quanto do dano da arma vale
  golpe: {
    bandido: { prepara: 0.6, ritmo: 1.2, dano: 0.55 },
    aliado: { prepara: 0.3, ritmo: 0.8, dano: 0.7 },
  },
  ameaca: 1.5, // o bandido para e encara antes de partir para cima
  ve: 13, // o bandido
  desiste: 18,
  foge: { vida: 0.35, chance: 0.6 },
};
// a arma de cada um; o bandido e o desconfiado melhoram depois de `dia`
export const ARMAS_VIAJANTE = {
  amigo: ['espadaMadeira', 'lanca'],
  desconfiado: ['lanca', 'adagaSilex'],
  bandido: ['adagaSilex', 'espadaMadeira', 'lanca'],
  forte: { dia: 4, lista: ['espadaPedra', 'machadoSilex', 'lancaPedra'] },
};
// o que um amigo troca: `da` você entrega, `leva` você recebe
export const TROCAS = [
  { da: ['graveto', 10], leva: ['resina', 1] },
  { da: ['capim', 8], leva: ['fruta', 3] },
  { da: ['pedra', 6], leva: ['silex', 4] },
  { da: ['silex', 4], leva: ['flecha', 6] },
  { da: ['carne', 2], leva: ['carneAssada', 2] },
  { da: ['fruta', 6], leva: ['tocha', 1] },
  { da: ['resina', 2], leva: ['carneAssada', 1] },
  { da: ['couro', 1], leva: ['flecha', 8] },
  { da: ['tora', 3], leva: ['couro', 1] },
];
export const ESTOQUE = [1, 3];
export const OFERTAS = 3;
// o que o bandido deixa além da arma, e o que cai de um amigo
export const SAQUE = {
  bandido: [['carneAssada', 2], ['flecha', 8], ['resina', 2], ['couro', 1], ['fruta', 4], ['silex', 3]],
  outros: [['fruta', 2]],
};
export const FALAS = {
  amigo: [
    'Tocha na mão não segura os do avesso. Luz forte, sim: fogueira, lampião.',
    'Com a barriga quase cheia a ferida fecha sozinha. Coma antes de brigar.',
    'Bicho avisa antes de atacar. Espere o aviso e saia com o dash.',
    'Baú e bancada a até vinte passos servem: não precisa carregar tudo.',
    'Pedregulho, rocha e veio de ferro só saem com picareta.',
    'O fogo cozinha sozinho. Ponha a carne e vá cuidar de outra coisa.',
    'Perto do amanhecer o fogo fraco é o que eles esperam. Guarde lenha.',
    'Uma plaquinha na porta de casa já me salvou de me perder.',
  ],
  desconfiado: ['Fica aí. Não te conheço.', 'Se for dividir a comida, a gente conversa.', 'Já me enganaram neste caminho.'],
  aliado: ['Vamos. Eu cuido das suas costas.', 'Quando escurecer, fico perto do fogo.', 'Não ando muito longe de você.'],
  ameaca: ['Larga a bolsa ou apanha!', 'Esse caminho tem pedágio.', 'Péssimo dia pra passar aqui.', 'Vou ficar com as suas coisas.'],
  revide: ['Chega! Agora você vai ver.', 'Eu avisei. Sai de perto!'],
  partiu: ['Daqui eu sigo sozinho.', 'Boa noite, se der.', 'A gente se vê por aí.'],
};
