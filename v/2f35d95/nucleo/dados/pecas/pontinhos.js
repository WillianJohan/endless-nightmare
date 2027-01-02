// A casa dos Pontinhos (`cesto`: quantos moram nela) e o sensor que lê o baú encostado. As regras estão em ../../pontinhos/ e ../../circuito.js.
export const DOS_PONTINHOS = {
  cestinho: {
    nome: 'Cestinho', w: 1, h: 1, vida: 120, banca: true, receita: { tora: 4, tecido: 2 }, baixa: true, cesto: 6,
    diz: 'A casa dos Pontinhos: seis vagas e a comida deles. Dê a um Pontinho solto o que ele quer, e ele vem morar aqui.',
  },
  sensorBau: {
    nome: 'Sensor de baú', w: 1, h: 1, vida: 60, banca: true, receita: { redstone: 2, ferro: 1 }, baixa: true, aciona: 'bau',
    modos: ['liga cheio', 'liga vazio'],
    diz: 'Encoste num baú ou máquina. Liga o fio quando ele enche ou, com um toque, quando esvazia.',
  },
};
