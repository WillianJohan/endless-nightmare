// O que cada tempo faz com o mundo. As chaves são o tipo que `climaEm` devolve; a força (0 a 1) multiplica tudo.
// Segundos de fogo que o céu aberto come a mais, por segundo. Lampião, farol e cristal têm vidro: não perdem nada
export const APAGA = { chuva: 0.7, temporal: 1.2, neve: 0.4, nevasca: 1.2 };
// a tocha na mão some este tanto a mais
export const APAGA_TOCHA = { chuva: 0.6, temporal: 1, neve: 0.3, nevasca: 1, areia: 0.5 };
// fome a mais, em partes da fome normal
export const FOME = { neve: 0.5, nevasca: 1 };
// o que foi colhido volta tantas vezes mais rápido, além do normal
export const CRESCE = { chuva: 1, temporal: 1 };
// quanto da vista do bicho a neblina tira
export const NEBLINA = 0.45;
// dano a cada `cada` segundos em quem não se protege: frio pede fogo por perto, tocha ou roupa que aquece; areia pede algo na cabeça
export const CASTIGO = { cada: 3, nevasca: { dano: 2, causa: 'frio' }, areia: { dano: 2, causa: 'areia' } };
// o olho do redemoinho fere por segundo
export const OLHO = { raio: 0.9, dano: 3 };
// O raio que cai perto: `chance` de cada trovão da semente mirar alguém. Cai a até `longe`
// blocos da pessoa, sem escolher nada mais perto que `perto`. `arvore` e `peca` são as chances do alvo; o resto cai junto da
// pessoa. Peça baixa (fogueira, plaquinha) e a que tem gente dormindo não são escolhidas
// Cada raio é de um tipo, sorteado com peso `vez` na hora do aviso, e ainda varia `varia` para mais ou para menos, separado na força e
// na área. `area` é até onde ele fere, em blocos; `gente`, `bicho` e `peca`, o dano; `avisa`, quantos segundos o chão brilha antes;
// `f`, a força de 0 a 1 que a tela lê na cor do aviso, no risco, no clarão e no trovão. Nenhum mata quem está com a vida cheia (80)
export const RAIO = {
  chance: 0.6, perto: 3, longe: 12, arvore: 0.45, peca: 0.3, carvao: 2, varia: 0.1,
  tipos: {
    fraco: { vez: 0.4, area: 1.2, gente: 15, bicho: 30, peca: 25, avisa: 1.4, f: 0.3 },
    forte: { vez: 0.25, area: 1.4, gente: 48, bicho: 85, peca: 90, avisa: 1.7, f: 0.8 },
    largo: { vez: 0.27, area: 2.9, gente: 24, bicho: 45, peca: 30, avisa: 1.9, f: 0.5 },
    furia: { vez: 0.08, area: 3.2, gente: 60, bicho: 120, peca: 140, avisa: 2.5, f: 1 },
  },
};
