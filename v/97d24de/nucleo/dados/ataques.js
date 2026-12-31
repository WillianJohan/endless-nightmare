// Os ataques que cada bicho tem além do golpe da ficha (dados/bichos.js). Todo bicho que ataca tem pelo menos dois no total. Como cada
// `jeito` funciona está em ../monstroes.js; quem escolhe entre eles, e quando, em ../ataques.js.
//   de, ate   a distância da pessoa em que ele serve
//   cada      segundos até poder repetir
//   prepara   o aviso, em segundos: nunca menos que 0,4 (de dia, 0,55)
//   cansa     segundos aberto depois do golpe
//   vezes     quanto do dano da ficha ele tira: o que avisa mais e deixa o bicho aberto fere um pouco mais
//   manobra   o que faz antes de avisar: 'lado' pula para o flanco, 'recuo' toma distância
//   quando    a situação em que ele fica mais provável: 'foge' (a pessoa se afasta), 'parada', 'ferido' (o bicho)
//   longe, vel, freia   do dash: quantos blocos corre, a velocidade de saída e quanto dela sobra no fim
//   voo, raio   do salto: segundos no ar e o tamanho do lugar marcado; do giro, `raio` é até onde pega
//   quantas, abre, tiro   do cuspe em leque
const dash = (mais) => ({ jeito: 'dash', de: 2, ate: 4.5, cada: 4, prepara: 0.55, longe: 4.6, vel: 11, freia: 0.35, vezes: 1.1, cansa: 0.8, quando: 'foge', ...mais });
const bote = (mais) => dash({ manobra: 'lado', de: 1.2, ate: 3.6, longe: 3.8, prepara: 0.5, cada: 5, quando: 'parada', ...mais });
const investe = (mais) => dash({ manobra: 'recuo', de: 1.2, ate: 4, longe: 6.5, prepara: 0.7, cada: 6, vezes: 1.3, cansa: 1.1, quando: 'ferido', ...mais });
const pulo = (mais) => ({ jeito: 'salto', de: 2, ate: 5, cada: 4.5, prepara: 0.55, voo: 0.4, raio: 1.05, vezes: 1.2, cansa: 0.8, quando: 'parada', ...mais });
const giro = (mais) => ({ jeito: 'giro', de: 0, ate: 1.9, cada: 5, prepara: 0.65, raio: 2.1, vezes: 1.2, cansa: 0.9, quando: 'ferido', ...mais });
const leque = (mais) => ({ jeito: 'leque', de: 2.5, ate: 6, cada: 6, prepara: 0.7, quantas: 3, abre: 0.36, vel: 7.5, longe: 6.5, tiro: 'farpa', cansa: 0.6, ...mais });

