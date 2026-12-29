// Os viajantes: quem se acha no caminho. Tempo em segundos, distância em blocos.
// O humor é quem a pessoa é (aparência, arma, jeito de falar) e nunca muda. Se ela gosta de alguém é outra coisa: a amizade
// (nucleo/amizade.js), guardada por pessoa em `amigos`.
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
  ameaca: 5, // o bandido ameaça e chega perto, encarando, antes de partir para cima: é a hora de falar com ele
  encosta: 2, // até onde ele chega enquanto ameaça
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
// Como nasce a amizade: cada coisa vale tantos pontos, e cada um pede tantos. Conversa só conta de novo depois de `espera`
export const LACO = { comida: 3, troca: 3, conversa: 1, espera: 20, precisa: { amigo: 3, desconfiado: 3, bandido: 6 } };
export const AMIZADE = {
  bravo: 90, // por quanto tempo fica bravo com o amigo que bateu nele
  paciencia: 3, // na terceira pancada do amigo, enquanto ainda está bravo, parte para cima
  tregua: { conversa: 10, comida: 20 }, // quanto o bandido espera, ouvindo ou de boca cheia, antes de voltar à ameaça
  sossego: 120, // depois de uma briga, o bandido que é amigo de alguém não procura outra
  fica: [180, 360], // quanto passa por perto antes de ir cuidar da vida
  volta: [240, 600], // e quanto demora para reaparecer
  tratar: 600, // o que caiu some por mais tempo
  perto: 2, // no máximo tantos amigos soltos reaparecem por grupo
  // solto: o que faz, com que peso, e por quanto tempo no máximo
  faz: { passear: [4, 12], catar: [3, 20], cacar: [2, 15], descansar: [2, 14] },
  anda: 14, // até onde se afasta do lugar que escolheu
  procura: 12, // até onde acha o que catar e caçar
  paradinha: 6, // quanto para quando um amigo chega perto
};
export const FALAS = {
  // para quem ainda não é amigo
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
  bandido: ['Fala logo, que a minha paciência é curta.', 'Tem comida aí? Então eu tô ouvindo.', 'Você tem coragem. Ou não tem juízo.'],
  ameaca: ['Larga a bolsa ou apanha!', 'Esse caminho tem pedágio.', 'Péssimo dia pra passar aqui.', 'Vou ficar com as suas coisas.'],
  revide: ['Chega! Agora você vai ver.', 'Eu avisei. Sai de perto!'],
};
// Para quem é amigo, cada um continua falando do jeito dele. `{nome}` é o amigo
export const FALAS_DE_AMIGO = {
  // solto, por perto
  amigo: {
    solto: ['Bom te ver, {nome}! Senta um pouco.', 'Catei umas coisas por aí. Quer trocar?', 'Se o lobo só rosna, ainda dá tempo de sair.', 'Hoje o dia está bom pra andar.'],
    junto: ['Vamos. Eu cuido das suas costas.', 'Quando escurecer, fico perto do fogo.', 'Não ando muito longe de você.'],
    virou: ['Agora somos amigos, {nome}. Pra sempre!'],
    reviu: ['{nome}! Que bom te achar de novo.', 'Olha só quem está aqui: {nome}!'],
    bravo: ['Isso doeu, {nome}! Me dá um tempo.', 'Ai! Olha onde bate!'],
    partiu: ['Vou cuidar da vida, mas eu volto.', 'A gente se vê por aí, amigo.'],
  },
  desconfiado: {
    solto: ['Ah, é você. Pode chegar.', 'Durmo com um olho aberto. Você devia também.', 'De você eu não desconfio. Do resto, sim.'],
    junto: ['Vai na frente. Eu olho para trás.', 'Tem alguém ali? Não? Então tá.', 'Fico por perto. Não conta pra ninguém.'],
    virou: ['Tá bom, {nome}. Em você eu confio.'],
    reviu: ['Quem vem lá? Ah, {nome}.', 'Reconheci o seu passo, {nome}.'],
    bravo: ['Eu sabia que não devia confiar... Sai, {nome}.', 'Bateu por quê?!'],
    partiu: ['Vou indo. Não me siga.', 'Preciso ficar um pouco sozinho. Depois eu apareço.'],
  },
  bandido: {
    solto: ['Relaxa, {nome}. De você eu não roubo.', 'Tô de olho num otário ali adiante. Você não viu nada.', 'Se o guarda perguntar, eu tava com você.', 'Bolsa bonita. Calma, tô brincando.'],
    junto: ['Aponta quem é que eu resolvo.', 'O que cair no chão a gente racha.', 'Anda logo, antes que eu mude de ideia.'],
    virou: ['Tá certo, {nome}. Mexeu com você, mexeu comigo.'],
    reviu: ['Passa a bolsa! ...Ah, é você, {nome}.', 'E aí, {nome}. Não me viu, hein?'],
    bravo: ['Perdeu o juízo, {nome}?! Some da minha frente.', 'Se fosse outro, já estava no chão.'],
    partiu: ['Tenho um serviço pra fazer. Depois eu volto.', 'Fui. Se perguntarem, não me conhece.'],
  },
};

// As mesmas contas no núcleo e na tela, sobre o retrato público (`viajantePublico`).
export const amigoDe = (o, id) => o.amigos.includes(id);
// aceita ouvir esta pessoa? Quem está bravo só ouve o amigo
export const escuta = (o, id) => !!o.ouve && (!o.dono || o.dono === id) && (!o.bravo.includes(id) || amigoDe(o, id));
// o que ele tem para dizer a esta pessoa
export function falasPara(o, id) {
  if (!amigoDe(o, id)) return FALAS[o.humor];
  const f = FALAS_DE_AMIGO[o.humor];
  return o.bravo.includes(id) ? f.bravo : o.dono === id ? f.junto : f.solto;
}
export const comNome = (fala, nome) => fala.replaceAll('{nome}', nome);
