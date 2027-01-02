// O jeito dos monstrinhos do dia, em números. As fichas (vida, dano, velocidade) estão em bichos.js.
//   some   só reaparecem de manhã com a gente a mais que isto, para ninguém brotar na cara
export const MONSTRINHOS = {
  some: 14,
  goblin: { bando: 14, covarde: 9 }, // até onde conta companheiro; sozinho, corre de quem chega a menos de `covarde`
  duende: {
    bote: 1.25,
    alcanca: 1.8,
    leva: 5, // o máximo de uma pilha
    desanima: 5, // segundos fugindo se errou
    // antes do bote ele ronda: `raio` da volta, segundos que `dura`, `passo` (parte da velocidade de fininho). Encarado (cosseno
    // maior que `encara`) fica parado, e o tempo corre só `disfarca` do normal
    espreita: {
      raio: 3.2,
      dura: [2, 3],
      passo: 0.8,
      encara: 0.8,
      disfarca: 0.6,
      falas: ['Que bolsa cheia...', 'Hihihi...', 'Não olha pra mim.', 'Só tô passando.', 'Isso aí tá pesado, né?'],
    },
    // derrubado, às vezes larga o que era de outra pessoa (o sorteio está em `duende`, em lugares/saque.js)
    alheio: {
      chance: 0.3,
      donos: [
        'Era do Zeferino.',
        'Era da Dona Zulmira.',
        'O Tonho ainda procura.',
        'Está escrito: Bento.',
        'A Filó sentiu falta.',
        'Na etiqueta: Nico, 7 anos.',
        'O nome do dono foi riscado.',
        'A Quitéria jurou vingança.',
      ],
    },
  },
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
