// O que nasce em cada bioma: chance por bloco, e os bichos com o peso de cada um.
export const BIOMAS = {
  floresta: { nome: 'Floresta', nasce: { arvore: 0.05, arbusto: 0.007, graveto: 0.008, moita: 0.009, frutinha: 0.005, cogumelo: 0.005, pedra: 0.003, silex: 0.002, pedregulho: 0.0015 }, bichos: { coelho: 4, javali: 2, cervo: 3 } },
  pinheiral: { nome: 'Pinheiral', nasce: { pinheiro: 0.055, graveto: 0.006, moita: 0.004, pedra: 0.01, silex: 0.007, pedregulho: 0.004, cogumelo: 0.002 }, bichos: { cervo: 5, urso: 1 } },
  campina: { nome: 'Campina', nasce: { arvore: 0.004, moita: 0.03, frutinha: 0.008, pedra: 0.007, silex: 0.003, arbusto: 0.004, pedregulho: 0.0015 }, bichos: { coelho: 5, cervo: 2 } },
  brejo: { nome: 'Brejo', nasce: { salgueiro: 0.014, cogumelo: 0.012, moita: 0.02, arbusto: 0.012, graveto: 0.008, silex: 0.002 }, bichos: { sapo: 5, javali: 1 } },
};
export const NOMES_BIOMA = Object.keys(BIOMAS);

// Coisas do mundo. `da` é o que se cata; `solido` é o raio que bloqueia; `some` tira o desenho quando catado.
export const COISAS = {
  arvore: { nome: 'Árvore', solido: 0.32, corta: { tora: 3 } },
  pinheiro: { nome: 'Pinheiro', solido: 0.32, corta: { tora: 3, resina: 1 } },
  salgueiro: { nome: 'Salgueiro', solido: 0.32, corta: { tora: 3 } },
  pedregulho: { nome: 'Pedregulho', solido: 0.75 },
  arbusto: { nome: 'Arbusto', da: { graveto: 2 } },
  moita: { nome: 'Moita de capim', da: { capim: 2 } },
  frutinha: { nome: 'Pé de fruta', da: { fruta: 2 } },
  graveto: { nome: 'Graveto', da: { graveto: 1 }, some: true },
  capim: { nome: 'Capim', da: { capim: 1 }, some: true },
  pedra: { nome: 'Pedra', da: { pedra: 1 }, some: true },
  silex: { nome: 'Sílex', da: { silex: 1 }, some: true },
  cogumelo: { nome: 'Cogumelo', da: { cogumelo: 1 }, some: true },
};
export const INICIO = { graveto: 12, capim: 10, pedra: 6, silex: 4, arvore: 6, frutinha: 4 };
