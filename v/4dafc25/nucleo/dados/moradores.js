// Quem mora em cada bioma nos mundos do gerador 3 em diante. Fica fora do mapa de propósito: mudar aqui troca bicho, inclusive em
// mundo salvo, mas não mexe em árvore, água nem lugar, e não pede gerador novo. Os mundos do gerador 2 usam a lista de `biomas.js`.
// As espécies com ninho, toca ou beira próprios estão em FAUNA_VIVA (`cadeia.js`).
export const MORADORES = {
  floresta: { coelho: 4, cervo: 3, raposa: 2, javali: 1 },
  campina: { coelho: 4, bisao: 2, cervo: 2 },
  pinheiral: { lobo: 3, cervo: 4, urso: 1 },
  brejo: { sapo: 5, javali: 1, garca: 2 },
  outonal: { raposa: 4, javali: 3, corvo: 2 },
  rochedo: { cabra: 4, lobo: 1 },
  nevado: { lobo: 4, urso: 2, cervo: 1 },
  cogumelal: { sapo: 3, caracol: 3 },
  cinzas: { corvo: 3, javali: 1 },
  costa: { caranguejo: 4 },
};
// espécie da FAUNA_VIVA que, nesses mundos, mora em menos biomas do que o `onde` dela diz: é o que dá bicho próprio a cada um
export const SO_DAQUI = { ourico: ['outonal'], texugo: ['outonal'] };
