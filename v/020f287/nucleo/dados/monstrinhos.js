// O jeito dos monstrinhos do dia, em números. As fichas (vida, dano, velocidade) estão em bichos.js.
//   some   só reaparecem de manhã com a gente a mais que isto, para ninguém brotar na cara
export const MONSTRINHOS = {
  some: 14,
  goblin: { bando: 14, covarde: 9 }, // até onde conta companheiro; sozinho, corre de quem chega a menos de `covarde`
  duende: { bote: 1.25, alcanca: 1.8, leva: 5, desanima: 5 }, // `leva`: o máximo de uma pilha; `desanima`: segundos fugindo se errou
  cogumelinho: { acorda: 0.7, botes: 2, corre: 4 },
  fada: {
    ve: 9,
    ferido: 70, // com menos vida que isto, a boa cura em vez de guiar
    cura: 30,
    perto: 5, // espera quem ficou para trás
    chega: 4,
    longe: [16, 26], // a quantos blocos fica o lugar que ela mostra
    paciencia: 75,
    comeco: 30, // nada disso acontece mais perto que isto do começo do mundo
    casa: 10, // nem colado numa construção
    emboscada: 6,
    presentes: [['mel', 2], ['cristal', 1], ['frutaAssada', 2], ['pena', 2], ['vagalume', 2], ['tecido', 1]],
  },
};
