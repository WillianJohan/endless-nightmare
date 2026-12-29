// O que cada tempo faz com o mundo. As chaves são o tipo que `climaEm` devolve; a força (0 a 1) multiplica tudo.
// Segundos de fogo que o céu aberto come a mais, por segundo. Lampião, farol e cristal têm vidro: não perdem nada
export const APAGA = { chuva: 0.7, temporal: 1.2, neve: 0.4, nevasca: 1.2 };
// a tocha na mão some este tanto a mais
export const APAGA_TOCHA = { chuva: 0.6, temporal: 1, neve: 0.3, nevasca: 1, areia: 0.5 };
// fome a mais, em partes da fome normal
export const FOME = { neve: 0.5, nevasca: 1 };
// o que foi colhido volta tantas vezes mais rápido, além do normal
export const CRESCE = { chuva: 2, temporal: 2 };
// quanto da vista do bicho a neblina tira
export const NEBLINA = 0.45;
// dano a cada `cada` segundos em quem não se protege: frio pede fogo por perto, tocha ou roupa que aquece; areia pede algo na cabeça
export const CASTIGO = { cada: 3, nevasca: { dano: 2, causa: 'frio' }, areia: { dano: 2, causa: 'areia' } };
// o olho do redemoinho fere por segundo
export const OLHO = { raio: 0.9, dano: 3 };
// O raio que cai perto: `chance` de cada trovão da semente mirar alguém. O chão avisa `avisa` segundos antes, e cai a até `longe`
// blocos da pessoa, sem escolher nada mais perto que `perto`. `arvore` e `peca` são as chances do alvo; o resto cai junto da
// pessoa. Peça baixa (fogueira, plaquinha) e a que tem gente dormindo não são escolhidas
export const RAIO = { chance: 0.6, avisa: 1.4, perto: 3, longe: 12, area: 1.7, arvore: 0.45, peca: 0.3, danoGente: 35, danoBicho: 60, danoPeca: 120, carvao: 2 };
