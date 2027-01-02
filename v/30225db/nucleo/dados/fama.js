// A fama: o que pensam de cada pessoa, de −100 a 100, igual em todo lugar. E as atitudes, que são o que mais mexe nela. As regras estão em
// ../fama.js e ../atitudes.js. Tempo em segundos, distância em blocos.
export const FAMA = {
  min: -100,
  max: 100,
  ve: 9, // de até onde se vê o que alguém fez
  avisa: 20, // quanto a testemunha corre até contar
  silencio: 25, // metros de fio para ela não contar
  volta: 2, // o que a fama ruim sobe por dia sem fazer mal
  ate: -20, // até onde ela sobe sozinha
  saudacoes: 3, // quantos cumprimentos por dia contam
  mal: { zombar: 1, ameacar: 4, roubar: 6, bater: 8, matar: 25 }, // o que se perde, se alguém contar
  bem: { cumprimentar: 1, entregar: 4, quitar: 2, levantar: 3, defender: 5, missao: 4 },
  perde: { prazo: 2, suja: 8 }, // sem ninguém precisar contar: missão largada ou vencida, e serviço sujo entregue
  pancadas: 3, // bater em quem estava em paz só vira assunto na terceira
  preco: 0.2, // a parte que o Querido paga a menos e o malquisto a mais, quando o preço é em fio
  blefe: 0.2, // o que o Temido ganha na chance de o blefe colar
  segue: 12, // de onde o guarda vai atrás do Temido
  vizinho: 200, // fama dividida por isto entra na chance de alguém querer morar
  bandidos: 0.15, // parte dos que pedem morada que é bandido, com a sala malvista
};
// da melhor para a pior; vale a primeira em que a fama cabe
export const FAIXAS = [
  { id: 'querido', de: 60, nome: 'Querido', diz: 'O que se compra com fio custa um quinto a menos, a taverna não cobra a cama, e quem você cumprimenta às vezes dá um presente.' },
  { id: 'bemVisto', de: 25, nome: 'Bem-visto', diz: 'Quem mora em vila guarda uma oferta a mais por dia para você, e mais gente quer morar na sua cidade.' },
  { id: 'desconhecido', de: -24, nome: 'Desconhecido', diz: 'Ninguém tem o que falar de você.' },
  { id: 'malvisto', de: -59, nome: 'Malvisto', diz: 'O que se compra com fio custa um quinto a mais, e menos gente quer morar na sua cidade.' },
  { id: 'temido', de: -100, nome: 'Temido', diz: 'Ameaça e blefe colam mais, e bandido comum desvia. Os guardas seguem você, a taverna não dá cama e tudo o que se compra com fio custa um quinto a mais.' },
];

export const ATITUDES = {
  cumprimentar: { nome: 'Cumprimentar', icone: 'acenar', diz: 'Um aceno. Faz bem à sua fama, até 3 vezes por dia.', conf: 1 },
  elogiar: { nome: 'Elogiar', icone: 'coracao', diz: 'Aproxima vocês, uma vez por dia.', conf: 3 },
  desculpar: { nome: 'Pedir desculpa', icone: 'desculpa', diz: 'Conserta um pouco do que você estragou. Com um presente no mesmo dia, vale o dobro.', conf: 5 },
  zombar: { nome: 'Zombar', icone: 'zombar', diz: 'Há quem ria, há quem chore, há quem parta para cima.', conf: -5 },
  ameacar: { nome: 'Ameaçar', icone: 'golpe', diz: 'Se colar, a pessoa entrega alguma coisa. Se não, foge ou briga.', conf: -15 },
  roubar: { nome: 'Roubar', icone: 'roubar', diz: 'Uma vez por dia com cada um.', conf: -25 },
};
export const ROUBO = { frente: 0.55, costas: 0.8, noite: 0.1, max: 0.95, leva: [1, 3] };
export const ZOMBA = { briga: 0.3, tapa: 3 }; // o tapa do morador valente
export const AMEACA_DE_PERTO = { chance: 0.25, fio: 20, guarda: 0.3 }; // de quem cede, a parte que dá fio, e quanto; e o que a chance cai com guarda
export const NA_ESTRADA = { bem: 3, mal: 5 }; // na conta de quem anda por aí (`lacos`), quanta confiança vale um ponto
// o que cada um leva no bolso
export const BOLSO = {
  amigo: ['fruta', 'graveto', 'capim'],
  desconfiado: ['flecha', 'couro', 'fruta'],
  bandido: ['flecha', 'silex', 'resina'],
  guerreiro: ['carneAssada', 'couro', 'silex'],
  anao: ['silex', 'carvao', 'pedra'],
  mago: ['cogumelo', 'resina', 'fruta'],
  faquista: ['silex', 'flecha', 'fruta'],
  capanga: ['carneAssada', 'couro', 'pedra'],
};

