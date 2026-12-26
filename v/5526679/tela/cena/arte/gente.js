// O personagem, em partes soltas que a animação gira. Cada parte: [largura, altura, blocos de altura, pivô x, pivô y, função]
export const ROUPAS = ['#b8443a', '#3f7f8c', '#d19a35', '#6a8a3f', '#8a5aa3', '#c9687f'];
const PELE = '#efd6b8'; const CABELO = '#3a2a2c'; const CASACO = '#5a5048';

function cabelo(p, frente) {
  if (frente) p.forma([[16, 62], [10, 34], [26, 12], [44, 14], [58, 2], [70, 13], [92, 12], [106, 34], [101, 62], [92, 44], [78, 36], [66, 46], [54, 34], [40, 46], [28, 42]], CABELO, { linha: 4, riscos: 5, luz: 0.1 });
}
const rosto = (p) => p.forma([[18, 56], [26, 26], [58, 16], [90, 26], [98, 56], [90, 86], [58, 98], [26, 86]], PELE, { linha: 4.6, sombra: 0.22, torto: 2 });

export const GENTE_PARTES = {
  cabecaF: [116, 106, 0.95, 0.5, 0.9, (p) => {
    rosto(p);
    for (const x of [40, 76]) { p.bola(x, 62, 8, 11, '#1a1418', { linha: 0, torto: 0.6, sombra: 0 }).ponto(x - 2.6, 57, 2.6, '#fff6e6'); }
    p.risco([[50, 83], [58, 86], [67, 82]], 2.6);
    p.ponto(29, 76, 5, 'rgba(214,104,84,.4)').ponto(87, 76, 5, 'rgba(214,104,84,.4)');
    cabelo(p, true);
  }],
  cabecaD: [116, 106, 0.95, 0.5, 0.9, (p) => { // olhos fechados
    rosto(p);
    for (const x of [40, 76]) p.risco([[x - 9, 62], [x, 66], [x + 9, 62]], 3.4);
    p.risco([[52, 84], [64, 84]], 2.6);
    cabelo(p, true);
  }],
  cabecaL: [116, 106, 0.95, 0.5, 0.9, (p) => { // olhando para a direita
    p.forma([[18, 56], [26, 26], [58, 16], [88, 26], [96, 50], [104, 64], [94, 70], [86, 88], [58, 98], [26, 86]], PELE, { linha: 4.6, sombra: 0.22, torto: 2 });
    p.bola(80, 58, 7, 11, '#1a1418', { linha: 0, torto: 0.6, sombra: 0 }).ponto(78, 53, 2.5, '#fff6e6');
    p.risco([[76, 82], [88, 80]], 2.6).ponto(68, 76, 5, 'rgba(214,104,84,.4)');
    p.forma([[12, 76], [6, 40], [22, 14], [44, 14], [58, 3], [72, 12], [92, 14], [98, 32], [84, 36], [70, 34], [60, 50], [46, 48], [42, 74], [28, 86]], CABELO, { linha: 4, riscos: 7, luz: 0.1 });
  }],
  cabecaC: [116, 106, 0.95, 0.5, 0.9, (p) => { // de costas
    rosto(p);
    p.forma([[13, 66], [10, 34], [26, 12], [44, 14], [58, 2], [70, 13], [92, 12], [106, 34], [103, 66], [92, 90], [74, 84], [58, 96], [42, 84], [24, 90]], CABELO, { linha: 4, riscos: 12, luz: 0.1 });
  }],
  perna: [34, 58, 0.5, 0.5, 0.08, (p) => { p.galho([[16, 6], [16, 40]], 13, 11, '#3f3a44', { linha: 3.4 }); p.forma([[8, 40], [22, 38], [31, 48], [28, 55], [8, 55]], '#5b3a2a', { linha: 3.2, torto: 1 }); }],
};
ROUPAS.forEach((cor, i) => {
  GENTE_PARTES[`tronco${i}`] = [78, 84, 0.72, 0.5, 0.95, (p) => {
    p.forma([[20, 14], [39, 8], [58, 14], [67, 74], [39, 80], [11, 74]], CASACO, { riscos: 5, torto: 2 });
    p.risco([[39, 26], [40, 74]], 2.4).ponto(45, 42, 2.6, '#d9c48a').ponto(45, 58, 2.6, '#d9c48a');
    p.forma([[12, 22], [22, 8], [56, 8], [66, 22], [52, 30], [26, 30]], cor, { linha: 3.6, torto: 2 });
    p.forma([[24, 24], [36, 26], [34, 58], [22, 54]], cor, { linha: 3.2, torto: 2 });
  }];
  GENTE_PARTES[`braco${i}`] = [34, 62, 0.54, 0.5, 0.1, (p) => { p.galho([[17, 8], [16, 42]], 14, 11, CASACO, { linha: 3.4 }); p.risco([[10, 40], [23, 40]], 5, cor); p.bola(16, 50, 7, 7, PELE, { linha: 3, torto: 1 }); }];
});
