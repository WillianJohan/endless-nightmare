// Os números do fio (a moeda) e do nível. O fio se ganha fazendo de tudo um pouco e se gasta subindo de nível ou pagando a quem cobra; o
// nível só sobe. Quem faz as contas é ../nivel.js.

// Metros de fio de cada coisa. Largar e pegar de novo não rende: o que está solto no chão já foi pago a quem o derrubou.
//   catar   pegar do chão, da planta ou da horta; inseto na mão; lã, leite e ovo; o que caiu na armadilha
//   corta   derrubar uma árvore     mina   quebrar uma pedra ou um veio     rocha   cavar a parede da caverna
//   abre    abrir um recipiente do mundo
export const GANHO = { catar: 1, corta: 2, mina: 2, rocha: 1, abre: 5 };
// Quem cai: `bicho` de dia e `monstro` no avesso (ou que já é monstro de dia), mais a vida e `dano` vezes o que ele fere, divididos por
// `por`. Assim todo bicho novo já nasce com a sua conta; quem precisar de outra leva `bolinhas` na ficha (`dia` ou `avesso`). O miúdo
// não vale mais que a própria vida. O bandido não é bicho, e vale `bandido`
export const CACA = { bicho: 6, monstro: 14, dano: 4, por: 15, bandido: 20 };
export const FIO_MAX = 999999;
// As bolinhas no chão: de que tamanhos (em metros), quantos segundos duram, de que distância em blocos voam para a pessoa, com que
// velocidade (de saída, máxima e quanto ganha por segundo), a que distância entram, quanto esperam antes de voar e quantas o mundo guarda
export const BOLINHAS = { tamanhos: [20, 5, 1], dura: 180, ima: 4, vel: 3, max: 15, acelera: 18, pega: 0.45, espera: 0.45, espalha: 0.9, cabem: 240 };
// Do nível 1 ao 2 custa `base`. Cada um custa `cresce` a mais, e um tanto que aumenta com `curva`
export const NIVEL = { base: 30, cresce: 10, curva: 0.5 };

// O que se escolhe a cada nível, até `max` vezes cada. `soma` é o que uma vez põe: parte a mais na velocidade e no ritmo do golpe, pontos
// na vida (20 é um coração) e na estamina. Na força, `soma` é a parte a mais no dano e `pilha`, a parte a mais de unidades em cada espaço da bolsa
export const EVOLUCOES = {
  velocidade: { nome: 'Velocidade', max: 10, soma: 0.02, diz: 'Anda, corre e nada mais depressa.' },
  ataque: { nome: 'Velocidade de ataque', max: 10, soma: 0.035, diz: 'Golpeia e carrega o golpe pesado mais depressa.' },
  vida: { nome: 'Vida', max: 10, soma: 10, diz: 'Meio coração a mais.' },
  estamina: { nome: 'Estamina', max: 10, soma: 10, diz: 'Mais fôlego, e meia coxinha a mais de comida.' },
  forca: { nome: 'Força', max: 10, soma: 0.04, pilha: 0.1, diz: 'Mais dano, e mais unidades por espaço da bolsa.' },
};
// O mundo salvo de quando o nível era a moeda: quanto fio vale cada nível guardado, e quantas vezes de agora cabem num degrau daqueles (até `max`)
export const ANTIGO = { fio: 30, degrau: 2, max: 5 };