// ---- o que respondem, pelo que aconteceu (`r` do evento `atitude`)
export const RESPOSTAS = {
  acena: ['Opa! Bom te ver.', 'Olá, olá.', 'Boa caminhada para você.', 'Oi! Tudo aceso por aí?'],
  acenaFrio: ['Hum. Oi.', 'Sei quem você é.', 'Tá. Oi.'],
  presente: ['Leva isto. Você merece.', 'Guardei para você.', 'Para quem cuida da gente.'],
  gosta: ['Puxa. Obrigado.', 'Ganhei o dia.', 'Você diz isso para todo mundo? Não importa.', 'Vou contar em casa.'],
  deNovo: ['Você já disse isso hoje.', 'De novo? Eu ouvi da primeira vez.'],
  aceita: ['Tá bom. Passou.', 'Vou tentar esquecer.', 'Está desculpado. Não faz de novo.'],
  doQue: ['Desculpa do quê?', 'Você não me fez nada.'],
  ri: ['Ha! Essa foi boa.', 'Já me disseram pior.', 'Ri, mas anotei.'],
  irrita: ['Repete, se tiver coragem.', 'Vai cuidar da sua vida.', 'Engraçadinho. Some daqui.'],
  chora: ['Isso não se diz.', 'Eu não fiz nada para você.', 'Me deixa em paz.'],
  briga: ['Agora você passou da conta!', 'Vem dizer isso de perto!'],
  entrega: ['Calma! Toma, leva.', 'Não me machuca. É seu.', 'Pega e vai embora.'],
  foge: ['Socorro!', 'Fica longe de mim!'],
  enfrenta: ['Você não me assusta.', 'Tenta a sorte.', 'Comigo não.'],
  magoa: ['Achei que a gente era amigo.', 'Logo você?'],
  nada: ['Você já levou tudo hoje.', 'Não sobrou nada.'],
  percebeu: ['Ei! Tira a mão daí!', 'Ladrão!', 'Isso é meu!'],
};
// o elogio conforme a tendência de quem mora na sua cidade
export const ELOGIOS = {
  madrugador: 'Você notou! Acordo antes do sol.',
  dorminhoco: 'Obrigado. Dormi bem, deve ser isso.',
  medroso: 'Ai, que susto. Ah. Obrigado.',
  valente: 'Eu sei. Mas pode dizer de novo.',
  comilao: 'Elogio é bom. Tem com torta?',
  caprichoso: 'Reparou no acabamento?',
  conversador: 'Ah, senta aí que eu conto como foi.',
  resmungao: 'Está querendo alguma coisa.',
  maoLeve: 'Que gentil. Este bolso é seu?',
  bomCoracao: 'Você também, viu? Come direito.',
  curioso: 'Sério? Por quê? Desde quando?',
  filhoDoEscuro: 'Ele também gostou de ouvir.',
};
// a testemunha: ao ver, ao ser paga, ao ceder à ameaça, ao contar. E o bandido que desvia do Temido
export const DA_TESTEMUNHA = {
  viu: ['Eu vi isso! Vou contar!', 'Vi tudo! O guarda vai saber!'],
  fio: ['Não vi nada. Nem estive aqui.', 'Minha memória anda péssima.'],
  ameaca: ['Tá! Eu não conto!', 'Não vi nada, juro!'],
  contou: ['Foi essa pessoa! Eu vi!', 'Todo mundo vai saber!'],
  desviou: ['Ih. É você. Eu nem ia por aqui.', 'Nada contra você. Já estou indo.'],
};
