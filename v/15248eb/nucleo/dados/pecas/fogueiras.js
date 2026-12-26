// Fogo de chão: luz e cozinha.
export const FOGUEIRAS = {
  fogueira: {
    nome: 'Fogueira',
    w: 1,
    h: 1,
    vida: 50,
    receita: { graveto: 3, capim: 4 },
    luz: { raio: 5, nasce: 90, max: 180 },
    cozinha: true,
    baixa: true,
    diz: 'Afasta mutante e cozinha.',
  },
  fogueiraPedra: {
    nome: 'Fogueira de pedra',
    w: 1,
    h: 1,
    vida: 200,
    receita: { pedra: 10, tora: 2 },
    luz: { raio: 7, nasce: 120, max: 480 },
    cozinha: true,
    baixa: true,
    diz: 'Luz maior, aguenta a noite toda.',
  },
  // o material de quatro fogueiras de pedra, e clareia perto do que as quatro juntas clareariam
  fogueiraGigante: {
    nome: 'Fogueira gigante',
    w: 2,
    h: 2,
    vida: 500,
    receita: { pedra: 40, tora: 8 },
    luz: { raio: 13, nasce: 240, max: 960 },
    cozinha: true,
    baixa: true,
    diz: 'Uma só clareia a base inteira, a noite toda.',
  },
};
