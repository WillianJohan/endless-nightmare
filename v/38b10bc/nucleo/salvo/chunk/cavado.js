// Os blocos de rocha que se cavaram neste chunk (rocha.js). Onde ninguém cavou o campo nem existe.
export const cavado = {
  campo: 'cavado',
  limpar(valor) {
    const blocos = Object.keys(valor).filter((i) => /^\d{1,4}$/.test(i) && i < 1024);
    return blocos.length ? Object.fromEntries(blocos.map((i) => [i, 1])) : undefined;
  },
};
