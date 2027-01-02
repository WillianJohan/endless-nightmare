// O quadro de avisos: que missões existem, o que pedem e pagam, as trocas do dia e o que cada facção faz por quem é amigo ou inimigo. As
// regras estão em ../missoes/. Tempo em segundos do mundo, distância em blocos.
export const QUADRO = {
  missoes: 3, // por quadro e por dia
  trocas: 2,
  vezes: 2, // quantas vezes por dia cada troca se fecha, somando todo mundo
  dias: 3, // o prazo, contando o dia em que se pegou
  porPessoa: 3, // quantas cada um pega ao mesmo tempo
  porSala: 8,
  junto: 20, // quem está a até tantos de quem caiu também ajudou
  vila: [40, 620], // a que distância pode ficar a vila de um recado ou de uma escolta
  fauna: 5, // chunks em volta em que se conta quem mora ali
  sobra: 2, // só se pede um bicho se há tantas vezes mais do que se pede
  pedagio: 1, // níveis por dia, com a Liga de mal com vocês
};
// quanto da relação basta para a facção fazer algo por vocês, e abaixo de quanto ela faz contra
export const TRATO = { amiga: 25, corta: 10, inimiga: -10, cada: 3 };

// quem se caça de dia, e quantos. Só entra no quadro o que mora por perto (../missoes/ofertas.js conta)
export const CACAS = [
  { alvo: 'coelho', n: [4, 5], nivel: 1, dia: 1 },
  { alvo: 'raposa', n: [2, 3], nivel: 1, dia: 1 },
  { alvo: 'javali', n: [2, 2], nivel: 2, dia: 1 },
  { alvo: 'lobo', n: [2, 3], nivel: 2, dia: 2 },
  { alvo: 'goblin', n: [3, 4], nivel: 2, dia: 2 },
  { alvo: 'caranguejo', n: [3, 4], nivel: 1, dia: 2 },
  { alvo: 'ogro', n: [1, 1], nivel: 3, dia: 3 },
  { alvo: 'urso', n: [1, 1], nivel: 3, dia: 3 },
];
export const DO_ESCURO = { n: [3, 4], nivel: 3, dia: 1 }; // qualquer um do avesso: a ronda da noite nunca falta
export const MONSTRAO = { alvos: ['goblin', 'ogro', 'cogumelinho', 'fada'], nivel: 4, dia: 6 }; // um que vira gigante
// o que se pede para trazer: só o que existe em todo mapa
export const TRAZER = [
  { i: 'tora', n: 12, nivel: 1 },
  { i: 'pedra', n: 16, nivel: 1 },
  { i: 'carneAssada', n: 5, nivel: 1 },
  { i: 'corda', n: 5, nivel: 1 },
  { i: 'flecha', n: 16, nivel: 1 },
  { i: 'couro', n: 6, itens: [['ferro', 2]] },
  { i: 'curativo', n: 4, itens: [['mel', 3]] },
  { i: 'tocha', n: 4, nivel: 1 },
];
export const RECADO = { nivel: 2, dia: 1 };
export const PROCURADO = { nivel: 3, dia: 2, longe: [80, 150], aparece: 38, casca: 1.8, humores: ['bandido', 'faquista', 'capanga'], volta: 14 };
export const ESCOLTA = { nivel: 3, dia: 2, chega: 9, humores: ['amigo', 'desconfiado', 'anao'] };
export const PEDIDO = { conf: 15, animo: 10, coisas: [['carneAssada', 3], ['fruta', 6], ['couro', 3], ['corda', 3], ['curativo', 2], ['flecha', 10], ['tora', 8]] };
// os bilhetes rasgados, na parte de baixo: um por facção que não está de mal com vocês
export const RASGADOS = {
  corta: { fama: -25, nivel: 3, bau: 1, cobrar: 2 }, // só com fama ruim, ou com a facção amiga
  bolso: { coisas: [['rede', 2], ['corda', 8], ['tocha', 6], ['curativo', 5]], paga: [['cristal', 1], ['ferro', 3], ['bombaEsporo', 2], ['prata', 1]] },
  vigilia: { segundos: 45, nivel: 1, itens: ['fragmentoEspreita', 'fragmentoSede', 'fragmentoEsporo'] },
};
// item por item, o que não há na feira nem na estrada. O número da troca vai no mundo salvo: a nova entra no fim, e nenhuma sai do lugar
export const TROCAS_DO_QUADRO = [
  { da: ['couro', 6], leva: ['ferro', 2] },
  { da: ['tora', 14], leva: ['tecido', 2] },
  { da: ['osso', 6], leva: ['corda', 5] },
  { da: ['fruta', 10], leva: ['mel', 2] },
  { da: ['carneAssada', 5], leva: ['couro', 4] },
  { da: ['silex', 14], leva: ['carvao', 5] },
  { da: ['corda', 6], leva: ['la', 5] },
  { da: ['resina', 8], leva: ['curativo', 5] },
];
// a banca do Bolso Furado: uma por vez no quadro da cidade, para quem é amigo
export const RARAS = [
  { da: ['ferro', 6], leva: ['cristal', 2] },
  { da: ['couro', 12], leva: ['prata', 2] },
  { da: ['tecido', 5], leva: ['fragmentoTremor', 1] },
  { da: ['carvao', 14], leva: ['bombaEsporo', 3] },
];
export const PRESENTES_DA_VIGILIA = ['fragmentoPancada', 'fragmentoEspreita', 'fragmentoEsporo', 'fragmentoFarpa', 'fragmentoTremor', 'fragmentoSede'];
export const VIGIA = 70; // até onde a Vigília conta que há um monstrão

// o que cada facção faz, para a folha das facções
export const EFEITOS = {
  liga: { amiga: 'Põe uma missão a mais em cada quadro e manda um guarda quando atacam a sua cidade.', inimiga: 'Cobra 1 nível por dia para usar o quadro das vilas.' },
  corta: { amiga: 'Bandido da estrada deixa vocês passarem, e a facção não ataca a cidade.', inimiga: 'Ataca a sua cidade para levar o que há nos baús e armazéns.' },
  bolso: { amiga: 'Deixa uma troca rara no quadro da sua cidade, a cada 3 dias.', inimiga: 'Furta a cidade quando todos estão longe, mesmo bem guardados.' },
  vigilia: { amiga: 'Deixa um fragmento ao pé do Carretel a cada 3 dias e avisa onde há um monstrão.', inimiga: 'Ataca a cidade ao entardecer para apagar as luzes.' },
};
