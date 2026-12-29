// As peças que só a vila de duendes tem. Sem `receita`: ninguém constrói nem desmonta.
const casa = (nome, w) => ({ nome, w, h: 2, vida: 300 });

export const DOS_DUENDES = {
  casaCogumelo: casa('Casa de cogumelo', 3),
  casaCogumeloAzul: casa('Casa de cogumelo azul', 3),
  casaToco: casa('Casa de toco', 2),
  casaRetalho: casa('Casa de retalho', 3),
  monteTralha: { nome: 'Monte de tralha', w: 2, h: 2, vida: 200, baixa: true },
  tralha: { nome: 'Tralha achada', w: 1, h: 1, vida: 40, baixa: true },
  bancaDuende: { nome: 'Banca de duende', w: 2, h: 1, vida: 100, baixa: true, feira: true },
  cercaDuende: { nome: 'Cerquinha torta', w: 1, h: 1, vida: 60, baixa: true },
  lanterninha: { nome: 'Lampiãozinho', w: 1, h: 1, vida: 60, baixa: true, luz: { raio: 6, noite: true } },
};
