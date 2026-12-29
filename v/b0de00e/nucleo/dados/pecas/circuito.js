// A redstone simples. `fio`: camada própria, por baixo de tudo. `aciona`: o que liga o fio em que está ('mao', 'pisa' ou 'sol').
// `luz.fio`: só acende com o fio, e não gasta nada. As regras estão em ../../circuito.js.
export const CIRCUITO = {
  fio: { nome: 'Fio de redstone', w: 1, h: 1, vida: 20, receita: { redstone: 1 }, passa: true, fio: true, diz: 'Leva o sinal. Passa por baixo de porta, móvel e parede.' },
  alavanca: { nome: 'Alavanca', w: 1, h: 1, vida: 60, receita: { graveto: 1, pedra: 1 }, baixa: true, aciona: 'mao', diz: 'Ponha em cima do fio: liga e desliga tudo o que está nele.' },
  placaPisar: { nome: 'Placa de pisar', w: 1, h: 1, vida: 60, receita: { pedra: 2, redstone: 1 }, passa: true, aciona: 'pisa', diz: 'Liga o fio enquanto alguém, ou um monstro, pisa nela.' },
  sensorSol: {
    nome: 'Sensor de sol', w: 1, h: 1, vida: 60, banca: true, receita: { pedra: 3, resina: 1, redstone: 2 }, baixa: true, aciona: 'sol',
    diz: 'Liga o fio de dia e desliga à noite.',
  },
  luzRedstone: {
    nome: 'Luz de redstone', w: 1, h: 1, vida: 100, banca: true, receita: { tora: 1, resina: 2, redstone: 2 }, luz: { raio: 6, sempre: true, fio: true },
    diz: 'Luz forte que acende com o fio e não gasta nada.',
  },
};
// quantos fios encostados cabem num caminho só: acima disso a conta pesaria no celular de quem hospeda
export const FIO_MAX = 256;
// segundos que a placa continua ligada depois que saem de cima: a luz do susto não pisca
export const PLACA_SOLTA = 2;
