// Quem come quem, quanto tempo cada um leva para ter fome e o quanto é valente. Bicho novo entra na cadeia com uma linha aqui.
//   come      { presa: quanto da fome ela mata }
//   faro      de quantos blocos ele acha a presa
//   vel       velocidade na caça (sem isto, a de sempre)
//   mordida   dano em cada bote na presa
//   faminto   segundos de barriga cheia até a fome toda
//   brio      a valentia de sempre, de 0 a 1. Somada à fome e ao humor, dá a vontade de atacar gente (../animo.js)
//   encrenca  de quantos blocos se incomoda com gente quando a vontade passa da conta, para quem de costume só revida
//   pasta     mata a fome sozinho, parado
//   toca      foge para casa e some lá dentro por um tempo
//   teme      { espécie: a quantos blocos }: foge dela só de ver, mesmo sem ser perseguido
//   revida    [chance, dano]: mordido, devolve no caçador, que larga a caça (o coice do alce, o espinho do ouriço)
//   vigia     de quantos blocos vê um caçador atrás de alguém, e grita para quem estiver perto fugir
//   furtivo   chega de mansinho: a presa só o nota a esta distância, mas o bote às vezes erra (`erra`)
//   desespero { presa: fome mínima }: só persegue essa com muita fome
//   carnica   de quantos blocos o urubu vê a carne largada no chão
//   noturno   caça no escuro, e pega até a presa que já virou
//   manada    um se assusta e todos correm; se são de brigar, um apanha e todos defendem
//   abriga    com o caçador atrás, corre para casa
export const CADEIA = {
  coelho: { faminto: 200, brio: 0, pasta: true },
  rato: { faminto: 160, brio: 0, pasta: true, toca: true },
  cervo: { faminto: 260, brio: 0, pasta: true },
  sapo: { faminto: 240, brio: 0, come: { borboleta: 0.6, vagalume: 0.6, libelula: 0.6, besouro: 1 }, faro: 5, mordida: 9 },
  corvo: { faminto: 240, brio: 0, pasta: true },
  javali: { faminto: 300, brio: 0.25, pasta: true, encrenca: 3 },
  raposa: { faminto: 280, brio: 0, come: { coelho: 1, rato: 0.7, esquilo: 0.7, ourico: 0.7, lebre: 1, codorna: 0.7, toupeira: 0.7, pato: 0.9, galinha: 1 }, faro: 14, vel: 5.4, mordida: 12 },
  lobo: { faminto: 300, brio: 0.5, come: { cervo: 1, coelho: 0.5, alce: 1, lebre: 0.5, bisao: 1, cavalo: 1, cabra: 1, lebreBranca: 0.5, ovelha: 1, vaca: 1, porco: 1 }, faro: 18, vel: 5.2, mordida: 16 },
  urso: { faminto: 340, brio: 0.55, pasta: true },
  gaviao: { faminto: 260, brio: 0, come: { rato: 1, coelho: 1, cobra: 1, lebre: 1, codorna: 1, toupeira: 1 }, faro: 20, vel: 7, mordida: 99 },
  alce: { faminto: 320, brio: 0.1, pasta: true, revida: [0.35, 14] },
  cachorro: { faminto: 280, brio: 0.3, come: { coelho: 1, esquilo: 0.6, macaquinho: 0.8 }, faro: 15, vel: 5.3, mordida: 10 },
  gato: { faminto: 240, brio: 0, come: { rato: 1, papagaio: 1, picapau: 1, esquilo: 0.8, codorna: 1 }, faro: 13, vel: 5.8, mordida: 12, furtivo: 0.85, teme: { cachorro: 8 } },
  macaquinho: { faminto: 200, brio: 0, pasta: true },
  cobra: { faminto: 260, brio: 0.35, come: { rato: 1, sapo: 1, sapinho: 0.7 }, faro: 9, vel: 4.6, mordida: 12 },
  ourico: { faminto: 220, brio: 0, pasta: true, revida: [0.6, 5] },
  texugo: { faminto: 280, brio: 0.25, come: { rato: 0.8, cobra: 1, ourico: 1 }, faro: 11, vel: 4.6, mordida: 14, encrenca: 2.5 },
  sapinho: { faminto: 200, brio: 0, come: { borboleta: 0.6, vagalume: 0.6, libelula: 0.6 }, faro: 4, mordida: 9 },
  esquilo: { faminto: 180, brio: 0, pasta: true, toca: true },
  papagaio: { faminto: 200, brio: 0, pasta: true, vigia: 13 },
  picapau: { faminto: 200, brio: 0, pasta: true },
  coruja: { faminto: 200, brio: 0, come: { rato: 1, sapinho: 0.8, sapo: 1, coelho: 1 }, faro: 22, vel: 6.6, mordida: 99, noturno: true },
  bisao: { faminto: 320, brio: 0.2, pasta: true, manada: true, revida: [0.5, 16] },
  cavalo: { faminto: 280, brio: 0, pasta: true, manada: true, revida: [0.35, 12] },
  lebre: { faminto: 200, brio: 0, pasta: true },
  toupeira: { faminto: 200, brio: 0, pasta: true },
  codorna: { faminto: 200, brio: 0, pasta: true },
  garca: { faminto: 200, brio: 0, come: { lambari: 0.6, peixe: 1, sapo: 1, sapinho: 0.7 }, faro: 9, vel: 2.6, mordida: 14, furtivo: 0.85, teme: { jacare: 4 } },
  pato: { faminto: 220, brio: 0, pasta: true },
  jacare: { faminto: 320, brio: 0.6, come: { pato: 0.8, garca: 1, lontra: 1, sapo: 0.4 }, faro: 5, vel: 5, mordida: 30, furtivo: 0.8 },
  lontra: { faminto: 220, brio: 0, come: { peixe: 1, lambari: 0.6, caranguejo: 0.8 }, faro: 12, vel: 4.8, mordida: 14, teme: { jacare: 6 } },
  caranguejo: { faminto: 240, brio: 0.2, pasta: true, encrenca: 1.6 },
  gaivota: { faminto: 220, brio: 0, come: { lambari: 0.6, caranguejo: 1 }, faro: 9, vel: 4.6, mordida: 10 },
  foca: { faminto: 260, brio: 0, come: { peixe: 1, lambari: 0.5, lula: 1 }, faro: 12, vel: 4.6, mordida: 16, teme: { tubarao: 9 }, abriga: true },
  lambari: { faminto: 200, brio: 0, pasta: true },
  cabra: { faminto: 280, brio: 0.1, pasta: true, revida: [0.25, 10] },
  aguia: { faminto: 260, brio: 0, come: { lagarto: 0.7, cabra: 1 }, desespero: { cabra: 0.85 }, faro: 24, vel: 7.4, mordida: 99 },
  lagarto: { faminto: 220, brio: 0, pasta: true, toca: true },
  raposaBranca: { faminto: 260, brio: 0, come: { lebreBranca: 1 }, faro: 16, vel: 6, mordida: 12 },
  corujaNeve: { faminto: 240, brio: 0, come: { lebreBranca: 1 }, faro: 22, vel: 6.8, mordida: 99 },
  lebreBranca: { faminto: 200, brio: 0, pasta: true },
  caracol: { faminto: 300, brio: 0, pasta: true },
  besouro: { faminto: 220, brio: 0, pasta: true },
  urubu: { faminto: 220, brio: 0, carnica: 20 },
  escorpiao: { faminto: 300, brio: 0.9, come: { lagarto: 1 }, faro: 8, vel: 4.4, mordida: 12, furtivo: 0.9 },
  morcego: { faminto: 240, brio: 0.8, pasta: true },
  aranha: { faminto: 240, brio: 0.8, come: { tatuzinho: 1 }, faro: 10, vel: 4, mordida: 9, noturno: true },
  tatuzinho: { faminto: 240, brio: 0, pasta: true, revida: [0.5, 0] },
  tubarao: { faminto: 260, brio: 0.7, come: { peixe: 0.6, lula: 1, foca: 1 }, faro: 9, mordida: 30 },
  peixe: { faminto: 200, brio: 0, pasta: true },
  tartaruga: { faminto: 300, brio: 0, pasta: true },
  polvo: { faminto: 260, brio: 0, pasta: true },
  lula: { faminto: 260, brio: 0, pasta: true },
  ovelha: { faminto: 260, brio: 0, pasta: true },
  vaca: { faminto: 300, brio: 0, pasta: true },
  porco: { faminto: 260, brio: 0, pasta: true },
  galinha: { faminto: 200, brio: 0, pasta: true },
};
// `procura`: com esta fome sai para caçar. `ataca`: a vontade que basta para partir para cima de gente. `padrao`: a fome de quem
// não tem nenhuma anotada. `nasce`: entre que valores ela começa. `farto` e `faminto`: o que se vê no corpo dele
export const FOME = { procura: 0.5, ataca: 0.5, padrao: 0.7, nasce: [0.1, 0.95], pesa: 0.6, farto: 0.25, faminto: 0.85 };
// o humor vai de -1 (manso ou assustado) a 1 (irritado) e volta ao normal em `passa` segundos
export const HUMOR = { pesa: 0.3, passa: 60, ferido: 0.8, comeu: -0.5, susto: -0.6 };
// `desiste`: segundos atrás da mesma presa; `descansa`: até tentar outra; `erra`: chance de o gavião fechar a garra no vazio;
// `come`: segundos parado comendo; `bando`: até onde a carne é dividida; `alto`: acima disto a ave está fora do alcance de quem anda; `esconde`: segundos dentro da toca
export const CACA = { desiste: 12, descansa: 10, erra: 0.35, come: 5, bando: 10, bote: 0.9, esconde: [6, 14], alto: 0.65 };
// o grito do papagaio: até onde os outros ouvem, segundos correndo por causa dele e segundos até gritar de novo
export const GRITO = { ouve: 14, corre: 4, cada: 15 };
// quem se esconde ou aparece com a hora só faz isso, para voltar, com a gente a mais que isto
export const APARECE = 13;

