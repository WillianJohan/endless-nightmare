// Os números do nível: quanto cada derrotado solta, quanto pede cada nível e o que as evoluções mudam.

// Pontos de quem caiu: a vida dele mais `dano` vezes o que ele fere, dividido por `por`. Assim todo bicho novo já nasce com a sua conta;
// quem precisar de outra leva `bolinhas` na ficha (`dia` ou `avesso`). O bandido não é bicho, e vale `bandido`
export const PONTOS = { dano: 4, por: 12, bandido: 12 };
// As bolinhas no chão: de que tamanhos (em pontos), quantos segundos duram, de que distância em blocos voam para a pessoa, com que
// velocidade (de saída, máxima e quanto ganha por segundo), a que distância entram, quanto esperam antes de voar e quantas o mundo guarda
export const BOLINHAS = { tamanhos: [20, 5, 1], dura: 180, ima: 4, vel: 3, max: 15, acelera: 18, pega: 0.45, espera: 0.45, espalha: 0.9, cabem: 240 };
// Do nível n ao n + 1 são `base + cresce * n` pontos, até `teto`: os primeiros vêm depressa, porque morrer zera tudo. `n` conta também
// `investido` (uma parte) dos níveis já gastos em evolução: gastar na hora não deixa o próximo tão barato quanto o primeiro
export const NIVEL = { base: 6, cresce: 3, teto: 45, max: 99, investido: 1 / 4 };

// Cada evolução vai até `max`; o degrau k custa k níveis. `soma` é o que um degrau põe: parte a mais na velocidade e no ritmo do golpe,
// pontos na vida (20 é um coração) e na estamina
export const EVOLUCOES = {
  velocidade: { nome: 'Velocidade', max: 5, soma: 0.04, diz: 'Anda, corre e nada mais depressa.' },
  ataque: { nome: 'Velocidade de ataque', max: 5, soma: 0.07, diz: 'Golpeia e carrega o golpe pesado mais depressa.' },
  vida: { nome: 'Vida', max: 5, soma: 20, diz: 'Um coração a mais.' },
  estamina: { nome: 'Estamina', max: 5, soma: 20, diz: 'Mais fôlego para o dash, a corrida e o golpe pesado, e uma coxinha a mais de comida.' },
};
