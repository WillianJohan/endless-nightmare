// O que os animais da fazenda dão sem morrer (dados/criacao.js). Lã é material; leite e ovo já se comem, e entram em receita.
export const FAZENDA = {
  la: { nome: 'Lã', pilha: 20, diz: 'Material. Tosquie uma ovelha: a lã cresce de novo.' },
  leite: { nome: 'Leite', pilha: 20, come: { fome: 10, vida: 4 }, diz: 'Mata a fome. A vaca dá mais depois de um tempo.' },
  ovo: { nome: 'Ovo', pilha: 20, come: { fome: 6, vida: 0 }, diz: 'Mata a fome. A galinha bota outro depois de um tempo.' },
};
