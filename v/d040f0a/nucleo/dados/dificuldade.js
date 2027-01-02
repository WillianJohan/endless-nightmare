// A dificuldade do mundo: tudo o que muda entre os três modos está aqui. Quem lê é ../dificuldade.js.
// Uma lista vale noite a noite (a primeira posição é a do primeiro dia) e a última repete dali em diante: é o teto. Um valor só vale
// sempre. O `tranquilo` é o jogo como era antes de existir escolha: mexer nele muda o ponto de comparação.
//   ronda    o grupo que vem de tempos em tempos: `quantos`, mais `porAmigo` a cada outra pessoa na mesma luz (até `cabem`), um a cada
//            `cada` segundos, por `dura`. `tipos`: [a partir de que dia, quem]
//   coragem  `hesita` multiplica o tempo até criar coragem de entrar na luz; `juntos`, quantos de uma vez; `botes`, quantos ataques lá
//            dentro; `folga`, segundos de sossego depois de um recuar; `desiste`, a chance de encarar e ir embora
//   pressa   divide a espera entre um ataque e outro. O aviso antes do golpe nunca encurta
//   perna    multiplica a velocidade de quem persegue no escuro, sem passar de `PERNA_MAX` da corrida de gente
//   dano     multiplica o golpe dos bichos no escuro. `couro` divide o que eles levam: é o último a mexer, bicho que só demora é chato
//   monstrao a força de quem vira monstrão (goblin, duende, ogro, cogumelo, fadinha): multiplica o golpe e divide o que ele leva, por cima
//            de `dano` e `couro`. Os primeiros vêm fracos e chegam inteiros na 6ª noite
//   acorda   nesta noite em diante, uma vez por noite, o grupo que chega acorda quem dorme (nas vilas, não)
//   adianta  quantas noites antes os monstrões e o urso do avesso aparecem
//   cura     vida por segundo que volta sozinha, para quem tem comida na barriga; `calma`, quantos segundos sem apanhar ela espera
//   fome     multiplica tudo o que gasta comida: o tempo, o esforço e a cura
//   premio   multiplica os pontos de nível de quem é derrotado no escuro; `fragmento`, a chance de o bicho virado largar o dele
export const PADRAO = 'normal'; // também o do mundo salvo antes de existir escolha
export const PERNA_MAX = 0.9;
export const MODOS = {
  tranquilo: {
    nome: 'Tranquilo',
    diz: 'Noites mais calmas, e a vida volta depressa.',
    quantos: [2, 3], porAmigo: 0, cabem: 3, cada: 40, dura: 25,
    tipos: [[1, 'coelho'], [1, 'sapo'], [2, 'javali'], [4, 'lobo']],
    hesita: [1.5, 1], juntos: [1, 1, 2, 2, 2, 3], botes: [1, 1, 2], folga: 7, desiste: 0.35,
    pressa: 1, perna: 1, dano: 1, couro: 1, monstrao: [0.5, 0.5, 0.5, 0.5, 0.65, 0.8, 1],
    acorda: Infinity, adianta: 0,
    cura: 40 / 60, calma: 10, fome: 0.75,
    premio: 1, fragmento: 0.25,
  },
  normal: {
    nome: 'Normal',
    diz: 'A primeira noite dá para vencer. Cada uma é pior que a outra.',
    quantos: [2, 3, 3, 4, 5, 5, 6], porAmigo: 1, cabem: 8, cada: [38, 38, 36, 35, 34], dura: [25, 25, 24, 23, 22],
    tipos: [[1, 'coelho'], [1, 'sapo'], [2, 'javali'], [3, 'lobo'], [4, 'cachorro'], [4, 'cervo'], [5, 'raposa'], [7, 'alce']],
    hesita: [1, 1, 0.85, 0.75, 0.65, 0.55, 0.5, 0.45], juntos: [1, 1, 2, 2, 3, 3, 4], botes: [1, 1, 2, 2, 2, 3], folga: [6.5, 6.5, 6, 5, 4, 3.5, 3], desiste: [0.3, 0.3, 0.25, 0.2],
    pressa: [1, 1, 1.05, 1.1, 1.2, 1.25, 1.3, 1.35], perna: [1, 1, 1.05, 1.1, 1.15], dano: [1, 1, 1, 1.05, 1.15, 1.25, 1.3, 1.35], couro: [1, 1, 1, 1, 1, 1, 1, 1.1, 1.15, 1.2, 1.25, 1.3], monstrao: [0.5, 0.5, 0.5, 0.65, 0.8, 1],
    acorda: 3, adianta: 0,
    cura: [40 / 60, 30 / 60, 24 / 60], calma: [10, 12, 14], fome: 1,
    premio: [1, 1, 1.05, 1.1, 1.15, 1.2], fragmento: [0.25, 0.25, 0.3, 0.35, 0.4],
  },
  dificil: {
    nome: 'Difícil',
    diz: 'Bandos grandes desde cedo, fome e pouca cura. Rende mais.',
    quantos: [3, 4, 5, 5, 6, 6, 7], porAmigo: 1, cabem: 9, cada: [36, 34, 32, 31], dura: [25, 24, 23, 22],
    tipos: [[1, 'coelho'], [1, 'sapo'], [1, 'javali'], [2, 'lobo'], [3, 'cachorro'], [3, 'cervo'], [4, 'raposa'], [5, 'alce']],
    hesita: [1, 0.7, 0.6, 0.5, 0.4], juntos: [1, 2, 3, 3, 4], botes: [1, 2, 2, 3], folga: [6, 5, 4, 3], desiste: [0.3, 0.2, 0.15],
    pressa: [1, 1.15, 1.25, 1.35, 1.4], perna: [1, 1.1, 1.15, 1.2], dano: [1.05, 1.1, 1.2, 1.3, 1.4, 1.45, 1.5], couro: [1, 1, 1, 1.1, 1.15, 1.2, 1.25, 1.3, 1.35, 1.4], monstrao: 1,
    acorda: 2, adianta: 1,
    cura: [24 / 60, 18 / 60, 14 / 60], calma: [14, 16, 18], fome: [1.15, 1.25, 1.35],
    premio: [1.15, 1.2, 1.25, 1.3, 1.35, 1.4], fragmento: [0.3, 0.35, 0.4, 0.45, 0.5],
  },
};
