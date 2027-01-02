// O ataque à cidade de quem joga, os soldados, quem cai e quem se contrata. As regras estão em ../cidade/{ataque,bando,soldados,caido}.js.
// Tempo em segundos do mundo, distância em blocos.
export const ATAQUE = {
  // quando
  moradores: 4, // com menos que isto ninguém vem
  dias: 3, // de fundada
  hora: [190, 250], // desde o amanhecer: tudo acaba antes de anoitecer
  entardecer: [335, 355], // e quem vem apagar as luzes chega quando elas começam a fazer falta
  cada: { tranquilo: [6, 8], normal: [4, 6], dificil: [3, 5] }, // dias entre um e outro
  solto: 8, // e quando nenhuma facção tem raiva de vocês
  raiva: -10, // com a relação abaixo disto, a facção ataca
  alivio: 3, // dias a mais depois de perder gente ou coisa
  pagou: 2, // dias a menos para quem paga: eles voltam mais cedo
  aviso: 120, // o bilhete chega pelo menos este tanto antes
  naCidade: 42, // alguém da sala a até tantos blocos do Carretel: sem isso, fica para outro dia
  // quantos
  base: 2,
  porMoradores: 3, // mais um a cada tantos
  porVitorias: 3,
  peloQueVenceu: 2, // no máximo
  vezes: { tranquilo: 0.7, normal: 1, dificil: 1.3 },
  de: 2,
  ate: 8,
  // as fases
  sino: 40, // o sino toca este tanto antes
  chega: 25,
  prazo: 30, // para responder ao chefe
  briga: 90,
  foge: 40,
  // o bando
  recuo: 6, // o chefe para a tantos blocos do portão
  meio: 14, // e, sem cerca nenhuma, a tantos do Carretel
  mexe: 2.5, // quanto leva para tirar uma pilha do baú
  ve: 13,
  quebra: 12, // por golpe, em portão e cerca
  bate: 1.2,
  quebram: { portao: 10, cerca: 14, portaoReforcado: 40, muroPedra: 45 }, // o que o bando derruba, e quantos passos de volta ele daria para não ter esse trabalho
  some: 14, // depois da beira da cidade, este tanto a mais e ele sumiu
  forte: 2, // com tantas vitórias, vêm de arma boa
  fio: [75, 200], // o que o chefe cobra: `porMorador` por um, entre estes
  porMorador: 25,
  pilha: 20, // ou até isto de uma coisa
  // quanto aguentam a mais que na estrada, o chefe e os outros, e a força do golpe: sem quem defenda, eles levam alguma coisa
  casca: { chefe: 3, outros: 2 },
  forca: 1.3,
  porSoldado: 0.05, // a mais na chance do blefe
  // o que fica
  vitoria: 10, // de humor, para todos, no dia seguinte
  luto: [-15, 2], // de humor, e por quantos dias
  armas: 10, // de humor, de cada um que foi chamado
};
// de quem vem com o chefe, e quem ele é, conforme quantas vezes a cidade já venceu
export const BANDO = [
  { de: 0, chefe: 'bandido', tipos: ['bandido'] },
  { de: 1, chefe: 'capanga', tipos: ['bandido', 'bandido', 'faquista'] },
  { de: 4, chefe: 'capanga', tipos: ['bandido', 'faquista', 'capanga'] },
];
// quem pode atacar: a facção, ou ninguém em especial
export const QUEM = { corta: 'Os Corta-Linha', solto: 'Uns bandidos da estrada', vigilia: 'Os da Vigília do Avesso' };
// a Vigília não leva nada nem bate em ninguém: cada um apaga uma ou duas luzes e vai embora
export const VIGILIA = { chefe: 'mago', tipos: ['desconfiado', 'amigo', 'desconfiado'], luzes: 2, mexe: 3 };
// ninguém da sala por perto, e a cidade mal guardada
export const FURTO = { segura: 50, cada: 3, leva: 10, chance: 0.5, doBolso: 2 };
export const CAIDO = { fica: 60, levanta: 0.3, perto: 3, ajuda: 3, conf: 20, cura: ['curativo', 'kitMedico'] };
export const SOLDADO = {
  livres: 2, // sem quartel
  porQuartel: 4,
  camas: 2, // o que faz de uma casa um quartel, além de um armazém de armas
  vida: 1.25,
  recua: 0.15, // luta até ter menos que esta parte da vida
  ve: 12,
  socorre: 24,
};
export const CONTRATO = { fio: 75, couro: 6, dias: 3, max: 2 };

// ---- o que dizem
export const FALAS_DO_BANDO = {
  // os mesmos momentos, na boca da Vigília
  vigiliaCobra: ['Ele está sozinho lá fora, e vocês com tanta luz. Paguem o azeite dele, ou a gente apaga.', 'Ninguém vai se machucar. Só as luzes. Ou nos deem o bastante para a noite dele.'],
  vigiliaPagou: ['Ele agradece. Durmam bem.', 'Hoje ele não passa a noite sozinho.'],
  vigiliaColou: ['Vocês também têm medo. A gente entende. Voltamos outro dia.'],
  vigiliaFurou: ['A sua voz tremeu. Apaguem tudo.'],
  vigiliaBriga: ['Apaguem! Devagar, sem ferir ninguém!', 'Uma luz de cada vez. Ele está vindo.'],
  vigiliaFoge: ['Já está escuro o bastante.', 'Vamos. Ele espera a gente.'],
  cobra: ['Bonita cidade. Seria uma pena alguém cortar o fio dela. Paga, e a gente segue.', 'Todo mundo aqui dorme no quente. A gente também quer. Paga.', 'Sem ponto, não há briga. Então: ou paga, ou a gente corta.'],
  pagou: ['Foi um prazer. A gente volta.', 'Assim que eu gosto. Vamos embora.'],
  colou: ['Tá, tá. Hoje não. Vamos, gente.', 'Vocês são mais do que me disseram. Recua!'],
  furou: ['Você treme quando mente. Pega tudo!', 'Quase. Vamos lá, entra todo mundo!'],
  briga: ['Pega o que der!', 'O armazém primeiro!'],
  foge: ['Corre! Corre!', 'Não vale a pena! Vamos embora!'],
};
export const CAIU = ['Me ajuda aqui!', 'Não consigo levantar.', 'Está doendo. Vem cá.'];
export const LEVANTOU = ['Achei que era o fim. Obrigado.', 'Devo uma a você. Uma grande.', 'Só preciso de um dia de cama.'];
