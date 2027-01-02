// A redstone simples. `fio`: camada própria, por baixo de tudo. `aciona`: o que liga o fio em que está ('mao', 'pisa', 'sol', 'olho', 'bau' ou 'raio').
// `logica`: recebe o sinal do fio de trás e entrega no da frente (`g` é para onde aponta), e corta o fio que passa por baixo dele.
// `modos`: o que um toque troca, guardado em `k`.
// `luz.fio`: só acende com o fio, e não gasta nada. As regras estão em ../../circuito.js.
export const CIRCUITO = {
  fio: { nome: 'Fio de redstone', w: 1, h: 1, vida: 20, receita: { redstone: 1 }, passa: true, fio: true, diz: 'Leva o sinal. Passa por baixo de porta, móvel e parede.' },
  alavanca: { nome: 'Alavanca', w: 1, h: 1, vida: 60, receita: { graveto: 1, pedra: 1 }, baixa: true, aciona: 'mao', diz: 'Ponha em cima do fio: liga e desliga tudo o que está nele.' },
  placaPisar: { nome: 'Placa de pisar', w: 1, h: 1, vida: 60, receita: { pedra: 2, redstone: 1 }, passa: true, aciona: 'pisa', diz: 'Liga o fio enquanto alguém, ou um monstro, pisa nela.' },
  sensorSol: {
    nome: 'Sensor de sol', w: 1, h: 1, vida: 60, banca: true, receita: { pedra: 3, resina: 1, redstone: 2 }, baixa: true, aciona: 'sol',
    modos: ['liga de dia', 'liga à noite'],
    diz: 'Liga o fio de dia ou, com um toque, à noite.',
  },
  olhoBotao: {
    nome: 'Olho de botão', w: 1, h: 1, vida: 80, banca: true, receita: { redstone: 3, cristal: 1 }, baixa: true, aciona: 'olho',
    modos: ['vê gente', 'vê monstro'],
    diz: 'Liga o fio quando alguém chega a 4 blocos. Um toque escolhe: gente ou monstro.',
  },
  noAvesso: {
    nome: 'Nó do Avesso', w: 1, h: 1, vida: 60, receita: { redstone: 2, pedra: 1 }, passa: true, logica: 'no',
    diz: 'Ponha no meio do fio. Sai o contrário do que entra: sem sinal, liga; com sinal, desliga. A seta mostra a saída.',
  },
  ampulheta: {
    nome: 'Ampulheta', w: 1, h: 1, vida: 60, receita: { redstone: 2, resina: 1 }, passa: true, logica: 'ampulheta',
    modos: ['segura 2 s', 'segura 5 s', 'segura 10 s', 'segura 30 s'],
    diz: 'Ponha no meio do fio. O sinal que entra continua saindo por mais um tempo. Um toque muda o tempo.',
  },
  luzRedstone: {
    nome: 'Luz de redstone', w: 1, h: 1, vida: 100, banca: true, receita: { tora: 1, resina: 2, redstone: 2 }, luz: { raio: 6, sempre: true, fio: true },
    diz: 'Ponha em cima do fio. Luz forte que acende com ele e não gasta nada.',
  },
  sino: {
    nome: 'Sino', w: 1, h: 1, vida: 150, banca: true, receita: { ferro: 3, redstone: 1 }, baixa: true, sino: true,
    diz: 'Quando o fio liga, toca e aparece no mapa de todo mundo.',
  },
};
// quantos fios encostados cabem num caminho só: acima disso a conta pesaria no celular de quem hospeda
export const FIO_MAX = 256;
// segundos que a placa continua ligada depois que saem de cima: a luz do susto não pisca
export const PLACA_SOLTA = 2;
// o Nó troca `atraso` segundos depois da entrada, e no máximo uma vez a cada `cada`; com `trocas` em `janela` segundos, queima
export const NO = { atraso: 0.5, cada: 1, trocas: 20, janela: 30 };
// quantos segundos a ampulheta segura, na ordem dos `modos` dela
export const SEGURA = [2, 5, 10, 30];
export const OLHO_VE = 4; // até onde o olho de botão enxerga, em blocos
export const SINO_FOLGA = 5; // segundos entre um toque e outro do mesmo sino
