// O que a pessoa do caminho quer desta vez, separado de quem ela é (dados/gente.js). Ninguém vê: só dá para desconfiar pelo que ela
// diz. As regras estão em nucleo/intencao.js. Tempo em segundos, distância em blocos.
//   negocio   chama, oferece as trocas e segue viagem
//   cilada    chama e oferece igualzinho, mas no fim cobra para deixar passar
//   assalto   ameaça de longe, sem fingir (só quem tem o jeito 'assalta')
// Sem intenção, vale só o jeito do tipo. A primeira de cada um é a que ele tem quando ninguém sorteia.
export const INTENCOES = {
  bandido: { assalto: 50, negocio: 25, cilada: 25 },
  guerreiro: { negocio: 65, cilada: 35 },
  anao: { negocio: 72, cilada: 28 },
  mago: { negocio: 60, cilada: 40 },
  faquista: { assalto: 35, negocio: 25, cilada: 40 },
  capanga: { assalto: 50, negocio: 20, cilada: 30 },
};
// quem propõe alguma coisa: de que distância chama, até onde chega e quanto espera antes de desistir
export const PROPOSTA = { ve: 9, larga: 11, encosta: 2.1, espera: 40 };
export const CILADA = {
  dia: 3, // antes disto, quem armaria uma cilada só faz negócio
  perto: 3.4, // só arma com a pessoa a esta distância
  calado: 18, // quanto tempo ao lado, sem conversa, até mostrar o que quer
  falando: 14, // e se já conversaram
  prazo: 20, // quanto a pessoa tem para escolher
  foge: 9, // quem se afasta mais que isto escolheu não pagar
  fio: { parte: 0.25, min: 10, max: 150 }, // cobra esta parte do fio que a pessoa leva, entre estes; de quem tem menos que o mínimo, tudo
  item: { parte: 0.5, max: 10 }, // ou esta parte de uma pilha da bolsa
};
// a chance de o blefe colar: o que se vê na pessoa pesa
export const BLEFE = {
  base: 0.4,
  arma: { dano: 18, soma: 0.2 }, // na mão, uma arma que assusta
  nivel: { cada: 0.01, max: 0.2 },
  companhia: { raio: 8, soma: 0.2 }, // aliado ou outra pessoa por perto
  ferido: { vida: 0.4, tira: 0.2 }, // com menos que esta parte da vida
  min: 0.1,
  max: 0.9,
};
