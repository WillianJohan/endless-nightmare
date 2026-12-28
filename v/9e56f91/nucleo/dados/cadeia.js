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
export const CADEIA = {
  coelho: { faminto: 200, brio: 0, pasta: true },
  rato: { faminto: 160, brio: 0, pasta: true, toca: true },
  cervo: { faminto: 260, brio: 0, pasta: true },
  sapo: { faminto: 240, brio: 0, come: { borboleta: 0.6, vagalume: 0.6 }, faro: 4, mordida: 9 },
  corvo: { faminto: 240, brio: 0, pasta: true },
  javali: { faminto: 300, brio: 0.25, pasta: true, encrenca: 3 },
  raposa: { faminto: 280, brio: 0, come: { coelho: 1, rato: 0.7 }, faro: 14, vel: 5.4, mordida: 12 },
  lobo: { faminto: 300, brio: 0.5, come: { cervo: 1, coelho: 0.5 }, faro: 18, vel: 5.2, mordida: 16 },
  urso: { faminto: 340, brio: 0.55, pasta: true },
  gaviao: { faminto: 260, brio: 0, come: { rato: 1, coelho: 1 }, faro: 20, vel: 7, mordida: 99 },
  tubarao: { faminto: 260, brio: 0.7, come: { peixe: 0.6, lula: 1 }, faro: 9, mordida: 30 },
  peixe: { faminto: 200, brio: 0, pasta: true },
  tartaruga: { faminto: 300, brio: 0, pasta: true },
  polvo: { faminto: 260, brio: 0, pasta: true },
  lula: { faminto: 260, brio: 0, pasta: true },
};
// `procura`: com esta fome sai para caçar. `ataca`: a vontade que basta para partir para cima de gente. `padrao`: a fome de quem
// não tem nenhuma anotada. `nasce`: entre que valores ela começa. `farto` e `faminto`: o que se vê no corpo dele
export const FOME = { procura: 0.5, ataca: 0.5, padrao: 0.7, nasce: [0.1, 0.95], pesa: 0.6, farto: 0.25, faminto: 0.85 };
// o humor vai de -1 (manso ou assustado) a 1 (irritado) e volta ao normal em `passa` segundos
export const HUMOR = { pesa: 0.3, passa: 60, ferido: 0.8, comeu: -0.5, susto: -0.6 };
// `desiste`: segundos atrás da mesma presa; `descansa`: até tentar outra; `erra`: chance de o gavião fechar a garra no vazio;
// `come`: segundos parado comendo; `bando`: até onde a carne é dividida; `esconde`: segundos dentro da toca
export const CACA = { desiste: 12, descansa: 10, erra: 0.35, come: 5, bando: 10, bote: 0.9, esconde: [6, 14] };

// Quem mora no mundo além do que os geradores põem (eles são congelados). `sitios`: quantos lugares por área de 128 blocos, cada
// um com `chance`; `casa`: a coisa que marca o lugar no chão; `livre`: sem marca, mas em bloco vazio; `estreia`: a leva em que a casa chegou; `junto`: o primeiro sítio fica perto do primeiro daquele outro.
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
];