// de dia o aviso é mais longo e o bicho fica mais tempo aberto: quem está começando aprende a ler aqui
const DE_DIA = {
  javali: [investe({ prepara: 0.8, longe: 6, vel: 9.5, cansa: 1.4 })],
  urso: [giro({ prepara: 0.8, raio: 2.3, ate: 2, cansa: 1.2 }), dash({ prepara: 0.8, vel: 9, de: 2.6, cansa: 1.3 })],
  lobo: [dash({ prepara: 0.65, vel: 10, cansa: 1 }), bote({ prepara: 0.6, vel: 9.5, cansa: 1 })],
  alce: [investe({ prepara: 0.8, vel: 9.5, cansa: 1.4 })],
  cachorro: [bote({ prepara: 0.65, vel: 9, cansa: 1 })],
  cobra: [dash({ de: 1.3, ate: 2.8, longe: 2.6, prepara: 0.7, vel: 9, cansa: 1.2 })],
  texugo: [giro({ prepara: 0.7, raio: 1.8, ate: 1.6, cansa: 1.2 })],
  bisao: [investe({ prepara: 0.9, vel: 9, longe: 7, cansa: 1.5 })],
  jacare: [dash({ de: 1.8, ate: 3.6, longe: 3.6, prepara: 0.7, vel: 10, cansa: 1.3 })],
  caranguejo: [bote({ prepara: 0.65, vel: 8, longe: 3, cansa: 1.1 })],
  cabra: [pulo({ prepara: 0.7, cansa: 1.1 })],
  escorpiao: [dash({ de: 1.6, ate: 3, longe: 2.8, prepara: 0.7, vel: 9, cansa: 1.1 })],
  goblin: [pulo({ de: 1.8, ate: 4.4, prepara: 0.7, cansa: 1.2 })],
  ogro: [dash({ de: 2.6, ate: 5, longe: 5, prepara: 1, vel: 8.5, cansa: 1.6 })],
  cogumelinho: [pulo({ de: 1.2, ate: 3.2, raio: 0.9, prepara: 0.65, cansa: 0.9 })],
  tubarao: [investe({ prepara: 0.9, vel: 8, longe: 5.5 })],
  // sem luz, mas com o aviso de dia: são os primeiros da caverna
  morcego: [dash({ prepara: 0.6, vel: 10 })],
  aranha: [pulo({ de: 1.6, ate: 4.6, prepara: 0.65, cansa: 1.1 })],
};
const DO_AVESSO = {
  // os da primeira noite e de perto do começo
  coelho: [pulo({ cada: 3.5, prepara: 0.5 }), bote({ cada: 4 })],
  sapo: [pulo({ de: 1.5, ate: 5, cada: 4 })],
  rato: [bote({ prepara: 0.45, longe: 3.2 })],
  lebre: [pulo({ ate: 5.5, voo: 0.45 })],
  cervo: [giro({ raio: 2.2, ate: 2 })],
  gaviao: [giro({ raio: 1.9 })],
  raposa: [bote({ prepara: 0.5, vel: 12 })],
  corvo: [dash({ prepara: 0.5, vezes: 2 })], // o dano da ficha é o da nuvem, que fere quatro vezes
  ovelha: [pulo({ raio: 1.15 })],
  vaca: [investe({ prepara: 0.8, vel: 10 })],
  porco: [investe()],
  galinha: [pulo({ ate: 4, raio: 0.95 })],
  macaquinho: [pulo({ de: 1.5 })],
  gato: [pulo({ prepara: 0.5 }), bote()],
  cobra: [dash({ de: 1.4, ate: 3.2, longe: 3.2 })],
  cachorro: [dash(), bote()],
  ourico: [dash({ longe: 5, vel: 9 })],
  texugo: [giro({ raio: 1.9 }), dash({ vel: 10 })],
  alce: [giro({ raio: 2.4, ate: 2.1, prepara: 0.75 })],
  javali: [investe(), dash({ de: 2.6, cada: 6 })],
  lobo: [dash(), pulo({ raio: 1.15, prepara: 0.6 }), bote({ cada: 7 })],
  urso: [investe({ prepara: 1, vel: 9.5, longe: 7, cansa: 1.6 })],
  bisao: [pulo({ raio: 1.6, prepara: 0.8, cansa: 1.3 })],
  cavalo: [giro({ raio: 2.4, ate: 2.1, prepara: 0.7 })],
  garca: [dash({ de: 2.4, prepara: 0.6 })],
  jacare: [giro({ raio: 2.4, ate: 2.1, prepara: 0.75 }), dash({ prepara: 0.7 })],
  lontra: [bote()],
  caranguejo: [bote({ vel: 10 }), giro({ raio: 2.1 })],
  foca: [dash({ longe: 5.5, prepara: 0.65 })],
  cabra: [pulo({ raio: 1.2, prepara: 0.65 })],
  aguia: [leque()],
  raposaBranca: [bote({ vel: 12 })],
  corujaNeve: [dash({ prepara: 0.6 })],
  lebreBranca: [pulo({ cada: 3.5, prepara: 0.5 }), bote({ cada: 5 })],
  caracol: [giro({ prepara: 0.8, raio: 2.2 })],
  urubu: [dash({ prepara: 0.6 })],
  escorpiao: [dash({ prepara: 0.65 }), giro({ raio: 2.2, prepara: 0.75 })],
  // os monstrões: `sempre` do golpe próprio deles vem antes, estes preenchem a distância
  goblin: [pulo({ de: 3.2, ate: 6, cada: 7, prepara: 0.7, voo: 0.45, raio: 1.4, cansa: 1.1 })],
  duende: [dash({ de: 3, ate: 5.5, cada: 7, prepara: 0.6, longe: 5.5, vel: 12, cansa: 1.1 })],
  // os da água: quem nada é lento, então o aviso é mais longo
  peixe: [dash({ prepara: 0.7, vel: 8, longe: 3.5, ate: 3.4 })],
  tartaruga: [giro({ prepara: 0.85, raio: 2 })],
  polvo: [giro({ raio: 2.1, prepara: 0.8 })],
  lula: [leque({ quantas: 1, longe: 6, prepara: 0.8 })],
  tubarao: [investe({ prepara: 0.85, vel: 9 })],
};
export const ATAQUES = { dia: DE_DIA, avesso: DO_AVESSO };
