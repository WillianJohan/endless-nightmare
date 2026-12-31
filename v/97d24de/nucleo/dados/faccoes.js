// As quatro facções e a relação de cada uma com a sala, de −100 a 100. As regras estão em ../faccoes.js. É outra coisa que a fama, que é de
// cada pessoa. O que cada uma faz por isso está em ./missoes.js (EFEITOS) e nos ataques.
export const FACCOES = {
  liga: { nome: 'Liga do Dedal', quem: 'vilas e cidades', quer: 'estradas seguras', comeca: 10 },
  corta: { nome: 'Corta-Linha', quem: 'bandidos, faquistas e capangas', quer: 'cortar todo fio preso', comeca: -20 },
  bolso: { nome: 'Bolso Furado', quem: 'contrabandistas', quer: 'o que for seu', comeca: 0 },
  vigilia: { nome: 'Vigília do Avesso', quem: 'quem faz companhia ao irmão no escuro', quer: 'apagar as luzes, sem ferir ninguém', comeca: 0 },
};
export const RELACAO = { min: -100, max: 100, porDia: 1, missao: 10, contra: -10, derrubar: -3, tributo: 5, entregar: -10, filhoDoEscuro: 10 };
export const GENTE_DA_CORTA = ['bandido', 'faquista', 'capanga'];
