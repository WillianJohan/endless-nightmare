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
};