// Quem mora no mundo além do que os geradores põem (eles são congelados). `sitios`: quantos lugares por área de 128 blocos, cada
// um com `chance`; `casa`: a coisa que marca o lugar no chão; `livre`: sem marca, mas em bloco vazio; `estreia`: a leva em que a casa chegou; `junto`: o primeiro sítio fica perto do primeiro daquele outro.
// `comeco`: além dos sorteados, uma morada garantida na mata mais perto do começo do mundo; o número é a leva em que ela chegou, e `ate`, até onde se procura.
// `beira`: mora entre essas margens (zero é a linha d'água, negativo é dentro), e não num bloco vazio.
// Só se acrescenta no fim: a posição na lista faz parte do nome de quem mora no mundo salvo.
export const FAUNA_VIVA = [
  { tipo: 'gaviao', sitios: 1, chance: 0.75, min: 1, max: 1, onde: ['floresta', 'campina', 'outonal', 'pinheiral', 'rochedo'], longe: 30, casa: 'ninho' },
  { tipo: 'rato', sitios: 3, chance: 0.8, min: 2, max: 3, onde: ['floresta', 'campina', 'outonal', 'pinheiral', 'brejo', 'rochedo'], longe: 14, casa: 'tocaRato', junto: 'gaviao' },
  { tipo: 'borboleta', sitios: 3, chance: 0.75, min: 2, max: 3, onde: ['floresta', 'campina', 'outonal'], longe: 8 },
  { tipo: 'vagalume', sitios: 3, chance: 0.8, min: 3, max: 4, onde: ['floresta', 'campina', 'brejo', 'cogumelal'], longe: 8 },
  { tipo: 'goblin', sitios: 5, chance: 0.8, min: 2, max: 3, onde: ['floresta', 'campina', 'outonal', 'pinheiral', 'rochedo', 'costa'], longe: 45, casa: 'acampamento', estreia: 2 },
  { tipo: 'duende', sitios: 5, chance: 0.75, min: 1, max: 1, onde: ['floresta', 'outonal', 'pinheiral', 'cogumelal', 'campina'], longe: 38, livre: true },
  { tipo: 'cogumelinho', sitios: 4, chance: 0.7, min: 1, max: 3, onde: ['floresta', 'brejo', 'cogumelal', 'outonal', 'pinheiral'], longe: 30, livre: true },
  { tipo: 'ogro', sitios: 3, chance: 0.5, min: 1, max: 1, onde: ['rochedo', 'floresta', 'pinheiral', 'nevado', 'cinzas', 'brejo'], longe: 95, livre: true },
  { tipo: 'fada', sitios: 4, chance: 0.6, min: 1, max: 1, onde: ['floresta', 'campina', 'outonal', 'pinheiral', 'cogumelal', 'nevado', 'costa'], longe: 30 },
  { tipo: 'fadaTorta', sitios: 3, chance: 0.4, min: 1, max: 1, onde: ['floresta', 'campina', 'outonal', 'pinheiral', 'cogumelal', 'brejo'], longe: 45 },
  { tipo: 'esquilo', sitios: 3, chance: 0.7, min: 1, max: 2, onde: ['outonal', 'floresta', 'pinheiral'], longe: 14, casa: 'tocoOco', estreia: 3, comeco: 4 },
  { tipo: 'sapinho', sitios: 3, chance: 0.65, min: 2, max: 3, onde: ['floresta'], longe: 12, livre: true, comeco: 4 },
  { tipo: 'macaquinho', sitios: 3, chance: 0.6, min: 2, max: 3, onde: ['floresta'], longe: 26, livre: true, comeco: 4 },
  { tipo: 'papagaio', sitios: 2, chance: 0.65, min: 1, max: 2, onde: ['floresta'], longe: 18, livre: true, comeco: 4 },
  { tipo: 'picapau', sitios: 2, chance: 0.65, min: 1, max: 1, onde: ['pinheiral', 'outonal', 'floresta'], longe: 14, livre: true, comeco: 4 },
  { tipo: 'cobra', sitios: 2, chance: 0.6, min: 1, max: 1, onde: ['floresta', 'outonal'], longe: 30, livre: true, comeco: 4 },
  { tipo: 'gato', sitios: 2, chance: 0.55, min: 1, max: 1, onde: ['floresta', 'pinheiral'], longe: 24, livre: true, comeco: 4 },
  { tipo: 'cachorro', sitios: 2, chance: 0.5, min: 2, max: 3, onde: ['floresta', 'outonal'], longe: 48, livre: true, comeco: 4 },
  { tipo: 'alce', sitios: 2, chance: 0.55, min: 1, max: 2, onde: ['pinheiral'], longe: 32, livre: true, comeco: 4 },
  { tipo: 'coruja', sitios: 1, chance: 0.8, min: 1, max: 1, onde: ['pinheiral', 'floresta'], longe: 24, livre: true, junto: 'gaviao', comeco: 4 },
  { tipo: 'ourico', sitios: 2, chance: 0.6, min: 1, max: 2, onde: ['outonal', 'floresta'], longe: 18, livre: true, comeco: 4 },
  { tipo: 'texugo', sitios: 2, chance: 0.5, min: 1, max: 1, onde: ['outonal', 'floresta'], longe: 36, livre: true, comeco: 4 },
  { tipo: 'bisao', sitios: 2, chance: 0.5, min: 2, max: 3, onde: ['campina'], longe: 44, livre: true, estreia: 5, comeco: 5 },
  { tipo: 'lebre', sitios: 3, chance: 0.7, min: 1, max: 2, onde: ['campina'], longe: 14, livre: true, estreia: 5, comeco: 5 },
  { tipo: 'toupeira', sitios: 2, chance: 0.65, min: 1, max: 2, onde: ['campina'], longe: 14, casa: 'montinho', estreia: 5, comeco: 5 },
  { tipo: 'codorna', sitios: 3, chance: 0.65, min: 3, max: 4, onde: ['campina'], longe: 14, livre: true, estreia: 5, comeco: 5 },
  { tipo: 'cavalo', sitios: 2, chance: 0.55, min: 3, max: 4, onde: ['campina'], longe: 30, livre: true, estreia: 5, comeco: 5 },
  { tipo: 'garca', sitios: 1, chance: 0.6, min: 1, max: 1, onde: ['brejo'], longe: 24, beira: [-0.015, 0.005], estreia: 5, comeco: 5 },
  { tipo: 'pato', sitios: 3, chance: 0.7, min: 2, max: 4, onde: ['brejo', 'campina'], longe: 14, beira: [-0.02, 0.01], estreia: 5, comeco: 5 },
  { tipo: 'libelula', sitios: 3, chance: 0.8, min: 2, max: 3, onde: ['brejo'], longe: 8, beira: [-0.01, 0.04], estreia: 5, comeco: 5 },
  { tipo: 'jacare', sitios: 2, chance: 0.6, min: 1, max: 1, onde: ['brejo'], longe: 70, beira: [-0.02, -0.004], estreia: 5, comeco: 5 },
  { tipo: 'lontra', sitios: 2, chance: 0.6, min: 1, max: 2, onde: ['brejo'], longe: 22, beira: [-0.01, 0.02], estreia: 5, comeco: 5 },
  { tipo: 'caranguejo', sitios: 2, chance: 0.7, min: 2, max: 3, onde: ['costa'], longe: 16, beira: [0.006, 0.04], estreia: 5, comeco: 5 },
  { tipo: 'gaivota', sitios: 3, chance: 0.7, min: 2, max: 3, onde: ['costa'], longe: 14, beira: [0.006, 0.05], estreia: 5, comeco: 5 },
  { tipo: 'foca', sitios: 2, chance: 0.6, min: 2, max: 3, onde: ['costa'], longe: 30, beira: [0.004, 0.02], estreia: 5, comeco: 5 },
  { tipo: 'lambari', sitios: 4, chance: 0.7, min: 3, max: 5, onde: ['costa', 'brejo', 'campina', 'floresta', 'outonal', 'pinheiral', 'rochedo'], longe: 14, beira: [-0.05, -0.013], estreia: 5, comeco: 5 },
  { tipo: 'cabra', sitios: 1, chance: 0.5, min: 2, max: 3, onde: ['rochedo'], longe: 60, livre: true, estreia: 6, comeco: 6, ate: 900 },
  { tipo: 'aguia', sitios: 1, chance: 0.75, min: 1, max: 1, onde: ['rochedo'], longe: 60, casa: 'ninho', estreia: 6, comeco: 6, ate: 900 },
  { tipo: 'lagarto', sitios: 3, chance: 0.7, min: 1, max: 2, onde: ['rochedo', 'cinzas'], longe: 60, casa: 'fresta', estreia: 6, comeco: 6, ate: 900 },
  { tipo: 'raposaBranca', sitios: 2, chance: 0.65, min: 1, max: 1, onde: ['nevado'], longe: 150, livre: true, estreia: 6, comeco: 6, ate: 900 },
  { tipo: 'corujaNeve', sitios: 1, chance: 0.8, min: 1, max: 1, onde: ['nevado'], longe: 150, livre: true, estreia: 6, comeco: 6, ate: 900 },
  { tipo: 'lebreBranca', sitios: 3, chance: 0.75, min: 1, max: 3, onde: ['nevado'], longe: 150, livre: true, estreia: 6, comeco: 6, ate: 900 },
  { tipo: 'caracol', sitios: 1, chance: 0.6, min: 1, max: 2, onde: ['cogumelal'], longe: 150, livre: true, estreia: 6, comeco: 6, ate: 900 },
  { tipo: 'besouro', sitios: 3, chance: 0.75, min: 1, max: 3, onde: ['cogumelal'], longe: 150, livre: true, estreia: 6, comeco: 6, ate: 900 },
  { tipo: 'urubu', sitios: 2, chance: 0.7, min: 1, max: 2, onde: ['cinzas'], longe: 250, livre: true, estreia: 6, comeco: 6, ate: 900 },
  { tipo: 'escorpiao', sitios: 3, chance: 0.7, min: 1, max: 1, onde: ['cinzas'], longe: 250, livre: true, estreia: 6, comeco: 6, ate: 900 },
  { tipo: 'ovelha', sitios: 3, chance: 0.65, min: 2, max: 3, onde: ['campina'], longe: 16, livre: true, estreia: 7, comeco: 7 },
  { tipo: 'vaca', sitios: 2, chance: 0.65, min: 2, max: 3, onde: ['campina'], longe: 18, livre: true, estreia: 7, comeco: 7 },
  { tipo: 'porco', sitios: 2, chance: 0.65, min: 2, max: 3, onde: ['campina'], longe: 16, livre: true, estreia: 7, comeco: 7 },
  { tipo: 'galinha', sitios: 3, chance: 0.65, min: 2, max: 4, onde: ['campina'], longe: 14, livre: true, estreia: 7, comeco: 7 },
];
