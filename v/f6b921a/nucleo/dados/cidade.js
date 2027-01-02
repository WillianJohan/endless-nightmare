// Os números da cidade de quem joga. Tempo em segundos do mundo, distância em blocos.
export const CIDADE_SUA = {
  raio: 28, // até onde vai o círculo de cada Carretel; a cidade é a soma deles (../cidade/area.js)
  comprida: 225, // o mais que ela mede de ponta a ponta: quatro círculos em fila
  aparece: 60, // a até tantos blocos de um Carretel, os moradores estão no mundo
  some: 75, // e daqui em diante voltam a ser só um registro
  // o mais que cabe em cada lista do que se salva
  max: { carreteis: 4, casas: 24, armazens: 24, bausDaVila: 24, gente: 16, pedidos: 2, plantas: 20, quebradas: 40, memoria: 20, diario: 30, manter: 6 },
  porCarretel: { casas: 8, quebradas: 20 }, // e quanto cada Carretel a mais aumenta nelas
  animo: 60, // o humor de quem chega, de 0 a 100
  cama: 600, // quem caiu fica de cama este tanto
  sono: 5, // depois de anoitecer, cada um demora mais isto para ir dormir
  passeio: [12, 25], // de quanto em quanto muda de rumo
  ve: { acordado: 9, dorme: 3 }, // de onde percebe o perigo
  recua: 0.3, // com menos que esta parte da vida, corre em vez de lutar
  celas: 160, // quantos quadrados do caminho se conferem por passo do mundo, por Carretel
  letras: 24, // do nome da cidade e das casas
  longeDeVila: 36, // o Carretel não se finca a menos disto da cerca de uma vila: as duas não se encostam, e a base do começo do mundo serve
  confere: 40, // passos do mundo entre uma contagem de casas e outra
  resumo: 20, // envios da rede entre um resumo da cidade e outro: 2 segundos
  // as horas marcadas, em segundos desde o amanhecer
  ceia: 360,
  noite: 450,
  luzEm: [465, 490, 515, 540, 565], // os cinco momentos em que se olha se as camas estão na luz
  semCarretel: 600, // não sobrou Carretel nenhum: este tanto para pôr outro
  // a segurança, de 0 a 100: quanto vale cada parte
  segura: { luz: 40, cerca: 20, guarda: 20, paz: 20, golem: 10, soldado: 5, porNoite: 4, pazAoFundar: 2, alta: 70, baixa: 40 },
  // quem bate à porta
  pedido: {
    segura: 40, // com menos que isto ninguém vem
    ate: 0.95, // a maior chance de um dia
    certeza: 2, // depois de tantos dias sem ninguém, vem com certeza
    chega: 180, // aparece até tantos segundos depois de amanhecer
    ultima: 300, // quem ainda não apareceu a esta hora fica para o dia seguinte
    tipos: { amigo: 70, desconfiado: 10, anao: 8, guerreiro: 7, mago: 3, bandido: 2 },
  },
  fome: 20, // pontos de comida por pessoa, por dia
  // o humor: para onde ele vai no dia, a partir da base
  humor: {
    base: 50, prato: 15, simples: 10, cru: 0, fome: [-25, -10, -55], luz: 10, escuro: -15, relento: [-20, -10, -50], segura: 5, inseguro: -10, atencao: 5, ofendido: -10,
    dorminhoco: 5, resmungao: -5, conversador: 5, comilao: 10,
    gosta: 10, detesta: -10, folga: 5, contente: 70, triste: 40, trouxa: 20, dias: 2,
  },
  conf: { comeca: 30, conversa: 2, presente: 5, pancada: -5, insistiu: -15, segredo: 60, pancadas: 3 },
  acaso: { maoLeve: 12, achado: 6, agrado: 8 }, // um em cada tantos
};
