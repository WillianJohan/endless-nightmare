// Os animais de fazenda: o que cada um come, o que dá sem morrer e de quanto em quanto tempo. Animal novo é uma linha aqui, a
// ficha em bichos.js, a fome em cadeia.js e o desenho.
//   come   o item que ele segue, e que o amansa e o põe para ter filhote; o de `TODOS_COMEM` serve para qualquer um
//   da, n  o que se tira dele com a mão, e quantos; `cada`: segundos até ter de novo
//   verbo  o que o botão diz
export const CRIACAO = {
  ovelha: { come: 'capim', da: 'la', n: 2, cada: 1200, verbo: 'Tosquiar' },
  vaca: { come: 'capim', da: 'leite', n: 1, cada: 600, verbo: 'Ordenhar' },
  porco: { come: 'cogumelo' },
  galinha: { come: 'semente', da: 'ovo', n: 1, cada: 600, verbo: 'Pegar ovo' },
};
// `cresce`: segundos de filhote; `amor`: quanto ele espera um par depois de comer; `descansa`: até poder ter outro filhote;
// `cheira`: de quantos blocos segue a comida na mão; `junto`: onde para; `par`: de quantos blocos procura o par;
// `limite`: quantos criados cabem no chunk e nos oito em volta; `guarda`: quantos se aceita por chunk num mundo salvo.
// Do cocho e do galinheiro: `acha`: de quantos blocos vai até eles; `espia`: de quanto em quanto tempo procura um; `tenta`: por
// quanto tempo insiste em chegar; `farto`: até voltar ao cocho, tenha ou não achado par
export const REBANHO = { cresce: 1800, amor: 30, descansa: 300, cheira: 8, junto: 1.8, par: 8, limite: 16, guarda: 60, acha: 8, espia: 3, tenta: 15, farto: 120 };
export const TODOS_COMEM = 'trigo';
export const gosta = (tipo, i) => !!CRIACAO[tipo] && (i === TODOS_COMEM || i === CRIACAO[tipo].come);
export const COMIDA_DE_BICHO = new Set([TODOS_COMEM, ...Object.values(CRIACAO).map((c) => c.come)]);
